import { useEffect, useState } from 'react'
import { Alert, Button, Card, Form, ToggleButton, ToggleButtonGroup } from 'react-bootstrap'
import { useNavigate, useParams } from 'react-router-dom'
import { Chargement, MessageErreur, PageEnTete, useNotification } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import * as aApi from '../../api/aApi'

function Notes({ nom, libelle, valeur, onChange }) {
  return (
    <Form.Group className="mb-4">
      <Form.Label className="d-block">{libelle} *</Form.Label>
      <ToggleButtonGroup type="radio" name={nom} value={valeur} onChange={onChange}>
        {[1, 2, 3, 4, 5].map(n => (
          <ToggleButton key={n} id={`${nom}-${n}`} value={n} variant="outline-primary">
            {n}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Form.Group>
  )
}

export default function EvaluationForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const notifier = useNotification()

  const [noteDelai, setNoteDelai] = useState(null)
  const [noteQualite, setNoteQualite] = useState(null)
  const [notePrix, setNotePrix] = useState(null)
  const [commande, setCommande] = useState('')
  const [commentaire, setCommentaire] = useState('')
  const [commandes, setCommandes] = useState([])
  const [chargementCommandes, setChargementCommandes] = useState(true)
  const [erreurCommandes, setErreurCommandes] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState(null)

  const { donnees: f, chargement, erreur: erreurChargement } =
    useDonnees(() => aApi.lireFournisseur(id), [id])

  useEffect(() => {
    let actif = true

    const chargerCommandes = async () => {
      setChargementCommandes(true)
      setErreurCommandes(null)

      try {
        const resultat = await aApi.listerCommandesReceptionnees()
        if (actif) {
          setCommandes(resultat.filter(c => String(c.fournisseurId) === String(id)))
        }
      } catch (err) {
        if (actif) setErreurCommandes(err)
      } finally {
        if (actif) setChargementCommandes(false)
      }
    }

    chargerCommandes()

    return () => {
      actif = false
    }
  }, [id])

  const toutesChoisies = Boolean(noteDelai && noteQualite && notePrix && commande)
  const moyenne = toutesChoisies ? (noteDelai + noteQualite + notePrix) / 3 : null

  const envoyer = async e => {
    e.preventDefault()
    if (!toutesChoisies) return

    setEnvoi(true)
    setErreur(null)

    try {
      await aApi.evaluer(id, {
        commandeId: Number(commande),
        noteDelai,
        noteQualite,
        notePrix,
        commentaire: commentaire.trim() || null,
      })

      notifier('Évaluation enregistrée')
      navigate(`/a/fournisseurs/${id}`)
    } catch (err) {
      setErreur(err)
      setEnvoi(false)
    }
  }

  if (chargement) return <Chargement />
  if (erreurChargement) return <MessageErreur erreur={erreurChargement} />

  return (
    <>
      <PageEnTete
        titre="Évaluer le fournisseur"
        sousTitre={f ? `${f.nom} (${f.code})` : ''}
      />

      <Card>
        <Card.Body>
          <MessageErreur erreur={erreur} onClose={() => setErreur(null)} />

          <Form onSubmit={envoyer}>
            <Form.Group className="mb-4" controlId="commande">
              <Form.Label>Commande réceptionnée *</Form.Label>

              {chargementCommandes ? (
                <Form.Text className="d-block">Chargement des commandes...</Form.Text>
              ) : erreurCommandes ? (
                <Alert variant="danger">
                  Impossible de charger les commandes réceptionnées.
                  <div className="mt-2">
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => window.location.reload()}
                    >
                      Réessayer
                    </Button>
                  </div>
                </Alert>
              ) : commandes.length === 0 ? (
                <Alert variant="warning">
                  Aucune commande réceptionnée n'est disponible pour ce fournisseur.
                  Une commande doit être réceptionnée avant de pouvoir l'évaluer.
                </Alert>
              ) : (
                <Form.Select
                  value={commande}
                  onChange={e => setCommande(e.target.value)}
                  required
                >
                  <option value="">Sélectionner une commande</option>
                  {commandes.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.numero}
                    </option>
                  ))}
                </Form.Select>
              )}
            </Form.Group>

            <Notes
              nom="delai"
              libelle="Délai de livraison"
              valeur={noteDelai}
              onChange={setNoteDelai}
            />
            <Notes
              nom="qualite"
              libelle="Qualité"
              valeur={noteQualite}
              onChange={setNoteQualite}
            />
            <Notes
              nom="prix"
              libelle="Prix"
              valeur={notePrix}
              onChange={setNotePrix}
            />

            <div className="mb-4">
              <span className="text-muted">Moyenne : </span>
              <strong>
                {moyenne === null ? '—' : `${moyenne.toFixed(1).replace('.', ',')} / 5`}
              </strong>
            </div>

            <Form.Group className="mb-4" controlId="commentaire">
              <Form.Label>Commentaire</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={commentaire}
                onChange={e => setCommentaire(e.target.value)}
              />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button
                type="submit"
                disabled={envoi || !toutesChoisies || chargementCommandes || Boolean(erreurCommandes)}
              >
                {envoi ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
              <Button
                variant="outline-secondary"
                disabled={envoi}
                onClick={() => navigate(-1)}
              >
                Annuler
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </>
  )
}
