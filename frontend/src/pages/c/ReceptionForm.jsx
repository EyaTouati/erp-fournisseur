import { useEffect, useState } from 'react'
import { Alert, Button, Card, Col, Form, Row, Table } from 'react-bootstrap'
import { useNavigate, useParams } from 'react-router-dom'
import {
  BadgeStatut, Chargement, ConfirmationModal, MessageErreur, PageEnTete, useNotification,
} from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import * as cApi from '../../api/cApi'

/** Saisie d'une livraison : quantités reçues (bloquées au reste à recevoir, RG-C4) et contrôle qualité. */
export default function ReceptionForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const notifier = useNotification()
  const [saisie, setSaisie] = useState({})          // { ligneId: { quantite, conforme } }
  const [commentaire, setCommentaire] = useState('')
  const [confirmer, setConfirmer] = useState(false)
  const [erreurAction, setErreurAction] = useState(null)

  const { donnees: c, chargement, erreur } = useDonnees(() => cApi.lireCommande(id), [id])

  useEffect(() => {
    if (c) {
      setSaisie(Object.fromEntries(c.lignes.filter(l => cApi.resteARecevoir(l) > 0)
        .map(l => [l.id, { quantite: cApi.resteARecevoir(l), conforme: true }])))
    }
  }, [c])

  if (chargement) return <Chargement />
  if (erreur) return <MessageErreur erreur={erreur} />

  const lignes = c.lignes.filter(l => cApi.resteARecevoir(l) > 0)
  const modifier = (ligneId, champ, valeur) =>
    setSaisie(s => ({ ...s, [ligneId]: { ...s[ligneId], [champ]: valeur } }))

  const valeurs = lignes.map(l => ({ ligne: l, ...(saisie[l.id] ?? { quantite: 0, conforme: true }) }))
  const tropGrand = valeurs.some(v => Number(v.quantite) > cApi.resteARecevoir(v.ligne) || Number(v.quantite) < 0)
  const rien = valeurs.every(v => !Number(v.quantite))
  const nonConforme = valeurs.some(v => Number(v.quantite) > 0 && !v.conforme)
  const complete = valeurs.every(v => v.conforme && Number(v.quantite) === cApi.resteARecevoir(v.ligne))
  const bloque = tropGrand || rien || (nonConforme && !commentaire.trim())

  const enregistrer = async () => {
    setErreurAction(null)
    try {
      const lignesEnvoyees = valeurs.filter(v => Number(v.quantite) > 0).map(v => ({
        ligneCommandeId: v.ligne.id, quantiteRecue: Number(v.quantite), conforme: v.conforme,
      }))
      const r = await cApi.receptionner(id, lignesEnvoyees, commentaire.trim() || null)
      notifier(r.statut === 'NON_CONFORME'
        ? `Réception ${r.numero} non conforme : réclamation créée` : `Réception ${r.numero} enregistrée`,
      r.statut === 'NON_CONFORME' ? 'warning' : 'success')
      navigate(`/c/commandes/${id}`)
    } catch (e) {
      setErreurAction(e)
      setConfirmer(false)
    }
  }

  return (
    <>
      <PageEnTete titre={`Réception — ${c.numero}`}
                  sousTitre={<>{cApi.nomFournisseur(c)} · <BadgeStatut statut={c.statut} /></>}>
        <Button variant="outline-secondary" onClick={() => navigate(`/c/commandes/${id}`)}>Annuler</Button>
      </PageEnTete>

      <MessageErreur erreur={erreurAction} onClose={() => setErreurAction(null)} />

      <Card className="mb-3">
        <Card.Header>Quantités livrées et contrôle qualité</Card.Header>
        <Table responsive className="align-middle">
          <thead>
            <tr>
              <th>Produit</th><th className="text-end">Commandé</th><th className="text-end">Déjà reçu</th>
              <th className="text-end">Reste</th><th style={{ width: 150 }}>Reçu aujourd'hui</th><th>Qualité</th>
            </tr>
          </thead>
          <tbody>
            {valeurs.map(({ ligne: l, quantite, conforme }) => {
              const invalide = Number(quantite) > cApi.resteARecevoir(l) || Number(quantite) < 0
              return (
                <tr key={l.id} className={!conforme && Number(quantite) > 0 ? 'table-danger' : ''}>
                  <td className="fw-semibold">{l.produitLibelle ?? `Produit n° ${l.produitId}`}</td>
                  <td className="text-end">{l.quantite}</td>
                  <td className="text-end">{l.quantiteRecue}</td>
                  <td className="text-end">{cApi.resteARecevoir(l)}</td>
                  <td>
                    <Form.Control type="number" min={0} max={cApi.resteARecevoir(l)} size="sm" isInvalid={invalide}
                                  value={quantite} onChange={e => modifier(l.id, 'quantite', e.target.value)} />
                    <Form.Control.Feedback type="invalid">Maximum {cApi.resteARecevoir(l)}</Form.Control.Feedback>
                  </td>
                  <td>
                    <Form.Check type="switch" id={`conforme-${l.id}`} checked={conforme}
                                label={conforme ? 'Conforme' : 'Non conforme'}
                                onChange={e => modifier(l.id, 'conforme', e.target.checked)} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      </Card>

      <Row className="g-3">
        <Col lg={8}>
          <Card>
            <Card.Body>
              <Form.Group>
                <Form.Label>
                  Commentaire {nonConforme && <span className="text-danger">(obligatoire : décrivez le défaut)</span>}
                </Form.Label>
                <Form.Control as="textarea" rows={3} value={commentaire} isInvalid={nonConforme && !commentaire.trim()}
                              placeholder="Ex. 5 barrettes avec un connecteur abîmé"
                              onChange={e => setCommentaire(e.target.value)} />
              </Form.Group>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Alert variant={nonConforme ? 'danger' : complete ? 'success' : 'warning'} className="mb-3">
            {nonConforme
              ? 'Marchandise non conforme : elle n\'entre pas en stock et une réclamation sera créée.'
              : complete
                ? 'Livraison complète : la commande passera à « Reçue » et le stock sera mis à jour.'
                : 'Livraison partielle : la commande restera ouverte pour le reliquat.'}
          </Alert>
          <Button className="w-100" size="lg" disabled={bloque} onClick={() => setConfirmer(true)}>
            Enregistrer la réception
          </Button>
        </Col>
      </Row>

      <ConfirmationModal show={confirmer} titre="Enregistrer la réception"
                         texte="Les quantités conformes seront ajoutées au stock. Continuer ?"
                         libelleConfirmer="Enregistrer" onConfirmer={enregistrer}
                         onAnnuler={() => setConfirmer(false)} />
    </>
  )
}
