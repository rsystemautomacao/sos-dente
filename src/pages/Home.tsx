import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Button from '../components/Button'
import Card from '../components/Card'
import DentalIcon from '../components/DentalIcon'
import HamburgerMenu from '../components/HamburgerMenu'
import EmergencyChecklist from '../components/EmergencyChecklist'
import ConfirmModal from '../components/ConfirmModal'
import useWizardStore, { hasWizardProgress } from '../store/useWizardStore'

interface HomeProps {
  onShowAbout: () => void
}

const Home = ({ onShowAbout }: HomeProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const reset = useWizardStore((state) => state.reset)
  const inProgress = useWizardStore(hasWizardProgress)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isEmergencyChecklistOpen, setIsEmergencyChecklistOpen] = useState(false)
  const [showRestartConfirm, setShowRestartConfirm] = useState(false)

  const handleStartAssessment = () => {
    reset()
    navigate('/wizard')
  }

  const handleContinueAssessment = () => {
    navigate('/wizard')
  }

  const handleConfirmRestart = () => {
    setShowRestartConfirm(false)
    handleStartAssessment()
  }

  useEffect(() => {
    // Garantir que a página carregue no topo
    window.scrollTo(0, 0)
  }, [])



  return (
    <div className="container">
      <div className="home-header">
        <div className="header-left">
          <DentalIcon size={32} className="header-icon" />
          <h1 className="header-title">{t('header.home')}</h1>
        </div>
        <div className="header-right">
          <HamburgerMenu 
            isOpen={isMenuOpen} 
            onToggle={() => setIsMenuOpen(!isMenuOpen)}
            onShowAbout={onShowAbout}
          />
        </div>
      </div>

      <div className="action-buttons">
        <Card className="action-card trauma-card">
          <div className="action-content">
            <img 
              src="/novo trauma.png" 
              alt={t('home.imageAlt')} 
              className="action-image trauma-image"
            />
            <h2 className="action-title">{t('home.traumaTitle')}</h2>
            <p className="action-description">
              {inProgress
                ? t('home.inProgress')
                : t('home.startDescription')}
            </p>
            {inProgress ? (
              <>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleContinueAssessment}
                  className="action-button"
                >
                  {t('home.continue')}
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setShowRestartConfirm(true)}
                  className="action-button restart-button"
                >
                  {t('home.restart')}
                </Button>
              </>
            ) : (
              <Button
                variant="primary"
                size="lg"
                onClick={handleStartAssessment}
                className="action-button"
              >
                {t('home.start')}
              </Button>
            )}
          </div>
        </Card>
      </div>

      <div className="emergency-info">
        <Card className="emergency-card">
          <h3 className="emergency-title">{t('home.emergencyTitle')}</h3>
          <p className="emergency-text">
            {t('home.emergencyText')}
          </p>
          <Button
            variant="error"
            size="md"
            onClick={() => setIsEmergencyChecklistOpen(true)}
            className="emergency-button"
          >
            {t('home.emergencyButton')}
          </Button>
        </Card>
        

      </div>

      <EmergencyChecklist
        isOpen={isEmergencyChecklistOpen}
        onClose={() => setIsEmergencyChecklistOpen(false)}
      />

      <ConfirmModal
        isOpen={showRestartConfirm}
        onClose={() => setShowRestartConfirm(false)}
        onConfirm={handleConfirmRestart}
        title={t('home.restartTitle')}
        message={t('home.restartMessage')}
        confirmText={t('home.restartConfirm')}
        cancelText={t('common.cancel')}
      />
    </div>
  )
}

export default Home
