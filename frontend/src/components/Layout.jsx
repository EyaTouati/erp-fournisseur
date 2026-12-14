import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Menu from './Menu'
import Icone from './Icones'

/** Menu latéral + barre mobile + contenu (animation à chaque changement de page) */
export default function Layout({ children }) {
  const [ouvert, setOuvert] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="app-shell">
      <Menu ouvert={ouvert} onNavigation={() => setOuvert(false)} />
      {ouvert && <div className="voile" onClick={() => setOuvert(false)} />}
      <div className="zone">
        <header className="topbar-mobile">
          <button type="button" className="bouton-menu" onClick={() => setOuvert(true)} aria-label="Ouvrir le menu">
            <Icone nom="menu" />
          </button>
          <strong>ERP Fournisseur</strong>
        </header>
        <main className="contenu page-anim" key={pathname}>{children}</main>
      </div>
    </div>
  )
}
