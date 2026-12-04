import { createContext, useCallback, useContext, useState } from 'react'
import { Toast, ToastContainer } from 'react-bootstrap'

const NotificationContext = createContext(() => {})

/** À placer une fois dans App.jsx (déjà fait) */
export function NotificationProvider({ children }) {
  const [liste, setListe] = useState([])

  const notifier = useCallback((message, variante = 'success') => {
    const id = Date.now() + Math.random()
    setListe(l => [...l, { id, message, variante }])
  }, [])

  const fermer = id => setListe(l => l.filter(t => t.id !== id))

  return (
    <NotificationContext.Provider value={notifier}>
      {children}
      <ToastContainer position="bottom-end" containerPosition="fixed" className="p-3" style={{ zIndex: 2000 }}>
        {liste.map(t => (
          <Toast key={t.id} bg={t.variante} onClose={() => fermer(t.id)} delay={3500} autohide>
            <Toast.Body className={t.variante === 'warning' || t.variante === 'light' ? '' : 'text-white'}>
              {t.message}
            </Toast.Body>
          </Toast>
        ))}
      </ToastContainer>
    </NotificationContext.Provider>
  )
}

/** const notifier = useNotification(); notifier('Commande validée') ; notifier('…', 'danger') */
export function useNotification() {
  return useContext(NotificationContext)
}
