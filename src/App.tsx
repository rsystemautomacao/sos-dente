import { useState, useEffect, lazy, Suspense } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Header from './components/Header'
import InstallPWA from './components/InstallPWA'
import AutoUpdate from './components/AutoUpdate'
import AboutModal from './components/AboutModal'
import PrivacyConsentModal from './components/PrivacyConsentModal'
import Home from './pages/Home'
import Wizard from './pages/Wizard'
import { useScrollToTop } from './hooks/useScrollToTop'
import analytics from './services/analytics'

// Rotas pesadas carregadas apenas quando acessadas
const FAQ       = lazy(() => import('./pages/FAQ'))
const Ebook     = lazy(() => import('./pages/Ebook'))
const Dashboard = lazy(() => import('./pages/Dashboard'))

function App() {
  useScrollToTop()
  const [showAboutModal, setShowAboutModal] = useState(false)
  const [showPrivacyConsent, setShowPrivacyConsent] = useState(false)
  const location = useLocation()

  // Não mostrar o Header na página inicial
  const showHeader = location.pathname !== '/'

  // Verificar consentimento de privacidade
  useEffect(() => {
    const consent = localStorage.getItem('sos_dente_privacy_consent')
    // Só considera consentido se o valor for explicitamente 'true'
    if (consent !== 'true' && consent !== 'false') {
      setShowPrivacyConsent(true)
    }
  }, [])

  const handlePrivacyAccept = () => {
    localStorage.setItem('sos_dente_privacy_consent', 'true')
    setShowPrivacyConsent(false)
    // O acesso inicial foi registrado antes do aceite (e por isso não foi enviado).
    // Registra de novo agora, para este acesso também aparecer na contagem por país.
    analytics.trackPageView(window.location.pathname)
  }

  const handlePrivacyDecline = () => {
    localStorage.setItem('sos_dente_privacy_consent', 'false')
    setShowPrivacyConsent(false)
  }

  return (
    <div className="app">
      {showHeader && <Header onShowAbout={() => setShowAboutModal(true)} />}
      <main className="main-content">
        <Suspense fallback={<div className="page-loading"><div className="loading-spinner" /></div>}>
          <Routes>
            <Route path="/" element={<Home onShowAbout={() => setShowAboutModal(true)} />} />
            <Route path="/wizard" element={<Wizard />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/ebook" element={<Ebook />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </Suspense>
      </main>
      <InstallPWA />
      <AutoUpdate />
      <AboutModal 
        isOpen={showAboutModal} 
        onClose={() => setShowAboutModal(false)} 
      />
      <PrivacyConsentModal
        isOpen={showPrivacyConsent}
        onAccept={handlePrivacyAccept}
        onDecline={handlePrivacyDecline}
      />
      <Toaster
        position={window.innerWidth < 640 ? 'bottom-center' : 'top-center'}
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </div>
  )
}

export default App
