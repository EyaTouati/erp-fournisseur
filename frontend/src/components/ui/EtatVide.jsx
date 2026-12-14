import Icone from '../Icones'

/** Message quand une liste est vide, avec un bouton d'action optionnel en children */
export default function EtatVide({ titre = 'Aucun élément', texte, children }) {
  return (
    <div className="etat-vide">
      <div className="etat-vide-icone"><Icone nom="boite" taille={28} /></div>
      <div className="fw-semibold mb-1" style={{ color: 'var(--erp-texte)' }}>{titre}</div>
      {texte && <div className="small mb-3">{texte}</div>}
      {children}
    </div>
  )
}
