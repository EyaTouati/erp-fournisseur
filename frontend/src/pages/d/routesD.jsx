import { Route } from 'react-router-dom'
import RouteProtegee from '../../components/RouteProtegee'
import FacturesListe from './FacturesListe'
import Concordance from './Concordance'
import Paiement from './Paiement'
import Litiges from './Litiges'
import TableauDeBord from './TableauDeBord'

const R = ['COMPTABLE']
const protege = (page) => <RouteProtegee roles={R}>{page}</RouteProtegee>

const routesD = [
  <Route key="d1" path="/d/factures" element={protege(<FacturesListe />)} />,
  <Route key="d2" path="/d/factures/:id/concordance" element={protege(<Concordance />)} />,
  <Route key="d3" path="/d/factures/:id/payer" element={protege(<Paiement />)} />,
  <Route key="d4" path="/d/litiges" element={protege(<Litiges />)} />,
  <Route key="d5" path="/d/tableau-de-bord" element={protege(<TableauDeBord />)} />,
]

export default routesD