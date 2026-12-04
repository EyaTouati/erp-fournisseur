import { Button, Card, Col, Row, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { BadgeStatut, CarteStat, Chargement, EtatVide, MessageErreur, PageEnTete } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDate, formatDateHeure } from '../../utils/format'
import * as cApi from '../../api/cApi'

/** Écran du magasinier : livraisons attendues et réceptions déjà faites. */
export default function Receptions() {
  const { donnees, chargement, erreur } = useDonnees(async () => {
    const [commandes, receptions] = await Promise.all([cApi.listerCommandes(), cApi.listerReceptions()])
    const parId = Object.fromEntries(commandes.map(c => [c.id, c]))
    return {
      attendues: commandes.filter(c => c.statut === 'ENVOYEE' || c.statut === 'PARTIELLEMENT_RECUE'),
      receptions: receptions.map(r => ({ ...r, commande: parId[r.commandeId] })),
    }
  }, [])

  if (chargement) return <Chargement />
  if (erreur) return <MessageErreur erreur={erreur} />

  const { attendues, receptions } = donnees
  const nonConformes = receptions.filter(r => r.statut === 'NON_CONFORME').length

  return (
    <>
      <PageEnTete titre="Réception de marchandise" sousTitre="Livraisons attendues et contrôle qualité" />

      <Row className="g-3 mb-3">
        <Col md={4}><CarteStat titre="Livraisons attendues" valeur={attendues.length} variante="primary" /></Col>
        <Col md={4}><CarteStat titre="Réceptions enregistrées" valeur={receptions.length} variante="success" /></Col>
        <Col md={4}><CarteStat titre="Non conformes" valeur={nonConformes} variante="danger" /></Col>
      </Row>

      <Card className="mb-4">
        <Card.Header>Commandes à réceptionner</Card.Header>
        {attendues.length === 0 ? (
          <EtatVide titre="Aucune livraison attendue" texte="Les commandes envoyées aux fournisseurs apparaîtront ici." />
        ) : (
          <Table hover responsive>
            <thead>
              <tr><th>Commande</th><th>Fournisseur</th><th>Reste à recevoir</th><th>Envoyée le</th><th>Statut</th><th /></tr>
            </thead>
            <tbody>
              {attendues.map(c => (
                <tr key={c.id}>
                  <td><Link to={`/c/commandes/${c.id}`} className="fw-semibold">{c.numero}</Link></td>
                  <td>{cApi.nomFournisseur(c)}</td>
                  <td className="small">
                    {c.lignes.filter(l => cApi.resteARecevoir(l) > 0)
                      .map(l => `${l.produitLibelle ?? 'Produit ' + l.produitId} : ${cApi.resteARecevoir(l)}`)
                      .join(', ')}
                  </td>
                  <td>{formatDate(c.dateEnvoi)}</td>
                  <td><BadgeStatut statut={c.statut} /></td>
                  <td className="text-end">
                    <Button as={Link} to={`/c/commandes/${c.id}/reception`} size="sm">Réceptionner</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <Card>
        <Card.Header>Dernières réceptions</Card.Header>
        {receptions.length === 0 ? (
          <EtatVide titre="Aucune réception" />
        ) : (
          <Table hover responsive>
            <thead>
              <tr><th>Numéro</th><th>Commande</th><th>Date</th><th>Quantités</th><th>Statut</th></tr>
            </thead>
            <tbody>
              {receptions.map(r => (
                <tr key={r.id}>
                  <td className="fw-semibold">{r.numero}</td>
                  <td>
                    <Link to={`/c/commandes/${r.commandeId}`}>{r.commande?.numero ?? `n° ${r.commandeId}`}</Link>
                  </td>
                  <td>{formatDateHeure(r.dateReception)}</td>
                  <td className="small">
                    {r.lignes.map(l => `${l.quantiteRecue}${l.conforme ? '' : ' non conforme'}`).join(', ')}
                  </td>
                  <td><BadgeStatut statut={r.statut} /></td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  )
}
