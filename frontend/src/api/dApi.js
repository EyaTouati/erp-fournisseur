import client from './client'

export const dApi = {
    commandesAFacturer: () => client.get('/d/commandes-a-facturer'),
    factures: (statut) => client.get('/d/factures', { params: statut ? { statut } : {} }),
    facture: (id) => client.get(`/d/factures/${id}`),
    creerFacture: (body) => client.post('/d/factures', body),
    concordance: (id) => client.get(`/d/factures/${id}/concordance`),
    verifier: (id) => client.post(`/d/factures/${id}/verifier`),
    corriger: (id, body) => client.post(`/d/factures/${id}/corriger`, body),
    valider: (id) => client.post(`/d/factures/${id}/valider`),
    payer: (id, body) => client.post(`/d/factures/${id}/paiements`, body),
    litiges: (statut) => client.get('/d/litiges', { params: statut ? { statut } : {} }),
    tableauDeBord: () => client.get('/d/tableau-de-bord'),
}

export const messageErreur = (err) => {
    const d = err.response?.data
    return d?.code ? `${d.code} : ${d.message}` : 'Erreur de communication avec le serveur'
}