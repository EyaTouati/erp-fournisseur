import { useCallback, useEffect, useState } from 'react'

/**
 * Charge des données au montage de la page.
 *   const { donnees, chargement, erreur, recharger } = useDonnees(() => aApi.listerFournisseurs(), [])
 * Le 2e paramètre : les valeurs qui doivent relancer le chargement (ex. [id, filtre]).
 */
export default function useDonnees(charger, dependances = []) {
  const [donnees, setDonnees] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState(null)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recharger = useCallback(async () => {
    setChargement(true)
    setErreur(null)
    try {
      setDonnees(await charger())
    } catch (e) {
      setErreur(e)
    } finally {
      setChargement(false)
    }
  }, dependances)

  useEffect(() => {
    recharger()
  }, [recharger])

  return { donnees, chargement, erreur, recharger, setDonnees }
}
