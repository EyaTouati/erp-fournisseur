// Formats communs : montants, dates et messages d'erreur du backend

const nombre3 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })
const nombre = new Intl.NumberFormat('fr-FR')

/** 6000 -> "6 000,000 DT" */
export function formatMontant(valeur) {
  if (valeur === null || valeur === undefined || valeur === '') return '—'
  return `${nombre3.format(Number(valeur))} DT`
}

/** 1500 -> "1 500" */
export function formatNombre(valeur) {
  if (valeur === null || valeur === undefined || valeur === '') return '—'
  return nombre.format(Number(valeur))
}

/** "2026-12-04" ou "2026-12-04T10:15:00" -> "04/12/2026" */
export function formatDate(valeur) {
  if (!valeur) return '—'
  const jour = String(valeur).slice(0, 10)
  const [a, m, j] = jour.split('-')
  return j && m && a ? `${j}/${m}/${a}` : String(valeur)
}

/** "2026-12-04T10:15:00" -> "04/12/2026 10:15" */
export function formatDateHeure(valeur) {
  if (!valeur) return '—'
  const texte = String(valeur)
  const heure = texte.length > 10 ? texte.slice(11, 16) : ''
  return `${formatDate(texte)}${heure ? ' ' + heure : ''}`
}

/** Date du jour au format attendu par un <input type="date"> : "2026-12-04" */
export function aujourdhui(decalageJours = 0) {
  const d = new Date()
  d.setDate(d.getDate() + decalageJours)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const j = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${j}`
}

/** Message lisible à partir d'une erreur axios ({code, message} renvoyé par le backend) */
export function messageErreur(erreur) {
  if (!erreur) return null
  if (typeof erreur === 'string') return erreur
  const reponse = erreur.response
  if (reponse?.data?.message) return reponse.data.message
  if (reponse?.status === 403) return "Vous n'avez pas le droit de faire cette action."
  if (reponse?.status === 404) return 'Élément introuvable.'
  if (reponse?.status === 401) return 'Session expirée : reconnectez-vous.'
  return 'Erreur de communication avec le serveur.'
}
