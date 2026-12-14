import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import menuItems from './menuConfig'
import menuCommun from './menuCommun'
import Icone, { nomIconeDuChemin } from './Icones'
import useTheme from './useTheme'

const NOMS_ROLES = {
  MAGASINIER: 'Magasinier', ACHATS: 'Responsable achats', DIRECTEUR: 'Directeur', COMPTABLE: 'Comptable',
}

/** Menu latéral : liens selon le rôle, carte utilisateur, bouton mode sombre, déconnexion */
export default function Menu({ ouvert, onNavigation }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { theme, basculer } = useTheme()

  const liens = menuItems.filter(i => i.roles.includes(user.role))
  const communs = menuCommun.filter(i => i.roles.includes(user.role))

  const deconnecter = async () => {
    await logout()
    navigate('/login')
  }

  const lien = (l, i) => (
    <NavLink key={l.chemin} to={l.chemin} onClick={onNavigation}
      className="side-lien" style={{ '--i': i }}>
      <Icone nom={nomIconeDuChemin(l.chemin)} />
      <span>{l.titre}</span>
    </NavLink>
  )

  return (
    <aside className={`sidebar${ouvert ? ' ouvert' : ''}`}>
      <Link to="/" className="side-marque" onClick={onNavigation}>
        <span className="logo-erp"><Icone nom="fournisseurs" taille={22} /></span>
        <span><strong>ERP Fournisseur</strong><small>Achats · Stock · Factures</small></span>
      </Link>

      <nav className="side-nav" aria-label="Navigation principale">
        <NavLink to="/" end onClick={onNavigation} className="side-lien" style={{ '--i': 0 }}>
          <Icone nom="accueil" /><span>Accueil</span>
        </NavLink>
        <div className="side-section">Mes activités</div>
        {liens.map((l, i) => lien(l, i + 1))}
        {communs.length > 0 && <div className="side-section">Échanges</div>}
        {communs.map((l, i) => lien(l, liens.length + i + 1))}
      </nav>

      <div className="side-pied">
        <div className="side-utilisateur">
          <span className="avatar">{user.username.slice(0, 2)}</span>
          <span>
            <strong>{user.username}</strong>
            <small>{NOMS_ROLES[user.role] ?? user.role}</small>
          </span>
        </div>
        <div className="side-actions">
          <button type="button" className="side-bouton icone" onClick={basculer}
            title={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
            aria-label="Changer de thème">
            <Icone nom={theme === 'dark' ? 'soleil' : 'lune'} taille={18} />
          </button>
          <button type="button" className="side-bouton" onClick={deconnecter}>
            <Icone nom="sortie" taille={18} />Déconnexion
          </button>
        </div>
      </div>
    </aside>
  )
}
