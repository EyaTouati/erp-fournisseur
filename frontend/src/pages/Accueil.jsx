import { useEffect, useState } from 'react'
import { Col, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../components/AuthContext'
import menuItems from '../components/menuConfig'
import menuCommun from '../components/menuCommun'
import Icone, { nomIconeDuChemin } from '../components/Icones'
import { CarteStat, Donut } from '../components/ui'
import { listerCommandes } from '../api/cApi'
import { produitsEnAlerte } from '../api/bApi'
import { dApi } from '../api/dApi'
import { formatMontant } from '../utils/format'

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

const NOMS_ROLES = {
  MAGASINIER: 'Magasinier', ACHATS: 'Responsable achats', DIRECTEUR: 'Directeur', COMPTABLE: 'Comptable',
}

const STATUTS_COMMANDE = {
  BROUILLON: ['Brouillon', '#84a98c'],
  EN_ATTENTE_VALIDATION: ['À valider', '#d97706'],
  VALIDEE: ['Validées', '#10b981'],
  ENVOYEE: ['Envoyées', '#0e7490'],
  PARTIELLEMENT_RECUE: ['Part. reçues', '#7c3aed'],
  CLOTUREE: ['Clôturées', '#65a30d'],
  REFUSEE: ['Refusées', '#dc2626'],
  ANNULEE: ['Annulées', '#64748b'],
}

function salutation() {
  const h = new Date().getHours()
  return h < 6 ? 'Bonne nuit' : h < 18 ? 'Bonjour' : 'Bonsoir'
}

export default function Accueil() {
  const { user } = useAuth()
  const liens = [...menuItems, ...menuCommun].filter(i => i.roles.includes(user.role))
  const [commandes, setCommandes] = useState(null)
  const [alertes, setAlertes] = useState(null)
  const [factures, setFactures] = useState(null)

  // Chaque appel échoue en silence : l'accueil reste utilisable sans indicateurs
  useEffect(() => {
    if (user.role === 'COMPTABLE') {
      dApi.tableauDeBord().then(r => setFactures(r.data)).catch(() => {})
      return
    }
    listerCommandes().then(setCommandes).catch(() => {})
    if (user.role === 'MAGASINIER' || user.role === 'ACHATS') {
      produitsEnAlerte().then(a => setAlertes(Array.isArray(a) ? a.length : null)).catch(() => {})
    }
  }, [user.role])

  const nb = statut => (commandes ?? []).filter(c => c.statut === statut).length
  const donut = Object.entries(STATUTS_COMMANDE)
    .map(([s, [nom, couleur]]) => ({ nom, couleur, valeur: nb(s) }))
  const aReceptionner = nb('ENVOYEE') + nb('PARTIELLEMENT_RECUE')

  const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <>
      <section className="hero">
        <span className="hero-role">{NOMS_ROLES[user.role] ?? user.role}</span>
        <h1>{salutation()}, {user.username}</h1>
        <p>Voici l'essentiel de votre activité. Choisissez un module pour continuer.</p>
        <div className="date">{date}</div>
      </section>

      {commandes && (
        <>
          <Row xs={1} sm={2} xl={4} className="g-3 mb-3">
            <Col><CarteStat titre="Commandes" nombre={commandes.length} icone="commandes" detail="Toutes périodes" delai={0} /></Col>
            <Col><CarteStat titre="À valider" nombre={nb('EN_ATTENTE_VALIDATION')} icone="validations" variante="warning" detail="Au-dessus du seuil" delai={80} /></Col>
            <Col><CarteStat titre="À réceptionner" nombre={aReceptionner} icone="receptions" variante="info" detail="Envoyées ou partielles" delai={160} /></Col>
            {alertes !== null
              ? <Col><CarteStat titre="Stock en alerte" nombre={alertes} icone="alerte" variante={alertes > 0 ? 'danger' : 'success'} detail="Sous le seuil mini" delai={240} /></Col>
              : <Col><CarteStat titre="Clôturées" nombre={nb('CLOTUREE')} icone="argent" variante="success" detail="Cycle terminé" delai={240} /></Col>}
          </Row>
          <div className="card mb-2">
            <div className="card-body">
              <div className="graphique-titre"><h2>Commandes par statut</h2><small>{commandes.length} au total</small></div>
              <Donut donnees={donut} libelleCentre="commandes" />
            </div>
          </div>
        </>
      )}

      {factures && (
        <Row xs={1} md={3} className="g-3 mb-3">
          <Col><CarteStat titre="À payer" nombre={Number(factures.aPayer)} format={formatMontant} icone="horloge" variante="warning" delai={0} /></Col>
          <Col><CarteStat titre="En litige" nombre={Number(factures.enLitige)} format={formatMontant} icone="litiges" variante="danger" delai={80} /></Col>
          <Col><CarteStat titre="Payés" nombre={Number(factures.payes)} format={formatMontant} icone="argent" variante="success" delai={160} /></Col>
        </Row>
      )}

      <h2 className="section-titre">Accès rapides</h2>
      <Row xs={1} md={2} xl={3} className="g-3 stagger">
        {liens.map((l, i) => (
          <Col key={l.chemin} style={{ '--i': i }}>
            <Link to={l.chemin} className="card tuile-menu">
              <span className="tuile-icone"><Icone nom={nomIconeDuChemin(l.chemin)} taille={22} /></span>
              <h2>{l.titre}</h2>
              <p>{DESCRIPTIONS[l.chemin] ?? ''}</p>
              <span className="tuile-lien">Ouvrir <Icone nom="fleche" taille={16} /></span>
            </Link>
          </Col>
        ))}
      </Row>
    </>
  )
}
