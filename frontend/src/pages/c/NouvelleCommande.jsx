import { useState } from 'react'
import { Alert, Button, Card, Table } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { Chargement, ConfirmationModal, EtatVide, MessageErreur, PageEnTete, useNotification } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDate, formatMontant } from '../../utils/format'
import * as cApi from '../../api/cApi'

/** RG-C1 : un bon de commande se crée uniquement depuis une offre RETENUE, une seule fois. */
export default function NouvelleCommande() {
  const navigate = useNavigate()
  const notifier = useNotification()
  const [choisie, setChoisie] = useState(null)
  const [erreurAction, setErreurAction] = useState(null)

  const { donnees, chargement, erreur } = useDonnees(async () => {
    const [offres, commandes] = await Promise.all([cApi.offresRetenues(), cApi.listerCommandes()])
    const dejaCommandees = new Set(commandes.map(c => c.offreId))
    return offres.filter(o => !dejaCommandees.has(o.id))
  }, [])

  const creer = async () => {
    try {
      const commande = await cApi.creerCommande(choisie.id)
      notifier(`Bon de commande ${commande.numero} créé`)
      navigate(`/c/commandes/${commande.id}`)
    } catch (e) {
      setErreurAction(e)
      setChoisie(null)
    }
  }

  return (
    <>
      <PageEnTete titre="Nouvelle commande" sousTitre="Choisissez une offre retenue lors de la consultation">
        <Button variant="outline-secondary" onClick={() => navigate('/c/commandes')}>Retour</Button>
      </PageEnTete>

      <Alert variant="info" className="small">
        La commande est créée en <b>brouillon</b>. À la soumission, elle est validée automatiquement si son montant
        ne dépasse pas le seuil de validation ; sinon elle part chez le directeur.
      </Alert>
      <MessageErreur erreur={erreurAction} onClose={() => setErreurAction(null)} />

      <Card>
        {chargement ? <Chargement />
          : erreur ? <Card.Body><MessageErreur erreur={erreur} /></Card.Body>
          : donnees.length === 0 ? (
            <EtatVide titre="Aucune offre retenue en attente"
                      texte="Toutes les offres retenues ont déjà leur bon de commande.">
              <Button as={Link} to="/b/demandes-prix" size="sm" variant="outline-primary">
                Voir les demandes de prix
              </Button>
            </EtatVide>
          ) : (
            <Table hover responsive>
              <thead>
                <tr>
                  <th>Demande de prix</th><th>Fournisseur</th><th>Produit</th>
                  <th className="text-end">Quantité</th><th className="text-end">Prix unitaire</th>
                  <th className="text-end">Montant</th><th>Délai</th><th>Valable jusqu'au</th><th />
                </tr>
              </thead>
              <tbody>
                {donnees.map(o => (
                  <tr key={o.id}>
                    <td>{o.demandePrixNumero ?? `DP n° ${o.demandePrixId}`}</td>
                    <td className="fw-semibold">{o.fournisseurNom ?? `Fournisseur n° ${o.fournisseurId}`}</td>
                    <td>{o.produitLibelle ?? '—'}</td>
                    <td className="text-end">{o.quantite}</td>
                    <td className="text-end montant">{formatMontant(o.prixUnitaire)}</td>
                    <td className="text-end montant fw-semibold">
                      {formatMontant(o.montantTotal ?? o.prixUnitaire * o.quantite)}
                    </td>
                    <td>{o.delaiJours} j</td>
                    <td>{formatDate(o.dateValidite)}</td>
                    <td className="text-end">
                      <Button size="sm" onClick={() => setChoisie(o)}>Créer le bon</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
      </Card>

      <ConfirmationModal show={!!choisie} titre="Créer le bon de commande"
                         texte={choisie && `Créer un bon de commande de ${formatMontant(choisie.montantTotal
                           ?? choisie.prixUnitaire * choisie.quantite)} pour ${choisie.fournisseurNom ?? 'ce fournisseur'} ?`}
                         libelleConfirmer="Créer" onConfirmer={creer} onAnnuler={() => setChoisie(null)} />
    </>
  )
}
