import { Route } from 'react-router-dom'
import RouteProtegee from '../../components/RouteProtegee'
import FournisseursListe from './FournisseursListe'
import FournisseurForm from './FournisseurForm'
import FournisseurDetail from './FournisseurDetail'
import EvaluationForm from './EvaluationForm'

const lecture = ['ACHATS', 'DIRECTEUR']
const ecriture = ['ACHATS']

const routesA = [
  <Route key="a1" path="/a/fournisseurs"
         element={<RouteProtegee roles={lecture}><FournisseursListe /></RouteProtegee>} />,
  <Route key="a2" path="/a/fournisseurs/nouveau"
         element={<RouteProtegee roles={ecriture}><FournisseurForm /></RouteProtegee>} />,
  <Route key="a3" path="/a/fournisseurs/:id"
         element={<RouteProtegee roles={lecture}><FournisseurDetail /></RouteProtegee>} />,
  <Route key="a4" path="/a/fournisseurs/:id/modifier"
         element={<RouteProtegee roles={ecriture}><FournisseurForm /></RouteProtegee>} />,
  <Route key="a5" path="/a/fournisseurs/:id/evaluer"
         element={<RouteProtegee roles={ecriture}><EvaluationForm /></RouteProtegee>} />,
]

export default routesA
