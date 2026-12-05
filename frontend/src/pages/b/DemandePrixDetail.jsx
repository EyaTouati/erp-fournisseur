import { useState } from 'react'
import { Button, Card, Col, Form, Modal, Row, Table } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import {
  BadgeStatut, Chargement, EtatVide, HistoriqueStatut, MessageErreur, PageEnTete, useNotification,
} from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { aujourdhui, formatDate, formatMontant } from '../../utils/format'
import * as bApi from '../../api/bApi'

const VIDE = { fournisseurId: '', prixUnitaire: '', quantite: '', delaiJours: '', conditions: '', dateValidite: '' }

export default function DemandePrixDetail() {
  const { id } = useParams()
  const notifier = useNotification()
  const [version, setVersion] = useState(0)
  const [erreurAction, setErreurAction] = useState(null)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(VIDE)
  const [envoi, setEnvoi] = useState(false)
  const [erreurForm, setErreurForm] = useState(null)

  const { donnees, chargement, erreur, recharger } = useDonnees(async () => {
    const [dp, offres] = await Promise.all([bApi.lireDemandePrix(id), bApi.listerOffres(id)])
    return { dp, offres }
  }, [id])

  const apresAction = message => {
    notifier(message)
    setVersion(v => v + 1)
    recharger()
  }

  const envoyerDemande = async () => {
    setErreurAction(null)
    try {
      await bApi.envoyerDemandePrix(id)
      apresAction('Demande de prix envoyée aux fournisseurs')
    } catch (e) {
      setErreurAction(e)
    }
  }

  const ouvrirModal = dp => {
    setForm({ ...VIDE, quantite: dp.quantite })
    setErreurForm(null)
    setModal(true)
  }

  const modifier = champ => e => setForm(f => ({ ...f, [champ]: e.target.value }))

  const saisir = async e => {
    e.preventDefault()
    setEnvoi(true)
    setErreurForm(null)
    try {
      await bApi.saisirOffre(id, {
        fournisseurId: Number(form.fournisseurId),
        prixUnitaire: Number(form.prixUnitaire),
        quantite: Number(form.quantite),
        delaiJours: Number(form.delaiJours),
        conditions: form.conditions || null,
        dateValidite: form.dateValidite,
      })
      setModal(false)
      apresAction('Offre enregistrée')
    } catch (err) {
      setErreurForm(err)
    } finally {
      setEnvoi(false)
    }
  }

  if (chargement && !donnees) return <Chargement />
  if (erreur) return <MessageErreur erreur={erreur} />
  const { dp, offres } = donnees
  const peutSaisir = dp.statut === 'ENVOYEE' || dp.statut === 'OFFRES_RECUES'
  const dejaRepondu = new Set(offres.map(o => o.fournisseurId))
  const fournisseursRestants = dp.fournisseurs.filter(f => !dejaRepondu.has(f.id))

  return (
    <>
      <PageEnTete titre={`Demande de prix ${dp.numero}`}
                  sousTitre={`${dp.produitLibelle} × ${dp.quantite} — demande d'achat ${dp.demandeAchatNumero}`}>
        <Button as={Link} to="/b/demandes-prix" variant="outline-secondary">Retour</Button>
        {dp.statut === 'BROUILLON' && <Button onClick={envoyerDemande}>Envoyer aux fournisseurs</Button>}
        {peutSaisir && (
          <Button variant="outline-primary" disabled={fournisseursRestants.length === 0}
                  onClick={() => ouvrirModal(dp)}>
            Saisir une offre
          </Button>
        )}
        {offres.length > 0 && (
          <Button as={Link} to={`/b/demandes-prix/${dp.id}/comparateur`}>Comparer les offres</Button>
        )}
      </PageEnTete>

      <MessageErreur erreur={erreurAction} onClose={() => setErreurAction(null)} />

      <Row className="g-4">
        <Col lg={8}>
          <Card className="mb-4">
            <Card.Header className="fw-semibold">Offres reçues</Card.Header>
            {offres.length === 0 ? (
              <EtatVide titre="Aucune offre" texte="Les offres saisies apparaîtront ici." />
            ) : (
              <Table hover responsive className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th>Fournisseur</th><th className="text-end">Prix unitaire</th>
                    <th className="text-end">Total</th><th className="text-end">Délai</th>
                    <th>Valable jusqu'au</th><th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {offres.map(o => (
                    <tr key={o.id}>
                      <td>{o.fournisseurNom}</td>
                      <td className="text-end montant">{formatMontant(o.prixUnitaire)}</td>
                      <td className="text-end montant">{formatMontant(o.montantTotal)}</td>
                      <td className="text-end">{o.delaiJours} j</td>
                      <td>{formatDate(o.dateValidite)}</td>
                      <td><BadgeStatut statut={o.statut} /></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="mb-4">
            <Card.Header className="fw-semibold">Informations</Card.Header>
            <Card.Body>
              <div className="mb-2"><BadgeStatut statut={dp.statut} /></div>
              <div className="small text-muted">Date limite</div>
              <div className="mb-2">{formatDate(dp.dateLimite)}</div>
              <div className="small text-muted">Fournisseurs consultés</div>
              <ul className="mb-0 ps-3">
                {dp.fournisseurs.map(f => <li key={f.id}>{f.nom}</li>)}
              </ul>
            </Card.Body>
          </Card>
          <Card>
            <Card.Header className="fw-semibold">Historique</Card.Header>
            <Card.Body><HistoriqueStatut type="DEMANDE_PRIX" id={dp.id} version={version} /></Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={modal} onHide={() => !envoi && setModal(false)} centered>
        <Form onSubmit={saisir}>
          <Modal.Header closeButton>
            <Modal.Title as="h5">Saisir une offre</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <MessageErreur erreur={erreurForm} onClose={() => setErreurForm(null)} />
            <Form.Group className="mb-3" controlId="of-fournisseur">
              <Form.Label>Fournisseur</Form.Label>
              <Form.Select required value={form.fournisseurId} onChange={modifier('fournisseurId')}>
                <option value="">— Choisir —</option>
                {fournisseursRestants.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
              </Form.Select>
            </Form.Group>
            <Row>
              <Col>
                <Form.Group className="mb-3" controlId="of-prix">
                  <Form.Label>Prix unitaire (DT)</Form.Label>
                  <Form.Control type="number" min="0.001" step="0.001" required
                                value={form.prixUnitaire} onChange={modifier('prixUnitaire')} />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group className="mb-3" controlId="of-quantite">
                  <Form.Label>Quantité</Form.Label>
                  <Form.Control type="number" min="1" step="1" required
                                value={form.quantite} onChange={modifier('quantite')} />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col>
                <Form.Group className="mb-3" controlId="of-delai">
                  <Form.Label>Délai (jours)</Form.Label>
                  <Form.Control type="number" min="0" step="1" required
                                value={form.delaiJours} onChange={modifier('delaiJours')} />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group className="mb-3" controlId="of-validite">
                  <Form.Label>Valable jusqu'au</Form.Label>
                  <Form.Control type="date" required min={aujourdhui()}
                                value={form.dateValidite} onChange={modifier('dateValidite')} />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group controlId="of-conditions">
              <Form.Label>Conditions (facultatif)</Form.Label>
              <Form.Control maxLength={255} value={form.conditions} onChange={modifier('conditions')} />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setModal(false)} disabled={envoi}>Annuler</Button>
            <Button type="submit" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  )
}
