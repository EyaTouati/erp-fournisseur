import { useState } from 'react'
import { Button, Card, Table } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import {
  BadgeStatut, Chargement, ConfirmationModal, EtatVide, MessageErreur, PageEnTete, useNotification,
} from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDate, formatMontant } from '../../utils/format'
import * as bApi from '../../api/bApi'

export default function ComparateurOffres() {
  const { id } = useParams()
  const notifier = useNotification()
  const [erreurAction, setErreurAction] = useState(null)
  const [aRetenir, setARetenir] = useState(null)
  const [aRejeter, setARejeter] = useState(null)

  const { donnees, chargement, erreur, recharger } = useDonnees(async () => {
    const [dp, offres] = await Promise.all([bApi.lireDemandePrix(id), bApi.listerOffres(id)])
    return { dp, offres }
  }, [id])

  const confirmerRetenir = async justification => {
    setErreurAction(null)
    try {
      await bApi.retenirOffre(aRetenir.id, justification)
      notifier('Offre retenue : la consultation est clôturée')
      setARetenir(null)
      recharger()
    } catch (e) {
      setErreurAction(e)
      setARetenir(null)
    }
  }

  const confirmerRejeter = async () => {
    setErreurAction(null)
    try {
      await bApi.rejeterOffre(aRejeter.id)
      notifier('Offre rejetée')
      setARejeter(null)
      recharger()
    } catch (e) {
      setErreurAction(e)
      setARejeter(null)
    }
  }

  if (chargement && !donnees) return <Chargement />
  if (erreur) return <MessageErreur erreur={erreur} />
  const { dp, offres } = donnees
  const ouverte = dp.statut === 'ENVOYEE' || dp.statut === 'OFFRES_RECUES'
  const pasLaMoinsChere = aRetenir && !aRetenir.moinsChere

  return (
    <>
      <PageEnTete titre={`Comparateur — ${dp.numero}`}
                  sousTitre={`${dp.produitLibelle} × ${dp.quantite}`}>
        <Button as={Link} to={`/b/demandes-prix/${dp.id}`} variant="outline-secondary">Retour</Button>
      </PageEnTete>

      <MessageErreur erreur={erreurAction} onClose={() => setErreurAction(null)} />

      <Card>
        {offres.length === 0 ? (
          <EtatVide titre="Aucune offre à comparer" texte="Saisissez des offres depuis la demande de prix." />
        ) : (
          <Table hover responsive className="mb-0 align-middle">
            <thead>
              <tr>
                <th>Fournisseur</th><th className="text-end">Prix unitaire</th>
                <th className="text-end">Montant total</th><th className="text-end">Délai</th>
                <th>Conditions</th><th>Valable jusqu'au</th><th>Statut</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {offres.map(o => (
                <tr key={o.id}
                    className={o.moinsChere && !o.expiree ? 'table-success' : o.expiree ? 'text-muted' : ''}
                    style={o.expiree ? { opacity: 0.6 } : undefined}>
                  <td>
                    {o.fournisseurNom}
                    {o.moinsChere && <span className="badge text-bg-success ms-2">Moins chère</span>}
                    {o.expiree && <span className="badge text-bg-secondary ms-2">Expirée</span>}
                    {o.justification && (
                      <div className="small fst-italic">Justification : {o.justification}</div>
                    )}
                  </td>
                  <td className="text-end montant">{formatMontant(o.prixUnitaire)}</td>
                  <td className="text-end montant">{formatMontant(o.montantTotal)}</td>
                  <td className="text-end">{o.delaiJours} j</td>
                  <td>{o.conditions || '—'}</td>
                  <td>{formatDate(o.dateValidite)}</td>
                  <td><BadgeStatut statut={o.statut} /></td>
                  <td className="text-end">
                    {ouverte && o.statut === 'RECUE' && (
                      <div className="d-flex justify-content-end gap-2">
                        <Button size="sm" variant="success" disabled={o.expiree}
                                onClick={() => setARetenir(o)}>Retenir</Button>
                        <Button size="sm" variant="outline-danger"
                                onClick={() => setARejeter(o)}>Rejeter</Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <ConfirmationModal
        show={!!aRetenir} titre="Retenir cette offre"
        texte={aRetenir ? `${aRetenir.fournisseurNom} — ${formatMontant(aRetenir.montantTotal)}. Les autres offres seront rejetées.` : ''}
        libelleConfirmer="Retenir" variante="success"
        demanderMotif={!!pasLaMoinsChere} libelleMotif="Justification (offre non la moins chère)"
        onConfirmer={confirmerRetenir} onAnnuler={() => setARetenir(null)} />

      <ConfirmationModal
        show={!!aRejeter} titre="Rejeter cette offre"
        texte={aRejeter ? `Rejeter l'offre de ${aRejeter.fournisseurNom} ?` : ''}
        libelleConfirmer="Rejeter" variante="danger"
        onConfirmer={confirmerRejeter} onAnnuler={() => setARejeter(null)} />
    </>
  )
}
