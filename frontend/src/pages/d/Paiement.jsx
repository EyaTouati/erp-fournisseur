import { useEffect, useState } from 'react'
import { Container, Form, Button, Alert } from 'react-bootstrap'
import { useParams, useNavigate } from 'react-router-dom'
import { dApi, messageErreur } from '../../api/dApi'

export default function Paiement() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [facture, setFacture] = useState(null)
    const [montant, setMontant] = useState('')
    const [datePaiement, setDatePaiement] = useState(new Date().toISOString().slice(0, 10))
    const [mode, setMode] = useState('VIREMENT')
    const [reference, setReference] = useState('')
    const [erreur, setErreur] = useState(null)

    useEffect(() => {
        dApi.facture(id).then(r => setFacture(r.data)).catch(e => setErreur(messageErreur(e)))
    }, [id])

    const soumettre = async (e) => {
        e.preventDefault()
        setErreur(null)
        try {
            await dApi.payer(id, { montant: Number(montant), datePaiement, mode, reference })
            navigate('/d/factures')
        } catch (err) { setErreur(messageErreur(err)) }
    }

    return (
        <Container className="mt-4" style={{ maxWidth: 500 }}>
            <h4>Enregistrer un paiement</h4>
            {facture && <p>Facture {facture.numero} — montant {facture.montant} DT — reste à payer <strong>{facture.resteAPayer} DT</strong></p>}
            {erreur && <Alert variant="danger">{erreur}</Alert>}
            <Form onSubmit={soumettre}>
                <Form.Group className="mb-2"><Form.Label>Montant</Form.Label>
                    <Form.Control type="number" step="0.001" value={montant} onChange={e => setMontant(e.target.value)} required /></Form.Group>
                <Form.Group className="mb-2"><Form.Label>Date</Form.Label>
                    <Form.Control type="date" value={datePaiement} onChange={e => setDatePaiement(e.target.value)} required /></Form.Group>
                <Form.Group className="mb-2"><Form.Label>Mode</Form.Label>
                    <Form.Select value={mode} onChange={e => setMode(e.target.value)}>
                        <option>VIREMENT</option><option>CHEQUE</option><option>ESPECES</option>
                    </Form.Select></Form.Group>
                <Form.Group className="mb-3"><Form.Label>Référence</Form.Label>
                    <Form.Control value={reference} onChange={e => setReference(e.target.value)} /></Form.Group>
                <Button type="submit">Payer</Button>
            </Form>
        </Container>
    )
}