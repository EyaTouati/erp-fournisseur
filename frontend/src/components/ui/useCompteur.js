import { useEffect, useState } from 'react'

/** Fait défiler un nombre de 0 jusqu'à `cible` (désactivé si l'utilisateur limite les animations) */
export default function useCompteur(cible, duree = 1100) {
  const [valeur, setValeur] = useState(0)

  useEffect(() => {
    const n = Number(cible)
    if (!Number.isFinite(n)) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const t = setTimeout(() => setValeur(n), 0)
      return () => clearTimeout(t)
    }
    let raf
    const debut = performance.now()
    const pas = now => {
      const p = Math.min(1, (now - debut) / duree)
      setValeur(n * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(pas)
    }
    raf = requestAnimationFrame(pas)
    return () => cancelAnimationFrame(raf)
  }, [cible, duree])

  return Number.isFinite(Number(cible)) ? valeur : 0
}
