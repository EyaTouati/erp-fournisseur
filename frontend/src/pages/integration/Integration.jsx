import { useState } from 'react'
import { Alert, Badge, Button, Card, Col, Form, Modal, ProgressBar, Row, Tab, Table, Tabs } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../../components/AuthContext'
import { CarteStat, Chargement, EtatVide, MessageErreur, PageEnTete, useNotification } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDateHeure, formatMontant, formatNombre } from '../../utils/format'
import * as integrationApi from '../../api/integrationApi'

/** Schéma des flux : ce que le Module Fournisseur reçoit et envoie. */
function SchemaFlux() {
  const boite = (titre, texte, principal) => (
    <div className={`p-3 rounded-3 text-center h-100 ${principal ? 'text-white' : 'bg-white border'}`}
         style={principal ? { background: 'var(--erp-primaire)' } : {}}>
      <div className="fw-bold">{titre}</div>
      <div className={`small ${principal ? 'opacity-75' : 'text-muted'}`}>{texte}</div>
    </div>
  )
  const fleches = (recu, envoye) => (
    <div className="d-flex flex-column justify-content-center h-100 small gap-2 px-1">
      <div><span className="text-success fw-bold">← reçu :</span> {recu}</div>
      <div><span className="text-primary fw-bold">envoyé →</span> {envoye}</div>
    </div>
  )
  return (
    <Card className="mb-4">
      <Card.Body>
        <Row className="g-2 align-items-stretch">
          <Col lg={2}>{boite('Module Stock', 'simulé : tables produit et mouvement_stock')}</Col>
          <Col lg={3}>{fleches('produits, niveaux de stock, alertes « stock bas », sorties (Ventes / Production)',
            'entrées en stock après une réception conforme (C)')}</Col>
          <Col lg={2}>{boite('Module Fournisseur', 'A · B · C · D', true)}</Col>
          <Col lg={3}>{fleches('accusé de réception : numéro d\'écriture ECR-…',
            'factures validées et paiements (D)')}</Col>
          <Col lg={2}>{boite('Module Comptabilité', 'simulé : table ecriture_comptable')}</Col>
        </Row>
      </Card.Body>
    </Card>
  )
}

function OngletStock({ peutSimuler, version, apresSortie }) {
  const [choisi, setChoisi] = useState(null)
  const [quantite, setQuantite] = useState(1)
  const [envoi, setEnvoi] = useState(false)
  const [erreurSortie, setErreurSortie] = useState(null)
  const produits = useDonnees(() => integrationApi.produits(), [version])
  const mouvements = useDonnees(() => integrationApi.mouvementsStock(), [version])

  const ouvrir = p => {
    setChoisi(p)
    setQuantite(Math.min(5, p.stockActuel) || 1)
    setErreurSortie(null)
  }

  const simuler = async () => {
    setEnvoi(true)
    try {
      const p = await integrationApi.sortieStock(choisi.id, Number(quantite))
      setChoisi(null)
      apresSortie(p)
    } catch (e) {
      setErreurSortie(e)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <>
      <Card className="mb-3">
        <Card.Header>Niveaux de stock reçus du module Stock</Card.Header>
        {produits.chargement ? <Chargement /> : produits.erreur ? (
          <Card.Body><MessageErreur erreur={produits.erreur} /></Card.Body>
        ) : produits.donnees.length === 0 ? <EtatVide titre="Aucun produit" /> : (
          <Table hover responsive>
            <thead>
              <tr>
                <th>Référence</th><th>Produit</th><th className="text-end">Stock</th>
                <th className="text-end">Seuil</th><th style={{ width: 180 }}>Niveau</th><th>État</th><th />
              </tr>
            </thead>
            <tbody>
              {produits.donnees.map(p => {
                const max = Math.max(p.seuilReappro * 2, p.stockActuel, 1)
                return (
                  <tr key={p.id}>
                    <td className="fw-semibold">{p.reference}</td>
                    <td>{p.libelle}</td>
                    <td className="text-end">{formatNombre(p.stockActuel)} {p.unite}</td>
                    <td className="text-end">{formatNombre(p.seuilReappro)}</td>
                    <td>
                      <ProgressBar now={(100 * p.stockActuel) / max} variant={p.enAlerte ? 'danger' : 'success'}
                                   style={{ height: '0.6rem' }} />
                    </td>
                    <td>{p.enAlerte ? <Badge bg="danger">Stock bas</Badge> : <Badge bg="success">Suffisant</Badge>}</td>
                    <td className="text-end">
                      {peutSimuler && (
                        <Button size="sm" variant="outline-secondary" disabled={p.stockActuel === 0}
                                onClick={() => ouvrir(p)}>Simuler une sortie</Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </Table>
        )}
      </Card>

      <Card>
        <Card.Header>Journal des mouvements échangés</Card.Header>
        {mouvements.chargement ? <Chargement /> : mouvements.erreur ? (
          <Card.Body><MessageErreur erreur={mouvements.erreur} /></Card.Body>
        ) : mouvements.donnees.length === 0 ? (
          <EtatVide titre="Aucun mouvement" texte="Les réceptions conformes et les sorties simulées apparaîtront ici." />
        ) : (
          <Table hover responsive>
            <thead>
              <tr><th>Date</th><th>Produit</th><th>Sens</th><th className="text-end">Quantité</th><th>Origine</th></tr>
            </thead>
            <tbody>
              {mouvements.donnees.map(m => (
                <tr key={m.id}>
                  <td className="text-nowrap">{formatDateHeure(m.dateMouvement)}</td>
                  <td>{m.produitReference} · {m.produitLibelle}</td>
                  <td>
                    {m.sens === 'ENTREE'
                      ? <Badge bg="primary">Envoyé au Stock</Badge>
                      : <Badge bg="success">Reçu du Stock</Badge>}
                  </td>
                  <td className={`text-end fw-semibold ${m.sens === 'ENTREE' ? 'text-success' : 'text-danger'}`}>
                    {m.sens === 'ENTREE' ? '+' : '−'}{m.quantite}
                  </td>
                  <td className="small">
                    {m.sens === 'ENTREE'
                      ? `Réception n° ${m.sourceId} (processus C)`
                      : 'Sortie simulée (module Ventes / Production)'}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <Modal show={!!choisi} onHide={() => setChoisi(null)} centered>
        <Modal.Header closeButton><Modal.Title as="h5">Simuler une sortie de stock</Modal.Title></Modal.Header>
        <Modal.Body>
          <p className="small text-muted">
            Comme si le module Ventes ou Production consommait ce produit. Si le stock passe sous le seuil,
            l'alerte « stock bas » apparaît et le magasinier doit créer une demande d'achat (processus B).
          </p>
          <MessageErreur erreur={erreurSortie} />
          <div className="mb-2"><b>{choisi?.libelle}</b> — stock actuel : {choisi?.stockActuel}, seuil : {choisi?.seuilReappro}</div>
          <Form.Group>
            <Form.Label>Quantité sortie</Form.Label>
            <Form.Control type="number" min={1} max={choisi?.stockActuel} value={quantite}
                          onChange={e => setQuantite(e.target.value)} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setChoisi(null)} disabled={envoi}>Annuler</Button>
          <Button onClick={simuler} disabled={envoi || !(Number(quantite) > 0)}>
            {envoi ? 'En cours…' : 'Simuler la sortie'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  )
}

const TYPES = { FACTURE_VALIDEE: ['Facture validée', 'primary', 'Facture'], PAIEMENT: ['Paiement', 'success', 'Paiement'] }

function OngletCompta({ version }) {
  const { donnees, chargement, erreur } = useDonnees(() => integrationApi.ecritures(), [version])
  if (chargement) return <Chargement />
  if (erreur) return <MessageErreur erreur={erreur} />
  return (
    <Card>
      <Card.Header>Écritures envoyées au module Comptabilité</Card.Header>
      {donnees.length === 0 ? (
        <EtatVide titre="Aucune écriture" texte="Chaque facture validée et chaque paiement (processus D) créent une écriture." />
      ) : (
        <Table hover responsive>
          <thead>
            <tr><th>Accusé</th><th>Date</th><th>Type</th><th>Référence</th><th className="text-end">Montant</th></tr>
          </thead>
          <tbody>
            {donnees.map(e => {
              const [libelle, couleur, ref] = TYPES[e.type] ?? [e.type, 'secondary', 'Document']
              return (
                <tr key={e.id}>
                  <td className="fw-semibold">{e.numero}</td>
                  <td className="text-nowrap">{formatDateHeure(e.dateEcriture)}</td>
                  <td><Badge bg={couleur}>{libelle}</Badge></td>
                  <td>{ref} n° {e.referenceId}</td>
                  <td className="text-end montant">{formatMontant(e.montant)}</td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      )}
    </Card>
  )
}

export default function Integration() {
  const { user } = useAuth()
  const notifier = useNotification()
  const [version, setVersion] = useState(0)
  const voitCompta = user.role === 'DIRECTEUR' || user.role === 'COMPTABLE'
  const peutSimuler = user.role === 'DIRECTEUR' || user.role === 'MAGASINIER'
  const { donnees: r, chargement, erreur } = useDonnees(() => integrationApi.resume(), [version])

  const apresSortie = p => {
    setVersion(v => v + 1)
    if (p.enAlerte) {
      notifier(`Stock bas : ${p.libelle} (${p.stockActuel}) est sous le seuil — une demande d'achat est nécessaire`,
        'warning')
    } else {
      notifier(`Sortie enregistrée : ${p.libelle}, stock restant ${p.stockActuel}`)
    }
  }

  return (
    <>
      <PageEnTete titre="Échanges avec les autres modules de l'ERP"
                  sousTitre="Ce que le Module Fournisseur reçoit des modules Stock et Comptabilité, et ce qu'il leur envoie (simulés)" />

      <SchemaFlux />

      {chargement && !r ? <Chargement /> : erreur ? <MessageErreur erreur={erreur} /> : (
        <Row className="g-3 mb-4">
          <Col md={6} lg={3}>
            <CarteStat titre="Entrées envoyées au Stock" valeur={formatNombre(r.quantiteEntree)}
                       detail={`${r.entreesStock} réception(s) conforme(s)`} variante="primary" />
          </Col>
          <Col md={6} lg={3}>
            <CarteStat titre="Sorties reçues du Stock" valeur={r.sortiesSimulees} detail="Ventes / Production (simulé)"
                       variante="secondary" />
          </Col>
          <Col md={6} lg={3}>
            <CarteStat titre="Produits en alerte" valeur={r.produitsEnAlerte} variante="danger"
                       detail={r.produitsEnAlerte ? 'Demande d\'achat à créer' : 'Aucun besoin'} />
          </Col>
          <Col md={6} lg={3}>
            <CarteStat titre="Paiements transmis à la Compta" valeur={formatMontant(r.montantPaiements)}
                       detail={`${r.ecrituresEnvoyees} écriture(s) · factures ${formatMontant(r.montantFacturesValidees)}`}
                       variante="success" />
          </Col>
        </Row>
      )}

      {r?.produitsEnAlerte > 0 && (
        <Alert variant="warning" className="d-flex justify-content-between align-items-center">
          <span>{r.produitsEnAlerte} produit(s) sous le seuil de réapprovisionnement : c'est le début du processus B.</span>
          {(user.role === 'MAGASINIER') && <Button as={Link} to="/b/demandes" size="sm" variant="warning">
            Créer une demande d'achat</Button>}
        </Alert>
      )}

      <Tabs defaultActiveKey="stock" className="mb-3">
        <Tab eventKey="stock" title="Module Stock">
          <OngletStock peutSimuler={peutSimuler} version={version} apresSortie={apresSortie} />
        </Tab>
        {voitCompta && (
          <Tab eventKey="compta" title="Module Comptabilité">
            <OngletCompta version={version} />
          </Tab>
        )}
      </Tabs>
    </>
  )
}
