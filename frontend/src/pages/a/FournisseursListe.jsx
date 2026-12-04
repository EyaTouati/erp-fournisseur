import { useState } from 'react'
import { Button, Card, Col, Form, Row, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../../components/AuthContext'
import { BadgeStatut, Chargement, EtatVide, MessageErreur, PageEnTete } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import * as aApi from '../../api/aApi'

export default function FournisseursListe() {
  const { user } = useAuth()
  const [recherche, setRecherche] = useState('')
  const [statut, setStatut] = useState('')

  const { donnees, chargement, erreur } =
    useDonnees(() => aApi.listerFournisseurs(statut, recherche), [statut, recherche])

  return (
    <>
      <PageEnTete titre="Fournisseurs" sousTitre="Liste des fournisseurs, catalogues et évaluations">
        {user.role === 'ACHATS' &&
          <Button as={Link} to="/a/fournisseurs/nouveau">Nouveau fournisseur</Button>}
      </PageEnTete>

      <Card className="mb-3">
        <Card.Body>
          <Row className="g-3">
            <Col md={8}>
              <Form.Label>Recherche</Form.Label>
              <Form.Control type="search" placeholder="Nom ou code (ex. Kingston, FRN-0001)"
                            value={recherche} onChange={e => setRecherche(e.target.value)} />
            </Col>
            <Col md={4}>
              <Form.Label>Statut</Form.Label>
              <Form.Select value={statut} onChange={e => setStatut(e.target.value)}>
                <option value="">Tous</option>
                <option value="ACTIF">Actif</option>
                <option value="INACTIF">Inactif</option>
              </Form.Select>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card>
        {chargement ? <Chargement />
          : erreur ? <Card.Body><MessageErreur erreur={erreur} /></Card.Body>
          : !donnees || donnees.length === 0 ? (
            <EtatVide titre="Aucun fournisseur" texte="Aucun fournisseur ne correspond à votre recherche.">
              {user.role === 'ACHATS' &&
                <Button as={Link} to="/a/fournisseurs/nouveau" size="sm">Créer un fournisseur</Button>}
            </EtatVide>
          ) : (
            <Table hover responsive>
              <thead>
                <tr>
                  <th>Code</th><th>Nom</th><th>Identifiant fiscal</th><th>Téléphone</th>
                  <th>E-mail</th><th>Conditions de paiement</th><th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {donnees.map(f => (
                  <tr key={f.id}>
                    <td>{f.code}</td>
                    <td><Link to={`/a/fournisseurs/${f.id}`} className="fw-semibold">{f.nom}</Link></td>
                    <td>{f.identifiantFiscal || '—'}</td>
                    <td>{f.telephone || '—'}</td>
                    <td>{f.email || '—'}</td>
                    <td>{f.conditionsPaiement || '—'}</td>
                    <td><BadgeStatut statut={f.statut} /></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
      </Card>
    </>
  )
}
