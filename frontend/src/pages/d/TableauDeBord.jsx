import { useEffect, useState } from 'react'
import { Container, Row, Col, Card, Alert } from 'react-bootstrap'
import { dApi, messageErreur } from '../../api/dApi'

export default function TableauDeBord() {
    const [t, setT] = useState(null)
    const [erreur, setErreur] = useState(null)

    useEffect(() => {
        dApi.tableauDeBord().then(r => setT(r.data)).catch(e => setErreur(messageErreur(e)))
    }, [])

    const carte = (titre, valeur, couleur) => (
        <Col md={4}>
            <Card border={couleur} className="text-center mb-3">
                <Card.Body><Card.Title>{titre}</Card.Title><h3>{valeur} DT</h3></Card.Body>
            </Card>
        </Col>
    )

    return (
        <Container className="mt-4">
            <h4>Tableau de bord des factures</h4>
            {erreur && <Alert variant="danger">{erreur}</Alert>}
            {t && <Row>{carte('À payer', t.aPayer, 'warning')}{carte('En litige', t.enLitige, 'danger')}{carte('Payés', t.payes, 'success')}</Row>}
        </Container>
    )
}