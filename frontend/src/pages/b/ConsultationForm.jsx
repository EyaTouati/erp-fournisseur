import { useState } from 'react'
import { Alert, Button, Card, Form } from 'react-bootstrap'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Chargement, MessageErreur, PageEnTete, useNotification } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { aujourdhui } from '../../utils/format'
import * as bApi from '../../api/bApi'

const nomFournisseur = f => f.nom ?? f.raisonSociale ?? `Fournisseur ${f.id}`

export default function ConsultationForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const notifier = useNotification()
  const [dateLimite, setDateLimite] = useState('')
  const [choisis, setChoisis] = useState([])
  const [envoi, setEnvoi] = useState(false)
  const [erreurEnvoi, setErreurEnvoi] = useState(null)

  const { donnees, chargement, erreur } = useDonnees(async () => {
    const demande = await bApi.lireDemande(id)
    const fournisseurs = await bApi.fournisseursActifs(demande.produitId)
    return { demande, fournisseurs }
  }, [id])

  const basculer = fid =>
    setChoisis(c => (c.includes(fid) ? c.filter(x => x !== fid) : [...c, fid]))

  const envoyer = async e => {
    e.preventDefault()
    setEnvoi(true)
    setErreurEnvoi(null)
    try {
      const dp = await bApi.creerDemandePrix({
        demandeAchatId: Number(id), dateLimite, fournisseurIds: choisis,
      })
      notifier('Consultation créée')
      navigate(`/b/demandes-prix/${dp.id}`)
    } catch (err) {
      setErreurEnvoi(err)
      setEnvoi(false)
    }
  }

  if (chargement) return <Chargement />
  if (erreur) return <MessageErreur erreur={erreur} />
  const { demande, fournisseurs } = donnees

  return (
    <>
      <PageEnTete titre="Lancer la consultation"
                  sousTitre={`${demande.numero} — ${demande.produitLibelle} × ${demande.quantite}`} />
      <Card style={{ maxWidth: 640 }}>
        <Card.Body>
          <MessageErreur erreur={erreurEnvoi} onClose={() => setErreurEnvoi(null)} />
          <Form onSubmit={envoyer}>
            <Form.Group className="mb-3" controlId="dateLimite">
              <Form.Label>Date limite de réponse</Form.Label>
              <Form.Control type="date" required min={aujourdhui(1)} value={dateLimite}
                            onChange={e => setDateLimite(e.target.value)} />
            </Form.Group>

            <Form.Label className="fw-semibold">Fournisseurs actifs à consulter (au moins 2)</Form.Label>
            {fournisseurs.length === 0 ? (
              <Alert variant="warning">Aucun fournisseur actif pour ce produit.</Alert>
            ) : (
              <div className="mb-3">
                {fournisseurs.map(f => (
                  <Form.Check key={f.id} type="checkbox" id={`f-${f.id}`} label={nomFournisseur(f)}
                              checked={choisis.includes(f.id)} onChange={() => basculer(f.id)} />
                ))}
              </div>
            )}
            {choisis.length < 2 && fournisseurs.length > 0 && (
              <div className="small text-muted mb-3">Sélectionnez au moins deux fournisseurs.</div>
            )}

            <div className="d-flex gap-2">
              <Button type="submit" disabled={envoi || choisis.length < 2 || !dateLimite}>
                {envoi ? 'Création…' : 'Créer la demande de prix'}
              </Button>
              <Button as={Link} to="/b/demandes" variant="outline-secondary" disabled={envoi}>Annuler</Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </>
  )
}
