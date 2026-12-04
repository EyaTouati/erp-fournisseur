import { useState } from 'react'
import { Alert, Button, Card, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../../components/AuthContext'
import {
  CarteStat, Chargement, ConfirmationModal, EtatVide, MessageErreur, PageEnTete, useNotification,
} from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDateHeure, formatMontant } from '../../utils/format'
import * as cApi from '../../api/cApi'

/** Écran du directeur : commandes au-dessus du seuil (RG-C2), jamais les siennes (RG-C3). */
export default function Validations() {
  const { user } = useAuth()
  const notifier = useNotification()
  const [confirmation, setConfirmation] = useState(null)
  const [erreurAction, setErreurAction] = useState(null)
  const { donnees, chargement, erreur, recharger } =
    useDonnees(() => cApi.listerCommandes('EN_ATTENTE_VALIDATION'), [])

  const executer = async (action, message) => {
    setErreurAction(null)
    try {
      await action()
      notifier(message)
      recharger()
    } catch (e) {
      setErreurAction(e)
    } finally {
      setConfirmation(null)
    }
  }

  const total = (donnees ?? []).reduce((t, c) => t + Number(c.montantTotal), 0)

  return (
    <>
      <PageEnTete titre="Commandes à valider"
                  sousTitre="Commandes dont le montant dépasse le seuil de validation" />

      {!chargement && !erreur && (
        <div className="row g-3 mb-3">
          <div className="col-md-4">
            <CarteStat titre="En attente" valeur={donnees.length} variante="warning" />
          </div>
          <div className="col-md-4">
            <CarteStat titre="Montant total en attente" valeur={formatMontant(total)} variante="primary" />
          </div>
        </div>
      )}

      <MessageErreur erreur={erreurAction} onClose={() => setErreurAction(null)} />
      <Alert variant="light" className="small border">
        Règle RG-C3 : vous ne pouvez pas valider une commande que vous avez créée vous-même.
      </Alert>

      <Card>
        {chargement ? <Chargement />
          : erreur ? <Card.Body><MessageErreur erreur={erreur} /></Card.Body>
          : donnees.length === 0 ? (
            <EtatVide titre="Aucune commande en attente" texte="Tout est à jour." />
          ) : (
            <Table hover responsive>
              <thead>
                <tr>
                  <th>Numéro</th><th>Fournisseur</th><th>Produits</th><th>Créée par</th>
                  <th className="text-end">Montant</th><th />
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
                    <td>{c.creePar}<div className="small text-muted">{formatDateHeure(c.dateCreation)}</div></td>
                    <td className="text-end montant fw-bold">{formatMontant(c.montantTotal)}</td>
                    <td className="text-end text-nowrap">
                      <Button size="sm" variant="outline-danger" className="me-2"
                              onClick={() => setConfirmation({
                                titre: `Refuser ${c.numero}`, libelle: 'Refuser', variante: 'danger', motif: true,
                                texte: 'La commande retournera au responsable achats avec votre motif.',
                                action: m => executer(() => cApi.refuserCommande(c.id, m), `${c.numero} refusée`),
                              })}>Refuser</Button>
                      <Button size="sm" variant="success" disabled={c.creePar === user.username}
                              title={c.creePar === user.username ? 'Vous avez créé cette commande' : ''}
                              onClick={() => setConfirmation({
                                titre: `Valider ${c.numero}`, libelle: 'Valider', variante: 'success',
                                texte: `Valider la commande de ${formatMontant(c.montantTotal)} ?`,
                                action: () => executer(() => cApi.validerCommande(c.id), `${c.numero} validée`),
                              })}>Valider</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
      </Card>

      <ConfirmationModal show={!!confirmation} titre={confirmation?.titre} texte={confirmation?.texte}
                         libelleConfirmer={confirmation?.libelle} variante={confirmation?.variante}
                         demanderMotif={!!confirmation?.motif}
                         onConfirmer={m => confirmation.action(m)} onAnnuler={() => setConfirmation(null)} />
    </>
  )
}
