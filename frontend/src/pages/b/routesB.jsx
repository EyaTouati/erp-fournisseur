import { Route } from 'react-router-dom'
import RouteProtegee from '../../components/RouteProtegee'
import DemandesListe from './DemandesListe'
import DemandeForm from './DemandeForm'
import ConsultationForm from './ConsultationForm'
import DemandesPrixListe from './DemandesPrixListe'
import DemandePrixDetail from './DemandePrixDetail'
import ComparateurOffres from './ComparateurOffres'

const MA = ['MAGASINIER', 'ACHATS']

const routesB = [
  <Route key="b1" path="/b/demandes" element={<RouteProtegee roles={MA}><DemandesListe /></RouteProtegee>} />,
  <Route key="b2" path="/b/demandes/nouvelle" element={<RouteProtegee roles={['MAGASINIER']}><DemandeForm /></RouteProtegee>} />,
  <Route key="b3" path="/b/demandes/:id/consultation" element={<RouteProtegee roles={['ACHATS']}><ConsultationForm /></RouteProtegee>} />,
  <Route key="b4" path="/b/demandes-prix" element={<RouteProtegee roles={['ACHATS']}><DemandesPrixListe /></RouteProtegee>} />,
  <Route key="b5" path="/b/demandes-prix/:id" element={<RouteProtegee roles={['ACHATS']}><DemandePrixDetail /></RouteProtegee>} />,
  <Route key="b6" path="/b/demandes-prix/:id/comparateur" element={<RouteProtegee roles={['ACHATS']}><ComparateurOffres /></RouteProtegee>} />,
]

export default routesB
