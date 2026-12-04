import { useState } from 'react'
import { Button, Card, Col, Form, Row } from 'react-bootstrap'
import { useNavigate, useParams } from 'react-router-dom'
import { Chargement, MessageErreur, PageEnTete, useNotification } from '../../components/ui'
import useDonnees from '../../hooks/useDonnees'
import * as aApi from '../../api/aApi'

function versForm(f) {
  return {
    nom: f?.nom ?? '',
    identifiantFiscal: f?.identifiantFiscal ?? '',
    adresse: f?.adresse ?? '',
    telephone: f?.telephone ?? '',
    email: f?.email ?? '',
    conditionsPaiement: f?.conditionsPaiement ?? '',
  }
}

/** Sert à créer (/a/fournisseurs/nouveau) et à modifier (/a/fournisseurs/:id/modifier) */
export default function FournisseurForm() {
  const { id } = useParams()
  const { donnees, chargement, erreur } =
    useDonnees(() => (id ? aApi.lireFournisseur(id) : Promise.resolve(null)), [id])

  if (id && chargement) return <Chargement />
  if (id && erreur) return <MessageErreur erreur={erreur} />
  return <Formulaire id={id} initial={versForm(donnees)} />
}

function Formulaire({ id, initial }) {
  const navigate = useNavigate()
  const notifier = useNotification()
  const [form, setForm] = useState(initial)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState(null)

  const changer = champ => e => setForm(f => ({ ...f, [champ]: e.target.value }))

  const envoyer = async e => {
    e.preventDefault()
    setEnvoi(true)
    setErreur(null)
    try {
      const corps = {
        nom: form.nom.trim(),
        identifiantFiscal: form.identifiantFiscal.trim(),
        adresse: form.adresse.trim() || null,
        telephone: form.telephone.trim() || null,
        email: form.email.trim() || null,
        conditionsPaiement: form.conditionsPaiement.trim() || null,
      }
      const resultat = id ? await aApi.modifierFournisseur(id, corps) : await aApi.creerFournisseur(corps)
      notifier(id ? 'Fournisseur modifié' : 'Fournisseur créé')
      navigate(`/a/fournisseurs/${resultat.id}`)
    } catch (err) {
      setErreur(err)
      setEnvoi(false)
    }
  }

  return (

    <>
      <PageEnTete titre={id ? 'Modifier le fournisseur' : 'Nouveau fournisseur'}
                  sousTitre="Les champs marqués d'un astérisque sont obligatoires" />
      <Card>
        <Card.Body>
          <MessageErreur erreur={erreur} onClose={() => setErreur(null)} />
          <Form onSubmit={envoyer}>
            <Row className="g-3">
              <Col md={6}>
                <Form.Group controlId="nom">
                  <Form.Label>Nom *</Form.Label>
                  <Form.Control required value={form.nom} onChange={changer('nom')} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="identifiantFiscal">
                  <Form.Label>Identifiant fiscal *</Form.Label>
                  <Form.Control required value={form.identifiantFiscal}
                                onChange={changer('identifiantFiscal')} />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group controlId="adresse">
                  <Form.Label>Adresse</Form.Label>
                  <Form.Control value={form.adresse} onChange={changer('adresse')} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="telephone">
                  <Form.Label>Téléphone</Form.Label>
                  <Form.Control value={form.telephone} onChange={changer('telephone')} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="email">
                  <Form.Label>E-mail</Form.Label>
                  <Form.Control type="email" value={form.email} onChange={changer('email')} />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Group controlId="conditionsPaiement">
                  <Form.Label>Conditions de paiement</Form.Label>
                  <Form.Control placeholder="ex. 30 jours fin de mois" value={form.conditionsPaiement}
                                onChange={changer('conditionsPaiement')} />
                </Form.Group>
              </Col>
            </Row>
            <div className="d-flex gap-2 mt-4">
              <Button type="submit" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</Button>
              <Button variant="outline-secondary" disabled={envoi} onClick={() => navigate(-1)}>Annuler</Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </>
  )
}
