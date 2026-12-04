// Échanges simulés avec les modules Stock et Comptabilité (code commun)
import client from './client'

const donnees = r => r.data

export const resume = () => client.get('/integration/resume').then(donnees)
export const mouvementsStock = () => client.get('/integration/mouvements-stock').then(donnees)
export const ecritures = () => client.get('/integration/ecritures').then(donnees)
export const produits = () => client.get('/produits').then(donnees)
export const sortieStock = (produitId, quantite) =>
  client.post('/integration/stock/sortie', { produitId, quantite }).then(donnees)
