import { useState } from 'react'
import { Alert, Button, Card, Col, Row, Tab, Tabs } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../components/AuthContext'
import {
  BadgeStatut, Chargement, ConfirmationModal, HistoriqueStatut, MessageErreur, PageEnTete, useNotification,
} from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import * as aApi from '../../api/aApi'
import CatalogueOnglet from './CatalogueOnglet'
import EvaluationsOnglet from './EvaluationsOnglet'

export default function FournisseurDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const notifier = useNotification()
  const [version, setVersion] = useState(0)          // recharge la frise de l'historique
  const [desactivation, setDesactivation] = useState(false)
  const [erreurAction, setErreurAction] = useState(null)

  const { donnees: f, chargement, erreur, recharger } =
    useDonnees(() => aApi.lireFournisseur(id), [id])

  if (chargement && !f) return <Chargement />
  if (erreur) return <MessageErreur erreur={erreur} />
  if (!f) return null

  const estAchats = user.role === 'ACHATS'
  const peutAgir = estAchats && f.statut === 'ACTIF'

  const desactiver = async motif => {
    try {
      await aApi.desactiverFournisseur(id, motif)
      notifier('Fournisseur désactivé')
      setVersion(v => v + 1)
      recharger()
    } catch (e) {
      setErreurAction(e)
    } finally {
      setDesactivation(false)
    }
  }

  const onglets = []
  if (estAchats) {
    onglets.push(
      <Tab key="catalogue" eventKey="catalogue" title="Catalogue" className="pt-3">
        <CatalogueOnglet fournisseurId={id} peutModifier={peutAgir} />
      </Tab>,
    )
  }
  onglets.push(
    <Tab key="evaluations" eventKey="evaluations" title="Évaluations" className="pt-3">
      <EvaluationsOnglet fournisseurId={id} />
    </Tab>,
  )

  return (
    <>
      <PageEnTete titre={<>{f.nom} <BadgeStatut statut={f.statut} /></>} sousTitre={f.code}>
        <Button as={Link} to="/a/fournisseurs" variant="outline-secondary">Retour à la liste</Button>
        {peutAgir && <Button as={Link} to={`/a/fournisseurs/${id}/modifier`} variant="outline-primary">Modifier</Button>}
        {peutAgir && <Button as={Link} to={`/a/fournisseurs/${id}/evaluer`} variant="outline-primary">Évaluer</Button>}
        {peutAgir && <Button variant="danger" onClick={() => setDesactivation(true)}>Désactiver</Button>}
      </PageEnTete>

      <MessageErreur erreur={erreurAction} onClose={() => setErreurAction(null)} />

      {f.statut === 'INACTIF' && (
        <Alert variant="warning">
          Ce fournisseur est inactif. Motif : {f.motifDesactivation || '—'}
        </Alert>
      )}

      <Row className="g-4">
        <Col lg={8}>
          <Card className="mb-4">
            <Card.Header>Coordonnées</Card.Header>
            <Card.Body>
              <Row className="g-3">
                <Col md={6}><div className="text-muted small">Identifiant fiscal</div>{f.identifiantFiscal || '—'}</Col>
                <Col md={6}><div className="text-muted small">Conditions de paiement</div>{f.conditionsPaiement || '—'}</Col>
                <Col md={12}><div className="text-muted small">Adresse</div>{f.adresse || '—'}</Col>
                <Col md={6}><div className="text-muted small">Téléphone</div>{f.telephone || '—'}</Col>
                <Col md={6}><div className="text-muted small">E-mail</div>{f.email || '—'}</Col>
              </Row>
            </Card.Body>
          </Card>

          <Card>
            <Card.Body>
              <Tabs defaultActiveKey={estAchats ? 'catalogue' : 'evaluations'} id="onglets-fournisseur">
                {onglets}
              </Tabs>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card>
            <Card.Header>Historique</Card.Header>
            <Card.Body>
              <HistoriqueStatut type="FOURNISSEUR" id={id} version={version} />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <ConfirmationModal show={desactivation} titre="Désactiver le fournisseur"
                         texte={`Désactiver ${f.nom} ? Son historique est conservé.`}
                         variante="danger" libelleConfirmer="Désactiver"
                         demanderMotif libelleMotif="Motif de la désactivation"
                         onConfirmer={desactiver} onAnnuler={() => setDesactivation(false)} />
    </>
  )
}
