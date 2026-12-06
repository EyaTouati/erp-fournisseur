import { Route } from 'react-router-dom'
import RouteProtegee from '../../components/RouteProtegee'
import CommandesListe from './CommandesListe'
import NouvelleCommande from './NouvelleCommande'
import CommandeDetail from './CommandeDetail'
import Validations from './Validations'
import Receptions from './Receptions'
import ReceptionForm from './ReceptionForm'
import Reclamations from './Reclamations'

const tous = ['ACHATS', 'DIRECTEUR', 'MAGASINIER']

const routesC = [
  <Route key="c1" path="/c/commandes"
         element={<RouteProtegee roles={tous}><CommandesListe /></RouteProtegee>} />,
  <Route key="c2" path="/c/commandes/nouvelle"
         element={<RouteProtegee roles={['ACHATS']}><NouvelleCommande /></RouteProtegee>} />,
  <Route key="c3" path="/c/commandes/:id"
         element={<RouteProtegee roles={tous}><CommandeDetail /></RouteProtegee>} />,
  <Route key="c4" path="/c/commandes/:id/reception"
         element={<RouteProtegee roles={['MAGASINIER']}><ReceptionForm /></RouteProtegee>} />,
  <Route key="c5" path="/c/validations"
         element={<RouteProtegee roles={['DIRECTEUR']}><Validations /></RouteProtegee>} />,
  <Route key="c6" path="/c/receptions"
         element={<RouteProtegee roles={['MAGASINIER']}><Receptions /></RouteProtegee>} />,
  <Route key="c7" path="/c/reclamations"
         element={<RouteProtegee roles={['MAGASINIER', 'ACHATS']}><Reclamations /></RouteProtegee>} />,
]

export default routesC
