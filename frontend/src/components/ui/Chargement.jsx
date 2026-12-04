import { Spinner } from 'react-bootstrap'

export default function Chargement({ texte = 'Chargement…' }) {
  return (
    <div className="d-flex align-items-center justify-content-center gap-2 py-5 text-muted">
      <Spinner animation="border" size="sm" />
      <span>{texte}</span>
    </div>
  )
}
