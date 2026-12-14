// Appels API du sous-processus A (Fournisseurs et catalogue)
import client from './client'

const donnees = r => r.data

// ---- Fournisseurs ----
export const listerFournisseurs = (statut, q) =>
  client.get('/a/fournisseurs', { params: { statut: statut || undefined, q: q || undefined } }).then(donnees)

export const lireFournisseur = id => client.get(`/a/fournisseurs/${id}`).then(donnees)

export const creerFournisseur = f => client.post('/a/fournisseurs', f).then(donnees)

export const modifierFournisseur = (id, f) => client.put(`/a/fournisseurs/${id}`, f).then(donnees)

export const desactiverFournisseur = (id, motif) =>
  client.post(`/a/fournisseurs/${id}/desactiver`, { motif }).then(donnees)

// ---- Catalogue ----
export const listerCatalogue = id => client.get(`/a/fournisseurs/${id}/catalogue`).then(donnees)

export const ajouterAuCatalogue = (id, ligne) =>
  client.post(`/a/fournisseurs/${id}/catalogue`, ligne).then(donnees)

export const modifierPrix = (catalogueId, prixUnitaire, delaiJours) =>
  client.put(`/a/catalogue/${catalogueId}`, { prixUnitaire, delaiJours }).then(donnees)

export const historiquePrix = catalogueId =>
  client.get(`/a/catalogue/${catalogueId}/historique`).then(donnees)

// ---- Évaluations ----
export const listerEvaluations = id => client.get(`/a/fournisseurs/${id}/evaluations`).then(donnees)

export const evaluer = (id, evaluation) =>
  client.post(`/a/fournisseurs/${id}/evaluations`, evaluation).then(donnees)

// ---- Produits ----
export const listerProduits = () => client.get('/produits').then(donnees)

// ---- Commandes réceptionnées (processus C) ----
export const listerCommandesReceptionnees = () =>
  client.get('/c/commandes', { params: { statut: 'RECUE' } }).then(donnees)
