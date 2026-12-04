import { useEffect, useState } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'

/**
 * Fenêtre de confirmation, avec un champ motif optionnel (refus, désactivation, litige…).
 * onConfirmer(motif) peut être async : le bouton est désactivé pendant l'envoi.
 * C'est la page qui ferme la fenêtre (show=false) et affiche l'erreur éventuelle.
 */
export default function ConfirmationModal({
  show, titre, texte, libelleConfirmer = 'Confirmer', variante = 'primary',
  demanderMotif = false, libelleMotif = 'Motif', onConfirmer, onAnnuler,
}) {
  const [motif, setMotif] = useState('')
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    if (show) {
      setMotif('')
      setEnvoi(false)
    }
  }, [show])

  const confirmer = async () => {
    setEnvoi(true)
    try {
      await onConfirmer(motif.trim())
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <Modal show={show} onHide={onAnnuler} centered>
      <Modal.Header closeButton>
        <Modal.Title as="h5">{titre}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {texte && <p className="mb-3">{texte}</p>}
        {demanderMotif && (
          <Form.Group>
            <Form.Label>{libelleMotif}</Form.Label>
            <Form.Control as="textarea" rows={3} value={motif} autoFocus
                          onChange={e => setMotif(e.target.value)} />
          </Form.Group>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onAnnuler} disabled={envoi}>Annuler</Button>
        <Button variant={variante} onClick={confirmer}
                disabled={envoi || (demanderMotif && !motif.trim())}>
          {envoi ? 'En cours…' : libelleConfirmer}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}
