import { useState } from 'react'
import { Card, Nav, Table } from 'react-bootstrap'
import { BadgeStatut, Chargement, EtatVide, MessageErreur, PageEnTete } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import { formatDateHeure } from '../../utils/format'
import * as cApi from '../../api/cApi'

export default function Reclamations() {
  const [statut, setStatut] = useState('OUVERTE')
  const { donnees, chargement, erreur } =
    useDonnees(() => cApi.listerReclamations(statut === 'TOUTES' ? '' : statut), [statut])

  return (
    <>
      <PageEnTete titre="Réclamations" sousTitre="Livraisons non conformes signalées aux fournisseurs" />

      <Nav variant="pills" className="mb-3 gap-1" activeKey={statut} onSelect={k => setStatut(k)}>
        <Nav.Item><Nav.Link eventKey="OUVERTE" className="py-1 px-3">Ouvertes</Nav.Link></Nav.Item>
        <Nav.Item><Nav.Link eventKey="TRAITEE" className="py-1 px-3">Traitées</Nav.Link></Nav.Item>
        <Nav.Item><Nav.Link eventKey="TOUTES" className="py-1 px-3">Toutes</Nav.Link></Nav.Item>
      </Nav>

      <Card>
        {chargement ? <Chargement />
          : erreur ? <Card.Body><MessageErreur erreur={erreur} /></Card.Body>
          : donnees.length === 0 ? (
            <EtatVide titre="Aucune réclamation" texte="Les réclamations sont créées lors d'une réception non conforme." />
          ) : (
            <Table hover responsive>
              <thead>
                <tr><th>Date</th><th>Réception</th><th>Motif</th><th>Statut</th></tr>
              </thead>
              <tbody>
                {donnees.map(r => (
                  <tr key={r.id}>
                    <td className="text-nowrap">{formatDateHeure(r.dateReclamation)}</td>
                    <td className="fw-semibold">{r.receptionNumero}</td>
                    <td>{r.motif}</td>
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
