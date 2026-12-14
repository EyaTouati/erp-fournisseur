import { Card } from 'react-bootstrap'
import Icone from '../Icones'
import useCompteur from './useCompteur'

/**
 * Indicateur chiffré.
 *  - valeur texte : <CarteStat titre="À payer" valeur="12 000 DT" />
 *  - valeur numérique animée : <CarteStat titre="Commandes" nombre={12} /> ou nombre + format
 */
export default function CarteStat({ titre, valeur, nombre, format, detail, variante = 'primary', icone, delai = 0 }) {
  const anime = useCompteur(nombre ?? 0)
  const affichage = nombre !== undefined
    ? (format ? format(anime) : Math.round(anime).toLocaleString('fr-FR'))
    : valeur

  return (
    <Card className={`carte-stat carte-stat-${variante}`} style={{ animationDelay: `${delai}ms` }}>
      <Card.Body>
        <div className="corps">
          <div>
            <div className="titre">{titre}</div>
            <div className="valeur">{affichage}</div>
            {detail && <div className="detail">{detail}</div>}
          </div>
          {icone && <span className="puce-icone"><Icone nom={icone} taille={22} /></span>}
        </div>
      </Card.Body>
    </Card>
  )
}
