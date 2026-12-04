// Appels API du sous-processus C (dossier de référence, section 12.5)
import client from './client'

const donnees = r => r.data
const filtre = v => (v ? v : undefined)

export const listerCommandes = statut =>
  client.get('/c/commandes', { params: { statut: filtre(statut) } }).then(donnees)
export const lireCommande = id => client.get(`/c/commandes/${id}`).then(donnees)
export const creerCommande = offreId => client.post('/c/commandes', { offreId }).then(donnees)
export const modifierCommande = (id, lignes) => client.put(`/c/commandes/${id}`, { lignes }).then(donnees)
export const soumettreCommande = id => client.post(`/c/commandes/${id}/soumettre`).then(donnees)
export const validerCommande = id => client.post(`/c/commandes/${id}/valider`).then(donnees)
export const refuserCommande = (id, motif) => client.post(`/c/commandes/${id}/refuser`, { motif }).then(donnees)
export const annulerCommande = id => client.post(`/c/commandes/${id}/annuler`).then(donnees)
export const envoyerCommande = id => client.post(`/c/commandes/${id}/envoyer`).then(donnees)

export const receptionner = (commandeId, lignes, commentaire) =>
  client.post(`/c/commandes/${commandeId}/receptions`, { lignes, commentaire }).then(donnees)
export const listerReceptions = commandeId =>
  client.get('/c/receptions', { params: { commandeId: filtre(commandeId) } }).then(donnees)

export const creerReclamation = (receptionId, motif) =>
  client.post(`/c/receptions/${receptionId}/reclamations`, { motif }).then(donnees)
export const listerReclamations = statut =>
  client.get('/c/reclamations', { params: { statut: filtre(statut) } }).then(donnees)

// Offres retenues de B : point de départ d'un bon de commande (RG-C1)
export const offresRetenues = () => client.get('/b/offres', { params: { statut: 'RETENUE' } }).then(donnees)

// Petits outils partagés par les pages C
export const nomFournisseur = c => c?.fournisseurNom ?? (c?.fournisseurId ? `Fournisseur n° ${c.fournisseurId}` : '—')
export const resteARecevoir = l => (l.quantite ?? 0) - (l.quantiteRecue ?? 0)
