import { useState } from 'react'
import { Button, Form, Modal, Table } from 'react-bootstrap'
import { Chargement, EtatVide, MessageErreur, useNotification } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDateHeure, formatMontant } from '../../utils/format'
import * as aApi from '../../api/aApi'

/** Fenêtre « Ajouter un produit » (ligne = null) ou « Modifier le prix » (ligne = ligne du catalogue) */
function ModalLigne({ ligne, produitsDisponibles, fournisseurId, onFermer, onEnregistre }) {
  const notifier = useNotification()
  const [produitId, setProduitId] = useState('')
  const [prix, setPrix] = useState(ligne ? String(ligne.prixUnitaire) : '')
  const [delai, setDelai] = useState(ligne ? String(ligne.delaiJours) : '')
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState(null)

  const envoyer = async e => {
    e.preventDefault()
    setEnvoi(true)
    setErreur(null)
    try {
      if (ligne) {
        await aApi.modifierPrix(ligne.id, Number(prix), Number(delai))
        notifier('Prix mis à jour')
      } else {
        await aApi.ajouterAuCatalogue(fournisseurId,
          { produitId: Number(produitId), prixUnitaire: Number(prix), delaiJours: Number(delai) })
        notifier('Produit ajouté au catalogue')
      }
      onEnregistre()
    } catch (err) {
      setErreur(err)
      setEnvoi(false)
    }
  }

  return (
    <Modal show onHide={onFermer} centered>
      <Form onSubmit={envoyer}>
        <Modal.Header closeButton>
          <Modal.Title as="h5">
            {ligne ? `Modifier le prix — ${ligne.produitLibelle}` : 'Ajouter un produit'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <MessageErreur erreur={erreur} onClose={() => setErreur(null)} />
          {!ligne && (
            <Form.Group className="mb-3" controlId="produit">
              <Form.Label>Produit *</Form.Label>
              <Form.Select required value={produitId} onChange={e => setProduitId(e.target.value)}>
                <option value="">Choisir un produit…</option>
                {produitsDisponibles.map(p => (
                  <option key={p.id} value={p.id}>{p.reference} — {p.libelle}</option>
                ))}
              </Form.Select>
            </Form.Group>
          )}
          <Form.Group className="mb-3" controlId="prix">
            <Form.Label>Prix unitaire (DT) *</Form.Label>
            <Form.Control required type="number" min="0.001" step="0.001" value={prix}
                          onChange={e => setPrix(e.target.value)} />
          </Form.Group>
          <Form.Group controlId="delai">
            <Form.Label>Délai de livraison (jours) *</Form.Label>
            <Form.Control required type="number" min="0" step="1" value={delai}
                          onChange={e => setDelai(e.target.value)} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onFermer} disabled={envoi}>Annuler</Button>
          <Button type="submit" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}

/** Fenêtre « Historique » des prix d'une ligne */
function ModalHistorique({ ligne, onFermer }) {
  const { donnees, chargement, erreur } =
    useDonnees(() => (ligne ? aApi.historiquePrix(ligne.id) : Promise.resolve([])), [ligne?.id])

  return (
    <Modal show={!!ligne} onHide={onFermer} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title as="h5">Historique des prix — {ligne?.produitLibelle}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {chargement ? <Chargement />
          : erreur ? <MessageErreur erreur={erreur} />
          : !donnees || donnees.length === 0 ? (
            <EtatVide titre="Aucune modification" texte="Le prix n'a pas encore changé." />
          ) : (
            <Table hover responsive>
              <thead>
                <tr>
                  <th className="text-end">Ancien prix</th><th className="text-end">Nouveau prix</th>
                  <th>Date</th><th>Modifié par</th>
                </tr>
              </thead>
              <tbody>
                {donnees.map(h => (
                  <tr key={h.id}>
                    <td className="text-end montant">{formatMontant(h.ancienPrix)}</td>
                    <td className="text-end montant">{formatMontant(h.nouveauPrix)}</td>
                    <td>{formatDateHeure(h.dateModification)}</td>
                    <td>{h.modifiePar || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onFermer}>Fermer</Button>
      </Modal.Footer>
    </Modal>
  )
}

export default function CatalogueOnglet({ fournisseurId, peutModifier }) {
  const [ajout, setAjout] = useState(false)
  const [ligneEdition, setLigneEdition] = useState(null)
  const [ligneHistorique, setLigneHistorique] = useState(null)

  const { donnees, chargement, erreur, recharger } =
    useDonnees(() => aApi.listerCatalogue(fournisseurId), [fournisseurId])
  const { donnees: produits } = useDonnees(() => aApi.listerProduits(), [])

  const lignes = donnees ?? []
  const dejaPris = new Set(lignes.map(l => l.produitId))
  const produitsDisponibles = (produits ?? []).filter(p => !dejaPris.has(p.id))

  const apresEnregistrement = () => {
    setAjout(false)
    setLigneEdition(null)
    recharger()
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="text-muted small">Produits vendus par ce fournisseur, avec leur prix et leur délai.</div>
        {peutModifier && <Button size="sm" onClick={() => setAjout(true)}>Ajouter un produit</Button>}
      </div>

      {chargement ? <Chargement />
        : erreur ? <MessageErreur erreur={erreur} />
        : lignes.length === 0 ? (
          <EtatVide titre="Catalogue vide" texte="Aucun produit n'est encore proposé par ce fournisseur.">
            {peutModifier && <Button size="sm" onClick={() => setAjout(true)}>Ajouter un produit</Button>}
          </EtatVide>
        ) : (
          <Table hover responsive>
            <thead>
              <tr>
                <th>Référence</th><th>Produit</th><th className="text-end">Prix unitaire</th>
                <th>Délai</th><th />
              </tr>
            </thead>
            <tbody>
              {lignes.map(l => (
                <tr key={l.id}>
                  <td>{l.produitReference || '—'}</td>
                  <td>{l.produitLibelle || '—'}</td>
                  <td className="text-end montant">{formatMontant(l.prixUnitaire)}</td>
                  <td>{l.delaiJours} {l.delaiJours > 1 ? 'jours' : 'jour'}</td>
                  <td className="text-end">
                    <div className="d-flex gap-2 justify-content-end">
                      {peutModifier && (
                        <Button size="sm" variant="outline-primary" onClick={() => setLigneEdition(l)}>
                          Modifier le prix
                        </Button>
                      )}
                      <Button size="sm" variant="outline-secondary" onClick={() => setLigneHistorique(l)}>
                        Historique
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}

      {ajout && (
        <ModalLigne ligne={null} produitsDisponibles={produitsDisponibles}
                    fournisseurId={fournisseurId} onFermer={() => setAjout(false)}
                    onEnregistre={apresEnregistrement} />
      )}
      {ligneEdition && (
        <ModalLigne ligne={ligneEdition} produitsDisponibles={[]}
                    fournisseurId={fournisseurId} onFermer={() => setLigneEdition(null)}
                    onEnregistre={apresEnregistrement} />
      )}
      <ModalHistorique ligne={ligneHistorique} onFermer={() => setLigneHistorique(null)} />
    </>
  )
}
