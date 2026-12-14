import { useCallback, useEffect, useState } from 'react'

const CLE = 'erp-theme'

const themeInitial = () => {
  try {
    const t = localStorage.getItem(CLE)
    if (t === 'dark' || t === 'light') return t
  } catch { /* stockage indisponible */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** const { theme, basculer } = useTheme() : clair / sombre, mémorisé dans le navigateur */
export default function useTheme() {
  const [theme, setTheme] = useState(themeInitial)

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme)
    try { localStorage.setItem(CLE, theme) } catch { /* ignoré */ }
  }, [theme])

  const basculer = useCallback(() => setTheme(t => (t === 'dark' ? 'light' : 'dark')), [])
  return { theme, basculer }
}
