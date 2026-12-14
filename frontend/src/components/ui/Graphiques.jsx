import { useEffect, useState } from 'react'

// Palette de graphiques : verts/sauge d'abord, puis teintes distinctes (pas de bleu)
export const COULEURS_GRAPHIQUES = ['#10b981', '#d97706', '#0e7490', '#dc2626', '#84a98c', '#7c3aed', '#65a30d', '#64748b']

/** Hook : false au premier rendu puis true, pour déclencher les transitions CSS d'entrée */
function useEntree(delai = 80) {
  const [pret, setPret] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setPret(true), delai)
    return () => clearTimeout(t)
  }, [delai])
  return pret
}

/**
 * Anneau animé. donnees = [{ nom, valeur, couleur? }]
 * Survol d'une part ou d'une ligne de légende : la part est mise en avant et son détail s'affiche au centre.
 */
export function Donut({ donnees, libelleCentre = 'Total', taille = 190, format = v => v.toLocaleString('fr-FR') }) {
  const [actif, setActif] = useState(null)
  const pret = useEntree()
  const parts = donnees.filter(d => d.valeur > 0)
  const total = parts.reduce((s, d) => s + d.valeur, 0)

  if (total === 0) return <div className="graphique-vide">Pas encore de données à afficher.</div>

  const epaisseur = 22
  const r = (taille - epaisseur) / 2
  const c = 2 * Math.PI * r
  let cumul = 0
  const arcs = parts.map((d, i) => {
    const part = d.valeur / total
    const longueur = Math.max(part * c - (parts.length > 1 ? 4 : 0), 0.1)
    const arc = { ...d, i, couleur: d.couleur ?? COULEURS_GRAPHIQUES[i % COULEURS_GRAPHIQUES.length], longueur, decalage: -cumul, part }
    cumul += part * c
    return arc
  })
  const courant = actif !== null ? arcs[actif] : null

  return (
    <div className="donut-zone">
      <div className="donut" style={{ width: taille, height: taille }}>
        <svg width={taille} height={taille} viewBox={`0 0 ${taille} ${taille}`} role="img"
          aria-label={`Répartition : ${arcs.map(a => `${a.nom} ${a.valeur}`).join(', ')}`}>
          <g transform={`rotate(-90 ${taille / 2} ${taille / 2})`}>
            <circle className="donut-piste" cx={taille / 2} cy={taille / 2} r={r} strokeWidth={epaisseur} />
            {arcs.map(a => (
              <circle key={a.nom} className="donut-arc" cx={taille / 2} cy={taille / 2} r={r}
                stroke={a.couleur}
                strokeWidth={actif === a.i ? epaisseur + 6 : epaisseur}
                strokeDasharray={pret ? `${a.longueur} ${c}` : `0 ${c}`}
                strokeDashoffset={a.decalage}
                opacity={actif === null || actif === a.i ? 1 : 0.35}
                onMouseEnter={() => setActif(a.i)} onMouseLeave={() => setActif(null)} />
            ))}
          </g>
        </svg>
        <div className="donut-centre">
          <strong style={{ color: courant?.couleur }}>{format(courant ? courant.valeur : total)}</strong>
          <span>{courant ? courant.nom : libelleCentre}</span>
        </div>
      </div>
      <ul className="legende">
        {arcs.map(a => (
          <li key={a.nom} style={{ '--i': a.i }} className={actif === a.i ? 'actif' : ''}
            onMouseEnter={() => setActif(a.i)} onMouseLeave={() => setActif(null)}>
            <i style={{ background: a.couleur }} />
            <span className="nom">{a.nom}</span>
            <span className="val">{format(a.valeur)}</span>
            <span className="pct">{Math.round(a.part * 100)} %</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Barres horizontales animées. donnees = [{ nom, valeur, couleur? }] */
export function Barres({ donnees, format = v => v.toLocaleString('fr-FR') }) {
  const pret = useEntree()
  const max = Math.max(...donnees.map(d => d.valeur), 0)
  if (!donnees.length || max === 0) return <div className="graphique-vide">Pas encore de données à afficher.</div>
  return (
    <div className="barres">
      {donnees.map((d, i) => (
        <div className="barre-ligne" key={d.nom}>
          <div className="tete"><span>{d.nom}</span><span>{format(d.valeur)}</span></div>
          <div className="barre-piste">
            <div className="barre-remplie" style={{
              width: pret ? `${(d.valeur / max) * 100}%` : 0,
              transitionDelay: `${i * 90}ms`,
              backgroundColor: d.couleur ?? COULEURS_GRAPHIQUES[i % COULEURS_GRAPHIQUES.length],
            }} />
          </div>
        </div>
      ))}
    </div>
  )
}
