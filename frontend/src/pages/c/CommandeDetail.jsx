import { useState } from 'react'
import { Alert, Button, Card, Col, Form, ProgressBar, Row, Table } from 'react-bootstrap'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../components/AuthContext'
import {
  BadgeStatut, Chargement, ConfirmationModal, HistoriqueStatut, MessageErreur, PageEnTete, useNotification,
} from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDateHeure, formatMontant } from '../../utils/format'
import * as cApi from '../../api/cApi'

const APRES_RECEPTION = ['RECUE', 'FACTUREE', 'PAYEE', 'CLOTUREE']

function Info({ libelle, children }) {
  return (
    <Col sm={6} className="mb-3">
      <div className="text-muted small">{libelle}</div>
      <div className="fw-semibold">{children || '—'}</div>
    </Col>
  )
}

export default function CommandeDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const notifier = useNotification()
  const [version, setVersion] = useState(0)
  const [erreurAction, setErreurAction] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const [edition, setEdition] = useState(null)            // { ligneId: quantite } en mode modification

  const { donnees: c, chargement, erreur } = useDonnees(() => cApi.lireCommande(id), [id, version])
  const receptions = useDonnees(() => cApi.listerReceptions(id), [id, version])

  const apresAction = message => {
    notifier(message)
    setVersion(v => v + 1)
  }

  const executer = async (action, message) => {
    setErreurAction(null)
    try {
      await action()
      apresAction(message)
    } catch (e) {
      setErreurAction(e)
    } finally {
      setConfirmation(null)
    }
  }

  if (chargement && !c) return <Chargement />
  if (erreur) return <MessageErreur erreur={erreur} />

  const role = user.role
  const s = c.statut
  const totalCommande = c.lignes.reduce((t, l) => t + l.quantite, 0)
  const totalRecu = c.lignes.reduce((t, l) => t + l.quantiteRecue, 0)

  const enregistrerQuantites = () => executer(async () => {
    await cApi.modifierCommande(id, Object.entries(edition).map(([ligneId, quantite]) =>
      ({ ligneId: Number(ligneId), quantite: Number(quantite) })))
    setEdition(null)
  }, 'Quantités enregistrées')

  return (
    <>
      <PageEnTete titre={`Bon de commande ${c.numero}`}
                  sousTitre={<>{cApi.nomFournisseur(c)} · <BadgeStatut statut={s} /></>}>
        <Button variant="outline-secondary" onClick={() => navigate('/c/commandes')}>Retour</Button>

        {role === 'ACHATS' && s === 'BROUILLON' && !edition && <>
          <Button variant="outline-primary"
                  onClick={() => setEdition(Object.fromEntries(c.lignes.map(l => [l.id, l.quantite])))}>
            Modifier les quantités
          </Button>
          <Button variant="outline-danger" onClick={() => setConfirmation({
            titre: 'Annuler la commande', texte: `La commande ${c.numero} sera définitivement annulée.`,
            libelle: 'Annuler la commande', variante: 'danger',
            action: () => executer(() => cApi.annulerCommande(id), 'Commande annulée'),
          })}>Annuler</Button>
          <Button onClick={() => setConfirmation({
            titre: 'Soumettre la commande',
            texte: `Montant : ${formatMontant(c.montantTotal)}. Sous le seuil, elle sera validée automatiquement ; `
              + 'au-dessus, elle partira chez le directeur.',
            libelle: 'Soumettre',
            action: () => executer(() => cApi.soumettreCommande(id), 'Commande soumise'),
          })}>Soumettre</Button>
        </>}

        {role === 'DIRECTEUR' && s === 'EN_ATTENTE_VALIDATION' && <>
          <Button variant="outline-danger" onClick={() => setConfirmation({
            titre: 'Refuser la commande', texte: 'Elle retournera au responsable achats avec votre motif.',
            libelle: 'Refuser', variante: 'danger', motif: true,
            action: motif => executer(() => cApi.refuserCommande(id, motif), 'Commande refusée'),
          })}>Refuser</Button>
          <Button variant="success" onClick={() => setConfirmation({
            titre: 'Valider la commande', texte: `Valider ${c.numero} pour ${formatMontant(c.montantTotal)} ?`,
            libelle: 'Valider', variante: 'success',
            action: () => executer(() => cApi.validerCommande(id), 'Commande validée'),
          })}>Valider</Button>
        </>}

        {role === 'ACHATS' && s === 'VALIDEE' && (
          <Button onClick={() => setConfirmation({
            titre: 'Envoyer au fournisseur', texte: `Envoyer ${c.numero} à ${cApi.nomFournisseur(c)} ?`,
            libelle: 'Envoyer',
            action: () => executer(() => cApi.envoyerCommande(id), 'Commande envoyée au fournisseur'),
          })}>Envoyer au fournisseur</Button>
        )}

        {role === 'MAGASINIER' && (s === 'ENVOYEE' || s === 'PARTIELLEMENT_RECUE') && (
          <Button as={Link} to={`/c/commandes/${id}/reception`}>Saisir une réception</Button>
        )}

        {role === 'ACHATS' && APRES_RECEPTION.includes(s) && (
          <Button variant="outline-success" as={Link}
                  to={`/a/fournisseurs/${c.fournisseurId}/evaluer?commandeId=${c.id}`}>
            Évaluer le fournisseur
          </Button>
        )}
      </PageEnTete>

      <MessageErreur erreur={erreurAction} onClose={() => setErreurAction(null)} />
      {s === 'BROUILLON' && c.motifRefus && (
        <Alert variant="warning"><b>Refusée par le directeur :</b> {c.motifRefus}</Alert>
      )}
      {s === 'EN_ATTENTE_VALIDATION' && (
        <Alert variant="info" className="small">
          Montant supérieur au seuil : la commande attend la validation du directeur.
        </Alert>
      )}

      <Row className="g-3">
        <Col lg={8}>
          <Card className="mb-3">
            <Card.Header>Informations</Card.Header>
            <Card.Body>
              <Row>
                <Info libelle="Fournisseur">{cApi.nomFournisseur(c)}</Info>
                <Info libelle="Montant total"><span className="montant fs-5">{formatMontant(c.montantTotal)}</span></Info>
                <Info libelle="Créée par">{c.creePar} · {formatDateHeure(c.dateCreation)}</Info>
                <Info libelle="Validée par">
                  {c.validePar ? `${c.validePar === 'SYSTEME' ? 'Validation automatique' : c.validePar} · `
                    + formatDateHeure(c.dateValidation) : null}
                </Info>
                <Info libelle="Envoyée le">{c.dateEnvoi ? formatDateHeure(c.dateEnvoi) : null}</Info>
                <Info libelle="Réception">
                  <ProgressBar now={totalCommande ? (100 * totalRecu) / totalCommande : 0}
                               label={`${totalRecu} / ${totalCommande}`} style={{ height: '1.1rem' }}
                               variant={totalRecu === totalCommande && totalCommande > 0 ? 'success' : 'primary'} />
                </Info>
              </Row>
            </Card.Body>
          </Card>

          <Card className="mb-3">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <span>Lignes de la commande</span>
              {edition && (
                <div className="d-flex gap-2">
                  <Button size="sm" variant="outline-secondary" onClick={() => setEdition(null)}>Annuler</Button>
                  <Button size="sm" onClick={enregistrerQuantites}>Enregistrer</Button>
                </div>
              )}
            </Card.Header>
            <Table responsive>
              <thead>
                <tr>
                  <th>Produit</th><th className="text-end">Quantité</th><th className="text-end">Prix unitaire</th>
                  <th className="text-end">Montant</th><th className="text-end">Reçu (conforme)</th>
                </tr>
              </thead>
              <tbody>
                {c.lignes.map(l => (
                  <tr key={l.id}>
                    <td>{l.produitLibelle ?? `Produit n° ${l.produitId}`}</td>
                    <td className="text-end" style={{ width: 140 }}>
                      {edition ? (
                        <Form.Control type="number" min={1} size="sm" className="text-end" value={edition[l.id]}
                                      onChange={e => setEdition({ ...edition, [l.id]: e.target.value })} />
                      ) : l.quantite}
                    </td>
                    <td className="text-end montant">{formatMontant(l.prixUnitaire)}</td>
                    <td className="text-end montant">{formatMontant(l.prixUnitaire * l.quantite)}</td>
                    <td className="text-end">{l.quantiteRecue} / {l.quantite}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>

          <Card>
            <Card.Header>Réceptions</Card.Header>
            {receptions.chargement ? <Chargement /> : !receptions.donnees?.length ? (
              <Card.Body className="text-muted small">Aucune réception pour le moment.</Card.Body>
            ) : (
              <Table responsive>
                <thead>
                  <tr><th>Numéro</th><th>Date</th><th>Par</th><th>Quantités</th><th>Statut</th><th /></tr>
                </thead>
                <tbody>
                  {receptions.donnees.map(r => (
                    <tr key={r.id}>
                      <td className="fw-semibold">{r.numero}</td>
                      <td>{formatDateHeure(r.dateReception)}</td>
                      <td>{r.receptionnePar}</td>
                      <td className="small">
                        {r.lignes.map(l => `${l.quantiteRecue}${l.conforme ? '' : ' (non conforme)'}`).join(', ')}
                        {r.commentaire && <div className="text-muted fst-italic">« {r.commentaire} »</div>}
                      </td>
                      <td><BadgeStatut statut={r.statut} /></td>
                      <td className="text-end">
                        {role === 'MAGASINIER' && r.statut === 'NON_CONFORME' && (
                          <Button size="sm" variant="outline-danger" onClick={() => setConfirmation({
                            titre: `Réclamation sur ${r.numero}`, texte: 'Décrivez le problème pour le fournisseur.',
                            libelle: 'Envoyer la réclamation', variante: 'danger', motif: true,
                            action: motif => executer(() => cApi.creerReclamation(r.id, motif), 'Réclamation créée'),
                          })}>Réclamation</Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>
        </Col>

        <Col lg={4}>
          <Card>
            <Card.Header>Historique</Card.Header>
            <Card.Body><HistoriqueStatut type="COMMANDE" id={id} version={version} /></Card.Body>
          </Card>
        </Col>
      </Row>

      <ConfirmationModal show={!!confirmation} titre={confirmation?.titre} texte={confirmation?.texte}
                         libelleConfirmer={confirmation?.libelle} variante={confirmation?.variante}
                         demanderMotif={!!confirmation?.motif} libelleMotif="Motif"
                         onConfirmer={motif => confirmation.action(motif)}
                         onAnnuler={() => setConfirmation(null)} />
    </>
  )
}
