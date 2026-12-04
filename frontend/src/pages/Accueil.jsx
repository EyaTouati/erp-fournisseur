import { Card, Col, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../components/AuthContext'
import menuItems from '../components/menuConfig'
import menuCommun from '../components/menuCommun'
import { PageEnTete } from '../components/ui'

const DESCRIPTIONS = {
  '/a/fournisseurs': 'Fiches fournisseurs, catalogue, prix et évaluations',
  '/b/demandes': "Demandes d'achat et consultation des fournisseurs",
  '/b/demandes-prix': 'Demandes de prix, offres et comparateur',
  '/c/commandes': 'Bons de commande et suivi des statuts',
  '/c/validations': 'Commandes au-dessus du seuil à valider',
  '/c/receptions': 'Réception des livraisons et contrôle qualité',
  '/c/reclamations': 'Réclamations après une livraison non conforme',
  '/d/factures': 'Saisie des factures et concordance à trois',
  '/d/litiges': 'Écarts entre commande, réception et facture',
  '/d/tableau-de-bord': 'Montants à payer, en litige et payés',
  '/integration': 'Échanges simulés avec les modules Stock et Comptabilité',
}

export default function Accueil() {
  const { user } = useAuth()
  const liens = [...menuItems, ...menuCommun].filter(i => i.roles.includes(user.role))

  return (
    <>
      <PageEnTete titre={`Bonjour, ${user.username}`} sousTitre="Choisissez une activité pour commencer." />
      <Row xs={1} md={2} lg={3} className="g-3">
        {liens.map(l => (
          <Col key={l.chemin}>
            <Card as={Link} to={l.chemin} className="tuile-menu h-100 text-decoration-none text-reset">
              <Card.Body>
                <Card.Title as="h2" className="h6 mb-2">{l.titre}</Card.Title>
                <Card.Text className="small text-muted">{DESCRIPTIONS[l.chemin] ?? ''}</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </>
  )
}
