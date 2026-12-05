import { Button, Card, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { BadgeStatut, Chargement, EtatVide, MessageErreur, PageEnTete } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDate } from '../../utils/format'
import * as bApi from '../../api/bApi'

export default function DemandesPrixListe() {
  const { donnees, chargement, erreur } = useDonnees(() => bApi.listerDemandesPrix(), [])

  return (
    <>
      <PageEnTete titre="Demandes de prix" sousTitre="Consultations des fournisseurs" />
      <Card>
        {chargement ? <Chargement /> : erreur ? <MessageErreur erreur={erreur} /> : donnees.length === 0 ? (
          <EtatVide titre="Aucune demande de prix"
                    texte="Lancez une consultation depuis une demande d'achat acceptée." />
        ) : (
          <Table hover responsive className="mb-0 align-middle">
            <thead>
              <tr>
                <th>N°</th><th>Produit</th><th className="text-end">Quantité</th><th>Date limite</th>
                <th className="text-end">Offres</th><th>Statut</th><th></th>
              </tr>
            </thead>
            <tbody>
              {donnees.map(d => (
                <tr key={d.id}>
                  <td>{d.numero}</td>
                  <td>{d.produitLibelle}</td>
                  <td className="text-end">{d.quantite}</td>
                  <td>{formatDate(d.dateLimite)}</td>
                  <td className="text-end">{d.nombreOffres} / {d.fournisseurs.length}</td>
                  <td><BadgeStatut statut={d.statut} /></td>
                  <td className="text-end">
                    <Button size="sm" variant="outline-primary" as={Link} to={`/b/demandes-prix/${d.id}`}>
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
