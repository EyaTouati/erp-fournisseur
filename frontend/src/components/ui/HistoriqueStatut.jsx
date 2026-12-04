import client from '../../api/client'
import useDonnees from '../../hooks/useDonnees'
import { formatDateHeure } from '../../utils/format'
import BadgeStatut from './BadgeStatut'
import Chargement from './Chargement'
import MessageErreur from './MessageErreur'

/**
 * Frise des changements de statut d'un document (GET /api/historique/{type}/{id}).
 * <HistoriqueStatut type="COMMANDE" id={12} version={compteur} />
 * Changer "version" après une action recharge la frise.
 */
export default function HistoriqueStatut({ type, id, version = 0 }) {
  const { donnees, chargement, erreur } = useDonnees(
    () => client.get(`/historique/${type}/${id}`).then(r => r.data),
    [type, id, version],
  )

  if (chargement) return <Chargement />
  if (erreur) return <MessageErreur erreur={erreur} />
  if (!donnees?.length) return <div className="text-muted small">Aucun changement enregistré.</div>

  return (
    <ul className="timeline">
      {donnees.map((h, i) => (
        <li key={i}>
          <div className="d-flex flex-wrap align-items-center gap-2">
            {h.ancienStatut && <><BadgeStatut statut={h.ancienStatut} /><span className="text-muted">→</span></>}
            <BadgeStatut statut={h.nouveauStatut} />
          </div>
          <div className="small text-muted mt-1">
            {formatDateHeure(h.dateChangement)} · {h.utilisateur}
          </div>
          {h.commentaire && <div className="small fst-italic mt-1">« {h.commentaire} »</div>}
        </li>
      ))}
    </ul>
  )
}
