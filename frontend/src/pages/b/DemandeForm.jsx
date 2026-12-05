import { useState } from 'react'
import { Button, Card, Form } from 'react-bootstrap'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Chargement, MessageErreur, PageEnTete, useNotification } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { aujourdhui } from '../../utils/format'
import * as bApi from '../../api/bApi'

const libelleProduit = p => p.libelle ?? p.designation ?? p.nom ?? `Produit ${p.id}`

export default function DemandeForm() {
  const navigate = useNavigate()
  const notifier = useNotification()
  const [params] = useSearchParams()
  const [produitId, setProduitId] = useState(params.get('produitId') ?? '')
  const [quantite, setQuantite] = useState('')
  const [dateSouhaitee, setDateSouhaitee] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [erreurEnvoi, setErreurEnvoi] = useState(null)

  const { donnees: produits, chargement, erreur } = useDonnees(() => bApi.produits(), [])

  const envoyer = async e => {
    e.preventDefault()
    setEnvoi(true)
    setErreurEnvoi(null)
    try {
      await bApi.creerDemande({
        produitId: Number(produitId),
        quantite: Number(quantite),
        dateSouhaitee: dateSouhaitee || null,
      })
      notifier('Demande créée (brouillon)')
      navigate('/b/demandes')
    } catch (err) {
      setErreurEnvoi(err)
      setEnvoi(false)
    }
  }

  return (
    <>
      <PageEnTete titre="Nouvelle demande d'achat" sousTitre="Elle restera en brouillon jusqu'à sa soumission" />
      {chargement ? <Chargement /> : erreur ? <MessageErreur erreur={erreur} /> : (
        <Card style={{ maxWidth: 560 }}>
          <Card.Body>
            <MessageErreur erreur={erreurEnvoi} onClose={() => setErreurEnvoi(null)} />
            <Form onSubmit={envoyer}>
              <Form.Group className="mb-3" controlId="produit">
                <Form.Label>Produit</Form.Label>
                <Form.Select required value={produitId} onChange={e => setProduitId(e.target.value)}>
                  <option value="">— Choisir un produit —</option>
                  {(produits ?? []).map(p => <option key={p.id} value={p.id}>{libelleProduit(p)}</option>)}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3" controlId="quantite">
                <Form.Label>Quantité</Form.Label>
                <Form.Control type="number" min="1" step="1" required value={quantite}
                              onChange={e => setQuantite(e.target.value)} />
              </Form.Group>
              <Form.Group className="mb-4" controlId="dateSouhaitee">
                <Form.Label>Date souhaitée (facultative)</Form.Label>
                <Form.Control type="date" min={aujourdhui()} value={dateSouhaitee}
                              onChange={e => setDateSouhaitee(e.target.value)} />
              </Form.Group>
              <div className="d-flex gap-2">
                <Button type="submit" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</Button>
                <Button as={Link} to="/b/demandes" variant="outline-secondary" disabled={envoi}>Annuler</Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      )}
    </>
  )
}
