import { Navbar, Nav, Container, Button } from 'react-bootstrap'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import menuItems from './menuConfig'
import menuCommun from './menuCommun'

const NOMS_ROLES = {
  MAGASINIER: 'Magasinier', ACHATS: 'Responsable achats', DIRECTEUR: 'Directeur', COMPTABLE: 'Comptable',
}

export default function Menu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const liens = [...menuItems, ...menuCommun].filter(i => i.roles.includes(user.role))

  const deconnecter = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <Navbar expand="lg" variant="dark" className="navbar-erp" sticky="top">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">ERP · Module Fournisseur</Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-principal" />
        <Navbar.Collapse id="menu-principal">
          <Nav className="me-auto">
            {liens.map(l => (
              <Nav.Link as={NavLink} key={l.chemin} to={l.chemin}>{l.titre}</Nav.Link>
            ))}
          </Nav>
          <div className="d-flex align-items-center gap-3">
            <span className="text-light small">
              <span className="fw-semibold">{user.username}</span>
              <span className="opacity-75"> · {NOMS_ROLES[user.role] ?? user.role}</span>
            </span>
            <Button variant="outline-light" size="sm" onClick={deconnecter}>Déconnexion</Button>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}
