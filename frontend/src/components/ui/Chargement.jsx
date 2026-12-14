export default function Chargement({ texte = 'Chargement…' }) {
  return (
    <div className="chargement" role="status">
      <div className="chargement-anneau" />
      <span>{texte}</span>
    </div>
  )
}
