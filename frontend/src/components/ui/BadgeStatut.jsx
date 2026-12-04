import { Badge } from 'react-bootstrap'

// Couleur Bootstrap de chaque statut (dossier de référence, section 8.2)
const COULEURS = {
  ACTIF: 'success', INACTIF: 'secondary',
  BROUILLON: 'secondary', SOUMISE: 'info', ACCEPTEE: 'success', REFUSEE: 'danger',
  ENVOYEE: 'primary', OFFRES_RECUES: 'info', CLOTUREE: 'dark',
  RECUE: 'info', RETENUE: 'success', REJETEE: 'danger',
  EN_ATTENTE_VALIDATION: 'warning', VALIDEE: 'success', PARTIELLEMENT_RECUE: 'warning',
  FACTUREE: 'primary', PAYEE: 'success', ANNULEE: 'danger',
  EN_COURS: 'secondary', CONFORME: 'success', NON_CONFORME: 'danger',
  VERIFIEE: 'info', EN_LITIGE: 'danger',
  OUVERT: 'danger', RESOLU: 'success', OUVERTE: 'danger', TRAITEE: 'success',
}

const LIBELLES = {
  ACTIF: 'Actif', INACTIF: 'Inactif',
  BROUILLON: 'Brouillon', SOUMISE: 'Soumise', ACCEPTEE: 'Acceptée', REFUSEE: 'Refusée',
  ENVOYEE: 'Envoyée', OFFRES_RECUES: 'Offres reçues', CLOTUREE: 'Clôturée',
  RECUE: 'Reçue', RETENUE: 'Retenue', REJETEE: 'Rejetée',
  EN_ATTENTE_VALIDATION: 'En attente de validation', VALIDEE: 'Validée',
  PARTIELLEMENT_RECUE: 'Partiellement reçue', FACTUREE: 'Facturée', PAYEE: 'Payée', ANNULEE: 'Annulée',
  EN_COURS: 'En cours', CONFORME: 'Conforme', NON_CONFORME: 'Non conforme',
  VERIFIEE: 'Vérifiée', EN_LITIGE: 'En litige',
  OUVERT: 'Ouvert', RESOLU: 'Résolu', OUVERTE: 'Ouverte', TRAITEE: 'Traitée',
}

/** <BadgeStatut statut="EN_ATTENTE_VALIDATION" /> */
export default function BadgeStatut({ statut }) {
  if (!statut) return null
  const couleur = COULEURS[statut] ?? 'secondary'
  const texteSombre = couleur === 'warning' || couleur === 'info'
  return (
    <Badge bg={couleur} text={texteSombre ? 'dark' : undefined} className="badge-statut">
      {LIBELLES[statut] ?? statut}
    </Badge>
  )
}
