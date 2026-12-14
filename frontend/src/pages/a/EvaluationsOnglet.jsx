import { Col, Row, Table } from 'react-bootstrap'
import { CarteStat, Chargement, EtatVide, MessageErreur } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDate } from '../../utils/format'
import * as aApi from '../../api/aApi'

export default function EvaluationsOnglet({ fournisseurId }) {
  const { donnees, chargement, erreur } =
    useDonnees(() => aApi.listerEvaluations(fournisseurId), [fournisseurId])

  if (chargement) return <Chargement />
  if (erreur) return <MessageErreur erreur={erreur} />

  const liste = donnees?.evaluations ?? []
  const moyenne = donnees?.moyenne
  const derniere = liste.length ? liste[0].dateEvaluation : null     // liste triée de la plus récente à la plus ancienne

  return (
    <>
      <Row className="g-3 mb-4">
        <Col md={4}>
          <CarteStat titre="Moyenne générale" variante="success"
                     valeur={moyenne === null || moyenne === undefined
                       ? '—' : `${moyenne.toFixed(1).replace('.', ',')} / 5`} />
        </Col>
        <Col md={4}><CarteStat titre="Évaluations" valeur={liste.length} /></Col>
        <Col md={4}><CarteStat titre="Dernière évaluation" variante="secondary" valeur={formatDate(derniere)} /></Col>
      </Row>

      {liste.length === 0 ? (
        <EtatVide titre="Aucune évaluation" texte="Les évaluations apparaîtront ici après les réceptions." />
      ) : (
        <Table hover responsive>
          <thead>
            <tr>
              <th>Date</th><th>Commande</th><th>Délai</th><th>Qualité</th><th>Prix</th>
              <th>Commentaire</th><th>Évaluateur</th>
            </tr>
          </thead>
          <tbody>
            {liste.map(e => (
              <tr key={e.id}>
                <td>{formatDate(e.dateEvaluation)}</td>
                <td>{e.commandeId ?? '—'}</td>
                <td>{e.noteDelai}/5</td>
                <td>{e.noteQualite}/5</td>
                <td>{e.notePrix}/5</td>
                <td>{e.commentaire || '—'}</td>
                <td>{e.evaluateur || '—'}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  )
}
