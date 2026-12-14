import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../components/AuthContext'
import Icone from '../components/Icones'
import useTheme from '../components/useTheme'

// Comptes de démonstration (données de test du projet, mot de passe 1234)
const COMPTES_DEMO = [
  { username: 'achats', role: 'Responsable achats' },
  { username: 'achats2', role: 'Responsable achats' },
  { username: 'magasinier', role: 'Magasinier' },
  { username: 'directeur', role: 'Directeur' },
  { username: 'comptable', role: 'Comptable' },
]

const ETAPES = ['Fournisseurs', 'Demandes de prix', 'Commandes', 'Factures']

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [voir, setVoir] = useState(false)
  const [erreur, setErreur] = useState(null)
  const [cle, setCle] = useState(0) // relance l'animation de secousse à chaque erreur
  const [enCours, setEnCours] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const { theme, basculer } = useTheme()

  const soumettre = async e => {
    e.preventDefault()
    setErreur(null)
    setEnCours(true)
    try {
      await login(username, password)
      navigate('/')
    } catch (err) {
      setErreur(err.response?.data?.message || 'Identifiant ou mot de passe incorrect')
      setCle(c => c + 1)
      setEnCours(false)
    }
  }

  const remplir = c => {
    setUsername(c.username)
    setPassword('1234')
    setErreur(null)
  }

  return (
    <div className="login">
      <section className="login-visuel">
        <span className="blob blob-1" /><span className="blob blob-2" /><span className="blob blob-3" />
        <div className="login-marque">
          <span className="logo-erp"><Icone nom="fournisseurs" taille={22} /></span>
          <span>ERP Fournisseur<small>Module achats et approvisionnement</small></span>
        </div>
        <div className="login-message">
          <h1>Des achats <em>maîtrisés</em>, de la demande au paiement.</h1>
          <p>Suivez vos fournisseurs, comparez les offres, validez les commandes et contrôlez les factures dans un seul espace.</p>
        </div>
        <div className="login-etapes">
          {ETAPES.map((e, i) => (
            <div className="login-etape" key={e} style={{ '--i': i }}>
              <b>{i + 1}</b><span>{e}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="login-panneau">
        <button type="button" className="login-theme" onClick={basculer} aria-label="Changer de thème"
          title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}>
          <Icone nom={theme === 'dark' ? 'soleil' : 'lune'} taille={18} />
        </button>

        <div className="login-carte">
          <h2>Bon retour 👋</h2>
          <p className="intro">Connectez-vous pour accéder à votre espace.</p>

          {erreur && (
            <div className="login-erreur" key={cle} role="alert">
              <Icone nom="alerte" taille={18} />{erreur}
            </div>
          )}

          <form onSubmit={soumettre}>
            <div className="champ">
              <label htmlFor="username">Identifiant</label>
              <div className="champ-boite">
                <Icone nom="utilisateur" taille={18} />
                <input id="username" value={username} onChange={e => setUsername(e.target.value)}
                  autoComplete="username" placeholder="ex. achats" required autoFocus />
              </div>
            </div>
            <div className="champ">
              <label htmlFor="password">Mot de passe</label>
              <div className="champ-boite">
                <Icone nom="cadenas" taille={18} />
                <input id="password" type={voir ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)} autoComplete="current-password"
                  placeholder="••••••••" required />
                <button type="button" className="oeil" onClick={() => setVoir(v => !v)}
                  aria-label={voir ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
                  <Icone nom={voir ? 'oeil-barre' : 'oeil'} taille={18} />
                </button>
              </div>
            </div>
            <button type="submit" className="bouton-connexion" disabled={enCours}>
              {enCours ? <><span className="anneau" />Connexion…</> : <>Se connecter<Icone nom="fleche" taille={18} /></>}
            </button>
          </form>

          <div className="login-demo">
            <small>Comptes de démonstration</small>
            <div className="demo-grille">
              {COMPTES_DEMO.map((c, i) => (
                <button type="button" key={c.username} style={{ '--i': i }}
                  className={`demo-puce${username === c.username ? ' actif' : ''}`} onClick={() => remplir(c)}>
                  <span className="avatar">{c.username.slice(0, 2)}</span>
                  <span><strong>{c.username}</strong><small>{c.role}</small></span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
