import { useState, useEffect } from 'react'
import { useTranslation, Trans } from 'react-i18next'
import { IconDownload, IconX, IconShare, IconPlus } from '@tabler/icons-react'
import Button from './Button'

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
  prompt(): Promise<void>
}

const InstallPWA = () => {
  const { t } = useTranslation()
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)
  const [showIOSModal, setShowIOSModal] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)

  useEffect(() => {
    // Detectar se é iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
    setIsIOS(isIOSDevice)

    // Detectar se está em modo standalone (já instalado)
    const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || 
                            (window.navigator as any).standalone === true
    setIsStandalone(isStandaloneMode)

    // Se já está instalado, não mostrar prompt
    if (isStandaloneMode) {
      return
    }

    // Detectar evento de instalação PWA (Android/Chrome)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowInstallPrompt(true)
    }

    // Detectar se já foi instalado
    const handleAppInstalled = () => {
      setShowInstallPrompt(false)
      setShowIOSModal(false)
      setDeferredPrompt(null)
    }

    // Para iOS, mostrar prompt após um delay
    if (isIOSDevice && !isStandaloneMode) {
      const timer = setTimeout(() => {
        setShowInstallPrompt(true)
      }, 3000) // Mostrar após 3 segundos

      return () => clearTimeout(timer)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [isIOS, isStandalone])

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setShowInstallPrompt(false)
        setDeferredPrompt(null)
      }
    }
  }

  const handleIOSInstall = () => {
    setShowIOSModal(true)
  }

  const handleDismiss = () => {
    setShowInstallPrompt(false)
  }

  const handleIOSModalClose = () => {
    setShowIOSModal(false)
    setShowInstallPrompt(false)
  }

  if (!showInstallPrompt && !showIOSModal) {
    return null
  }

  return (
    <>
      {/* Banner de Instalação */}
      {showInstallPrompt && (
        <div className="install-pwa-banner">
          <div className="install-content">
            <div className="install-icon">
              <IconDownload size={24} />
            </div>
            <div className="install-text">
              <h3 className="install-title">{t('install.title')}</h3>
              <p className="install-description">
                {isIOS 
                  ? t('install.descriptionIos')
                  : t('install.description')
                }
              </p>
            </div>
            <div className="install-actions">
              {isIOS ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleIOSInstall}
                  className="install-button"
                >
                  {t('install.howTo')}
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleInstallClick}
                  className="install-button"
                >
                  {t('install.install')}
                </Button>
              )}
              <button
                onClick={handleDismiss}
                className="dismiss-button"
                aria-label={t('install.dismiss')}
              >
                <IconX size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Instruções para iOS */}
      {showIOSModal && (
        <div className="ios-install-modal-overlay" onClick={handleIOSModalClose}>
          <div className="ios-install-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ios-install-modal-header">
              <h3>{t('install.iosTitle')}</h3>
              <button onClick={handleIOSModalClose} className="ios-modal-close">
                <IconX size={24} />
              </button>
            </div>
            
            <div className="ios-install-steps">
              <div className="ios-step">
                <div className="ios-step-icon">
                  <IconShare size={24} />
                </div>
                <div className="ios-step-content">
                  <h4>{t('install.ios1Title')}</h4>
                  <p>{t('install.ios1Text')}</p>
                </div>
              </div>
              
              <div className="ios-step">
                <div className="ios-step-icon">
                  <IconPlus size={24} />
                </div>
                <div className="ios-step-content">
                  <h4>{t('install.ios2Title')}</h4>
                  <p>{t('install.ios2Text')}</p>
                </div>
              </div>
              
              <div className="ios-step">
                <div className="ios-step-icon">
                  <IconDownload size={24} />
                </div>
                <div className="ios-step-content">
                  <h4>{t('install.ios3Title')}</h4>
                  <p>{t('install.ios3Text')}</p>
                </div>
              </div>
            </div>
            
            <div className="ios-install-note">
              <p>
                <Trans i18nKey="install.iosNote" components={{ b: <strong /> }} />
              </p>
            </div>
            
            <div className="ios-install-actions">
              <Button
                variant="primary"
                size="lg"
                onClick={handleIOSModalClose}
                className="ios-install-close-btn"
              >
                {t('install.understood')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default InstallPWA
