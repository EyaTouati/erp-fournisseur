import { Alert } from 'react-bootstrap'
import { messageErreur } from '../../utils/format'

/** Affiche le message du backend ({code, message}) ; rien si erreur est null */
export default function MessageErreur({ erreur, onClose }) {
  if (!erreur) return null
  return (
    <Alert variant="danger" dismissible={!!onClose} onClose={onClose} className="mb-3">
      {messageErreur(erreur)}
    </Alert>
  )
}
