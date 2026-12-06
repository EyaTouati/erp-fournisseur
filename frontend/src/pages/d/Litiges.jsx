import { useEffect, useState } from 'react'
import { Container, Table, Alert, Badge } from 'react-bootstrap'
import { dApi, messageErreur } from '../../api/dApi'

export default function Litiges() {
    const [litiges, setLitiges] = useState([])
    const [erreur, setErreur] = useState(null)

    useEffect(() => {
        dApi.litiges().then(r => setLitiges(r.data)).catch(e => setErreur(messageErreur(e)))
    }, [])

    return (
        <Container className="mt-4">
            <h4>Litiges</h4>
            {erreur && <Alert variant="danger">{erreur}</Alert>}
            <Table striped size="sm">
                <thead><tr><th>Facture</th><th>Motif</th><th>Statut</th><th>Ouvert le</th><th>Résolu le</th></tr></thead>
                <tbody>
                {litiges.map(l => (
                    <tr key={l.id}>
                        <td>#{l.factureId}</td><td>{l.motif}</td>
                        <td><Badge bg={l.statut === 'OUVERT' ? 'danger' : 'success'}>{l.statut}</Badge></td>
                        <td>{l.dateOuverture?.slice(0, 10)}</td><td>{l.dateResolution?.slice(0, 10) ?? '—'}</td>
                    </tr>
                ))}
                </tbody>
            </Table>
        </Container>
    )
}