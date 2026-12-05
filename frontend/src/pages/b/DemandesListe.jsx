import { useState } from 'react'
import { Button, Card, Form, Table } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../components/AuthContext'
import {
  BadgeStatut, Chargement, ConfirmationModal, EtatVide, MessageErreur, PageEnTete, useNotification,
} from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDate } from '../../utils/format'
import * as bApi from '../../api/bApi'

const STATUTS = ['BROUILLON', 'SOUMISE', 'ACCEPTEE', 'REFUSEE']
const libelleProduit = p => p.libelle ?? p.designation ?? p.nom ?? `Produit ${p.id}`

export default function DemandesListe() {
  const { user } = useAuth()
  const notifier = useNotification()
  const navigate = useNavigate()
  const [filtre, setFiltre] = useState('')
  const [erreurAction, setErreurAction] = useState(null)
  const [refus, setRefus] = useState(null)

  const { donnees, chargement, erreur, recharger } = useDonnees(() => bApi.listerDemandes(), [])
  const alertes = useDonnees(
    () => (user.role === 'MAGASINIER' ? bApi.produitsEnAlerte().catch(() => []) : Promise.resolve([])),
    [user.role],
  )

  const executer = async (action, message) => {
    setErreurAction(null)
    try {
      await action()
      notifier(message)
      recharger()
    } catch (e) {
      setErreurAction(e)
    }
  }

  const confirmerRefus = async motif => {
    await executer(() => bApi.refuserDemande(refus.id, motif), 'Demande refusée')
    setRefus(null)
  }

  const liste = (donnees ?? []).filter(d => !filtre || d.statut === filtre)
  const estMagasinier = user.role === 'MAGASINIER'
  const estAchats = user.role === 'ACHATS'

  return (
    <>
      <PageEnTete titre="Demandes d'achat" sousTitre="Besoins exprimés par le magasin">
        {estMagasinier && (
          <Button as={Link} to="/b/demandes/nouvelle">Nouvelle demande</Button>
        )}
      </PageEnTete>

      <MessageErreur erreur={erreurAction} onClose={() => setErreurAction(null)} />

      {estMagasinier && alertes.donnees?.length > 0 && (
        <Card className="mb-4 border-warning">
          <Card.Header className="bg-warning-subtle fw-semibold">Stock bas</Card.Header>
          <Table hover responsive className="mb-0 align-middle">
            <tbody>
              {alertes.donnees.map(p => (
                <tr key={p.id}>
                  <td>{libelleProduit(p)}</td>
                  <td className="text-end">
                    <Button size="sm" variant="outline-primary"
                            onClick={() => navigate(`/b/demandes/nouvelle?produitId=${p.id}`)}>
                      Demander un réapprovisionnement
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      <Card>
        <Card.Header className="d-flex align-items-center gap-2">
          <Form.Label htmlFor="filtre-statut" className="mb-0">Statut</Form.Label>
          <Form.Select id="filtre-statut" size="sm" style={{ maxWidth: 220 }}
                       value={filtre} onChange={e => setFiltre(e.target.value)}>
            <option value="">Tous</option>
            {STATUTS.map(s => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
          </Form.Select>
        </Card.Header>

        {chargement ? <Chargement /> : erreur ? <MessageErreur erreur={erreur} /> : liste.length === 0 ? (
          <EtatVide titre="Aucune demande d'achat" texte="Aucune demande ne correspond au filtre." />
        ) : (
          <Table hover responsive className="mb-0 align-middle">
            <thead>
              <tr>
                <th>N°</th><th>Produit</th><th className="text-end">Quantité</th>
                <th>Date souhaitée</th><th>Statut</th><th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {liste.map(d => (
                <tr key={d.id}>
                  <td>{d.numero}</td>
                  <td>{d.produitLibelle}</td>
                  <td className="text-end">{d.quantite}</td>
                  <td>{formatDate(d.dateSouhaitee)}</td>
                  <td>
                    <BadgeStatut statut={d.statut} />
                    {d.statut === 'REFUSEE' && d.motifRefus && (
                      <div className="small text-danger mt-1">Motif : {d.motifRefus}</div>
                    )}
                  </td>
                  <td className="text-end">
                    <div className="d-flex justify-content-end gap-2">
                      {estMagasinier && d.statut === 'BROUILLON' && (
                        <Button size="sm" onClick={() =>
                          executer(() => bApi.soumettreDemande(d.id), 'Demande soumise')}>
                          Soumettre
                        </Button>
                      )}
                      {estAchats && d.statut === 'SOUMISE' && (
                        <>
                          <Button size="sm" variant="success" onClick={() =>
                            executer(() => bApi.accepterDemande(d.id), 'Demande acceptée')}>
                            Accepter
                          </Button>
                          <Button size="sm" variant="outline-danger" onClick={() => setRefus(d)}>
                            Refuser
                          </Button>
                        </>
                      )}
                      {estAchats && d.statut === 'ACCEPTEE' && (
                        <Button size="sm" as={Link} to={`/b/demandes/${d.id}/consultation`}>
                          Lancer la consultation
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <ConfirmationModal
        show={!!refus} titre="Refuser la demande d'achat"
        texte={refus ? `Demande ${refus.numero} — ${refus.produitLibelle}` : ''}
        libelleConfirmer="Refuser" variante="danger" demanderMotif libelleMotif="Motif du refus"
        onConfirmer={confirmerRefus} onAnnuler={() => setRefus(null)} />
    </>
  )
}
