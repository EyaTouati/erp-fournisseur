/** Titre de page + sous-titre + boutons d'action à droite */
export default function PageEnTete({ titre, sousTitre, children }) {
  return (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <div>
        <h1 className="h4 mb-1">{titre}</h1>
        {sousTitre && <div className="text-muted small">{sousTitre}</div>}
      </div>
      {children && <div className="d-flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}
