/** Message quand une liste est vide, avec un bouton d'action optionnel en children */
export default function EtatVide({ titre = 'Aucun élément', texte, children }) {
  return (
    <div className="etat-vide">
      <div className="fw-semibold mb-1">{titre}</div>
      {texte && <div className="small mb-3">{texte}</div>}
      {children}
    </div>
  )
}
