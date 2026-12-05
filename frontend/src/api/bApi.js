import client from './client'

const get = (url, config) => client.get(url, config).then(r => r.data)
const post = (url, corps) => client.post(url, corps).then(r => r.data)

// Demandes d'achat
export const listerDemandes = () => get('/b/demandes')
export const lireDemande = id => get(`/b/demandes/${id}`)
export const creerDemande = corps => post('/b/demandes', corps)
export const soumettreDemande = id => post(`/b/demandes/${id}/soumettre`)
export const accepterDemande = id => post(`/b/demandes/${id}/accepter`)
export const refuserDemande = (id, motif) => post(`/b/demandes/${id}/refuser`, { motif })

// Demandes de prix
export const listerDemandesPrix = () => get('/b/demandes-prix')
export const lireDemandePrix = id => get(`/b/demandes-prix/${id}`)
export const creerDemandePrix = corps => post('/b/demandes-prix', corps)
export const envoyerDemandePrix = id => post(`/b/demandes-prix/${id}/envoyer`)

// Offres
export const listerOffres = demandePrixId => get(`/b/demandes-prix/${demandePrixId}/offres`)
export const saisirOffre = (demandePrixId, corps) => post(`/b/demandes-prix/${demandePrixId}/offres`, corps)
export const retenirOffre = (id, justification) =>
  post(`/b/offres/${id}/retenir`, justification ? { justification } : {})
export const rejeterOffre = id => post(`/b/offres/${id}/rejeter`)

// Données des autres sous-processus (lecture seule)
export const produits = () => get('/produits')
export const produitsEnAlerte = () => get('/produits/alertes')
export const fournisseursActifs = produitId => get('/a/fournisseurs/actifs', { params: { produitId } })
