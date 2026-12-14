import { useEffect, useState } from 'react'
import { Container, Table, Form, Button, Alert, Badge, Row, Col } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { dApi, messageErreur } from '../../api/dApi'

const COULEURS = { RECUE: 'secondary', VERIFIEE: 'info', VALIDEE: 'primary', EN_LITIGE: 'danger', PAYEE: 'success' }

export default function FacturesListe() {
    const [factures, setFactures] = useState([])
    const [commandes, setCommandes] = useState([])
    const [commandeId, setCommandeId] = useState('')
    const [numero, setNumero] = useState('')
    const [dateFacture, setDateFacture] = useState(new Date().toISOString().slice(0, 10))
    const [montant, setMontant] = useState('')
    const [lignes, setLignes] = useState([])
    const [erreur, setErreur] = useState(null)

    const charger = () => {
        dApi.factures().then(r => setFactures(r.data)).catch(e => setErreur(messageErreur(e)))
        dApi.commandesAFacturer().then(r => setCommandes(r.data)).catch(e => setErreur(messageErreur(e)))
    }
    useEffect(charger, [])

    const choisir = (id) => {
        setCommandeId(id)
        const c = commandes.find(x => String(x.id) === id)
        setLignes(c ? c.lignes.map(l => ({ produitId: l.produitId, quantite: l.quantiteRecue, prixUnitaire: l.prixUnitaire })) : [])
        setMontant(c ? c.montantTotal : '')
    }

    const changerLigne = (i, champ, valeur) =>
        setLignes(lignes.map((l, k) => (k === i ? { ...l, [champ]: valeur } : l)))

    const soumettre = async (e) => {
        e.preventDefault()
        setErreur(null)
        try {
            await dApi.creerFacture({
                commandeId: Number(commandeId), numero, dateFacture,
                montant: Number(montant),
                lignes: lignes.map(l => ({ produitId: l.produitId, quantite: Number(l.quantite), prixUnitaire: Number(l.prixUnitaire) })),
            })
            setNumero(''); setCommandeId(''); setLignes([]); setMontant('')
            charger()
        } catch (err) { setErreur(messageErreur(err)) }
    }

    const action = async (fn, id) => {
        setErreur(null)
        try { await fn(id); charger() } catch (err) { setErreur(messageErreur(err)) }
    }

    return (
        <Container className="mt-4">
            <h4>Factures</h4>
            {erreur && <Alert variant="danger">{erreur}</Alert>}

            <Form onSubmit={soumettre} className="border rounded p-3 mb-4">
                <h6>Saisir une facture</h6>
                <Row className="mb-2">
                    <Col md={4}>
                        <Form.Select value={commandeId} onChange={e => choisir(e.target.value)} required>
                            <option value="">Commande reçue à facturer...</option>
                            {commandes.map(c => <option key={c.id} value={c.id}>Commande #{c.id} — {c.montantTotal} DT</option>)}
                        </Form.Select>
                    </Col>
                    <Col md={3}><Form.Control placeholder="N° de facture" value={numero} onChange={e => setNumero(e.target.value)} required /></Col>
                    <Col md={3}><Form.Control type="date" value={dateFacture} onChange={e => setDateFacture(e.target.value)} required /></Col>
                    <Col md={2}><Form.Control type="number" step="0.001" placeholder="Montant" value={montant} onChange={e => setMontant(e.target.value)} required /></Col>
                </Row>
                {lignes.map((l, i) => (
                    <Row key={i} className="mb-2">
                        <Col md={4}><Form.Control disabled value={`Produit #${l.produitId}`} /></Col>
                        <Col md={3}><Form.Control type="number" value={l.quantite} onChange={e => changerLigne(i, 'quantite', e.target.value)} /></Col>
                        <Col md={3}><Form.Control type="number" step="0.001" value={l.prixUnitaire} onChange={e => changerLigne(i, 'prixUnitaire', e.target.value)} /></Col>
                    </Row>
                ))}
                <Button type="submit" disabled={!commandeId}>Enregistrer la facture</Button>
            </Form>

            <Table striped hover size="sm">
                <thead><tr><th>N°</th><th>Commande</th><th>Montant</th><th>Reste à payer</th><th>Statut</th><th>Actions</th></tr></thead>
                <tbody>
                {factures.map(f => (
                    <tr key={f.id}>
                        <td>{f.numero}</td>
                        <td>#{f.commandeId}</td>
                        <td>{f.montant} DT</td>
                        <td>{f.resteAPayer} DT</td>
                        <td><Badge bg={COULEURS[f.statut]}>{f.statut}</Badge></td>
                        <td className="d-flex gap-1">
                            {f.statut === 'RECUE' && <Button size="sm" onClick={() => action(dApi.verifier, f.id)}>Vérifier</Button>}
                            {(f.statut === 'RECUE' || f.statut === 'EN_LITIGE' || f.statut === 'VERIFIEE') &&
                                <Button size="sm" variant="outline-secondary" as={Link} to={`/d/factures/${f.id}/concordance`}>Concordance</Button>}
                            {f.statut === 'VERIFIEE' && <Button size="sm" variant="success" onClick={() => action(dApi.valider, f.id)}>Valider</Button>}
                            {f.statut === 'VALIDEE' && <Button size="sm" variant="warning" as={Link} to={`/d/factures/${f.id}/payer`}>Payer</Button>}
                        </td>
                    </tr>
                ))}
                </tbody>
            </Table>
        </Container>
    )
}