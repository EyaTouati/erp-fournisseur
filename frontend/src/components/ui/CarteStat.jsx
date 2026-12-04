import { Card } from 'react-bootstrap'

/** Indicateur chiffré pour les tableaux de bord : <CarteStat titre="À payer" valeur="12 000,000 DT" /> */
export default function CarteStat({ titre, valeur, detail, variante = 'primary' }) {
  return (
    <Card className="carte-stat h-100" style={{ borderLeftColor: `var(--bs-${variante})` }}>
      <Card.Body>
        <div className="text-muted small text-uppercase">{titre}</div>
        <div className={`valeur text-${variante}`}>{valeur}</div>
        {detail && <div className="small text-muted">{detail}</div>}
      </Card.Body>
    </Card>
  )
}
