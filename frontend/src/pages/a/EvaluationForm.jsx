import { useState } from 'react'
import { Button, Card, Form, ToggleButton, ToggleButtonGroup } from 'react-bootstrap'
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
          <ToggleButton key={n} id={`${nom}-${n}`} value={n} variant="outline-primary">{n}</ToggleButton>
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
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState(null)

  const { donnees: f, chargement, erreur: erreurChargement } =
    useDonnees(() => aApi.lireFournisseur(id), [id])

  const toutesChoisies = noteDelai && noteQualite && notePrix          // RG-A4 : 3 notes de 1 à 5
  const moyenne = toutesChoisies ? (noteDelai + noteQualite + notePrix) / 3 : null

  const envoyer = async e => {
    e.preventDefault()
    setEnvoi(true)
    setErreur(null)
    try {
      await aApi.evaluer(id, {
        commandeId: commande ? Number(commande) : null,
        noteDelai, noteQualite, notePrix,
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
      <PageEnTete titre="Évaluer le fournisseur" sousTitre={f ? `${f.nom} (${f.code})` : ''} />
      <Card>
        <Card.Body>
          <MessageErreur erreur={erreur} onClose={() => setErreur(null)} />
          <Form onSubmit={envoyer}>
            <Notes nom="delai" libelle="Délai de livraison" valeur={noteDelai} onChange={setNoteDelai} />
            <Notes nom="qualite" libelle="Qualité" valeur={noteQualite} onChange={setNoteQualite} />
            <Notes nom="prix" libelle="Prix" valeur={notePrix} onChange={setNotePrix} />

            <div className="mb-4">
              <span className="text-muted">Moyenne : </span>
              <strong>{moyenne === null ? '—' : `${moyenne.toFixed(1).replace('.', ',')} / 5`}</strong>
            </div>

            <Form.Group className="mb-3" controlId="commande">
              <Form.Label>Numéro de commande (optionnel)</Form.Label>
              <Form.Control type="number" min="1" value={commande} onChange={e => setCommande(e.target.value)} />
            </Form.Group>
            <Form.Group className="mb-4" controlId="commentaire">
              <Form.Label>Commentaire</Form.Label>
              <Form.Control as="textarea" rows={3} value={commentaire}
                            onChange={e => setCommentaire(e.target.value)} />
            </Form.Group>

            <div className="d-flex gap-2">
              <Button type="submit" disabled={envoi || !toutesChoisies}>
                {envoi ? 'Enregistrement…' : 'Enregistrer'}
              </Button>
              <Button variant="outline-secondary" disabled={envoi} onClick={() => navigate(-1)}>Annuler</Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </>
  )
}
