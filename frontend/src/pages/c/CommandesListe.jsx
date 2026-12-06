import { useState } from 'react'
import { Button, Card, Nav, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../../components/AuthContext'
import { BadgeStatut, Chargement, EtatVide, MessageErreur, PageEnTete } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDate, formatMontant } from '../../utils/format'
import * as cApi from '../../api/cApi'

const FILTRES = [
  ['TOUTES', 'Toutes'],
  ['BROUILLON', 'Brouillons'],
  ['EN_ATTENTE_VALIDATION', 'À valider'],
  ['VALIDEE', 'Validées'],
  ['ENVOYEE', 'Envoyées'],
  ['PARTIELLEMENT_RECUE', 'Partielles'],
  ['RECUE', 'Reçues'],
  ['CLOTUREE', 'Clôturées'],
]

export default function CommandesListe() {
  const { user } = useAuth()
  const [statut, setStatut] = useState('TOUTES')
  const { donnees, chargement, erreur } = useDonnees(() => cApi.listerCommandes(statut === 'TOUTES' ? '' : statut), [statut])

  return (
    <>
      <PageEnTete titre="Commandes" sousTitre="Bons de commande créés à partir des offres retenues">
        {user.role === 'ACHATS' && (
          <Button as={Link} to="/c/commandes/nouvelle">Nouvelle commande</Button>
        )}
      </PageEnTete>

      <Nav variant="pills" className="mb-3 flex-wrap gap-1" activeKey={statut}
           onSelect={k => setStatut(k ?? 'TOUTES')}>
        {FILTRES.map(([valeur, libelle]) => (
          <Nav.Item key={valeur}>
            <Nav.Link eventKey={valeur} className="py-1 px-3">{libelle}</Nav.Link>
          </Nav.Item>
        ))}
      </Nav>

      <Card>
        {chargement ? <Chargement />
          : erreur ? <Card.Body><MessageErreur erreur={erreur} /></Card.Body>
          : donnees.length === 0 ? (
            <EtatVide titre="Aucune commande" texte="Les bons de commande apparaîtront ici.">
              {user.role === 'ACHATS' &&
                <Button as={Link} to="/c/commandes/nouvelle" size="sm">Créer depuis une offre retenue</Button>}
            </EtatVide>
          ) : (
            <Table hover responsive>
              <thead>
                <tr>
                  <th>Numéro</th><th>Fournisseur</th><th>Produits</th><th>Créée le</th>
                  <th className="text-end">Montant</th><th>Statut</th><th />
                </tr>
              </thead>
              <tbody>
                {donnees.map(c => (
                  <tr key={c.id}>
                    <td><Link to={`/c/commandes/${c.id}`} className="fw-semibold">{c.numero}</Link></td>
                    <td>{cApi.nomFournisseur(c)}</td>
                    <td className="small">
                      {c.lignes.map(l => `${l.produitLibelle ?? 'Produit ' + l.produitId} × ${l.quantite}`).join(', ')}
                    </td>
                    <td>{formatDate(c.dateCreation)}</td>
                    <td className="text-end montant">{formatMontant(c.montantTotal)}</td>
                    <td><BadgeStatut statut={c.statut} /></td>
                    <td className="text-end">
                      <Button as={Link} to={`/c/commandes/${c.id}`} size="sm" variant="outline-primary">
                        Ouvrir
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
      </Card>
    </>
  )
}
