import { useEffect, useState } from 'react'
import { Row, Col, Alert } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { dApi, messageErreur } from '../../api/dApi'
import { PageEnTete, CarteStat, Donut, Barres, BadgeStatut, Chargement, EtatVide } from '../../components/ui'
import { LIBELLES } from '../../components/ui/BadgeStatut'
import { formatMontant, formatDate } from '../../utils/format'

export default function TableauDeBord() {
  const [t, setT] = useState(null)
  const [factures, setFactures] = useState([])
  const [erreur, setErreur] = useState(null)

  useEffect(() => {
    dApi.tableauDeBord().then(r => setT(r.data)).catch(e => setErreur(messageErreur(e)))
    dApi.factures().then(r => setFactures(r.data)).catch(() => {})
  }, [])

  if (erreur) return <Alert variant="danger">{erreur}</Alert>
  if (!t) return <Chargement texte="Calcul du tableau de bord…" />

  const aPayer = Number(t.aPayer), enLitige = Number(t.enLitige), payes = Number(t.payes)
  const total = aPayer + enLitige + payes
  const donnees = [
    { nom: 'À payer', valeur: aPayer, couleur: '#d97706' },
    { nom: 'En litige', valeur: enLitige, couleur: '#dc2626' },
    { nom: 'Payés', valeur: payes, couleur: '#10b981' },
  ]
  const parStatut = {}
  factures.forEach(f => { parStatut[f.statut] = (parStatut[f.statut] ?? 0) + 1 })
  const barres = Object.entries(parStatut).map(([statut, valeur]) => ({ nom: LIBELLES[statut] ?? statut, valeur }))
  const recentes = [...factures].sort((a, b) => String(b.dateEnregistrement ?? '').localeCompare(String(a.dateEnregistrement ?? ''))).slice(0, 5)

  return (
    <>
      <PageEnTete titre="Tableau de bord des factures" sousTitre="Situation financière des factures fournisseurs">
        <Link to="/d/factures" className="btn btn-primary">Voir les factures</Link>
      </PageEnTete>

      <Row xs={1} md={3} className="g-3 mb-3">
        <Col><CarteStat titre="À payer" nombre={aPayer} format={formatMontant} icone="horloge" variante="warning" detail="Factures validées" delai={0} /></Col>
        <Col><CarteStat titre="En litige" nombre={enLitige} format={formatMontant} icone="litiges" variante="danger" detail="Écarts à résoudre" delai={80} /></Col>
        <Col><CarteStat titre="Payés" nombre={payes} format={formatMontant} icone="argent" variante="success" detail="Réglés aux fournisseurs" delai={160} /></Col>
      </Row>

      <Row className="g-3 mb-3">
        <Col lg={7}>
          <div className="card h-100"><div className="card-body">
            <div className="graphique-titre"><h2>Répartition des montants</h2><small>{formatMontant(total)}</small></div>
            <Donut donnees={donnees} libelleCentre="DT au total" format={v => Math.round(v).toLocaleString('fr-FR')} />
          </div></div>
        </Col>
        <Col lg={5}>
          <div className="card h-100"><div className="card-body">
            <div className="graphique-titre"><h2>Factures par statut</h2><small>{factures.length} factures</small></div>
            <Barres donnees={barres} />
          </div></div>
        </Col>
      </Row>

      <div className="card">
        <div className="card-header">Dernières factures</div>
        {recentes.length === 0 ? <EtatVide titre="Aucune facture" texte="Les factures saisies apparaîtront ici." /> : (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead><tr><th>N°</th><th>Date</th><th className="text-end">Montant</th><th>Statut</th></tr></thead>
              <tbody>
                {recentes.map(f => (
                  <tr key={f.id}>
                    <td><Link to={`/d/factures/${f.id}/concordance`} className="fw-semibold text-decoration-none">{f.numero}</Link></td>
                    <td>{formatDate(f.dateFacture)}</td>
                    <td className="text-end montant">{formatMontant(f.montant)}</td>
                    <td><BadgeStatut statut={f.statut} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
