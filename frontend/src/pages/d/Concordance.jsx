import { useEffect, useState } from 'react'
import { Container, Table, Button, Alert, Badge, Form, Row, Col } from 'react-bootstrap'
import { useParams, Link } from 'react-router-dom'
import { dApi, messageErreur } from '../../api/dApi'

export default function Concordance() {
    const { id } = useParams()
    const [facture, setFacture] = useState(null)
    const [conc, setConc] = useState(null)
    const [montant, setMontant] = useState('')
    const [lignes, setLignes] = useState([])
    const [erreur, setErreur] = useState(null)

    const charger = async () => {
        setErreur(null)
        try {
            const f = (await dApi.facture(id)).data
            setFacture(f)
            setMontant(f.montant)
            setLignes(f.lignes.map(l => ({ produitId: l.produitId, quantite: l.quantite, prixUnitaire: l.prixUnitaire })))
            setConc((await dApi.concordance(id)).data)
        } catch (err) { setErreur(messageErreur(err)) }
    }
    useEffect(() => { charger() }, [id])

    const verifier = async () => {
        try { await dApi.verifier(id); charger() } catch (err) { setErreur(messageErreur(err)) }
    }
    const corriger = async (e) => {
        e.preventDefault()
        try {
            await dApi.corriger(id, {
                montant: Number(montant),
                lignes: lignes.map(l => ({ produitId: l.produitId, quantite: Number(l.quantite), prixUnitaire: Number(l.prixUnitaire) })),
            })
            charger()
        } catch (err) { setErreur(messageErreur(err)) }
    }
    const changer = (i, champ, v) => setLignes(lignes.map((l, k) => (k === i ? { ...l, [champ]: v } : l)))

    return (
        <Container className="mt-4">
            <h4>Concordance à trois {facture && `— facture ${facture.numero}`} {facture && <Badge bg="secondary">{facture.statut}</Badge>}</h4>
            {erreur && <Alert variant="danger">{erreur}</Alert>}

            {conc && (
                <>
                    <Alert variant={conc.ok ? 'success' : 'warning'}>
                        {conc.ok ? 'La facture concorde avec la commande et la réception.' : conc.ecarts.join(' ; ')}
                    </Alert>
                    <Table bordered size="sm">
                        <thead><tr><th>Produit</th><th>Commandé</th><th>Reçu</th><th>Facturé</th><th>Prix commande</th><th>Prix facturé</th><th>OK</th></tr></thead>
                        <tbody>
                        {conc.lignes.map(l => (
                            <tr key={l.produitId} className={l.ok ? '' : 'table-danger'}>
                                <td>#{l.produitId}</td><td>{l.quantiteCommandee}</td><td>{l.quantiteRecue}</td>
                                <td>{l.quantiteFacturee}</td><td>{l.prixCommande}</td><td>{l.prixFacture}</td>
                                <td>{l.ok ? '✔' : '✘'}</td>
                            </tr>
                        ))}
                        </tbody>
                    </Table>
                </>
            )}

            {facture?.statut === 'RECUE' && <Button onClick={verifier}>Vérifier la facture</Button>}

            {facture?.statut === 'EN_LITIGE' && (
                <Form onSubmit={corriger} className="border rounded p-3 mt-3">
                    <h6>Facture corrigée reçue du fournisseur</h6>
                    <Form.Control className="mb-2" type="number" step="0.001" value={montant} onChange={e => setMontant(e.target.value)} />
                    {lignes.map((l, i) => (
                        <Row key={i} className="mb-2">
                            <Col><Form.Control disabled value={`Produit #${l.produitId}`} /></Col>
                            <Col><Form.Control type="number" value={l.quantite} onChange={e => changer(i, 'quantite', e.target.value)} /></Col>
                            <Col><Form.Control type="number" step="0.001" value={l.prixUnitaire} onChange={e => changer(i, 'prixUnitaire', e.target.value)} /></Col>
                        </Row>
                    ))}
                    <Button type="submit">Enregistrer la correction</Button>
                </Form>
            )}

            <div className="mt-3"><Link to="/d/factures">← Retour aux factures</Link></div>
        </Container>
    )
}