import { IconPhone, IconHome, IconArrowLeft } from '@tabler/icons-react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import useWizardStore from '../store/useWizardStore'
import ConfirmModal from './ConfirmModal'
import { useState } from 'react'

interface FixedBottomButtonsProps {
  showBackButton?: boolean
}

const FixedBottomButtons = ({ showBackButton = true }: FixedBottomButtonsProps) => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { currentStep, prevStep } = useWizardStore()
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  const handleSOSClick = () => {
    window.open('tel:192', '_self')
  }

  const handleHomeClick = () => {
    setShowConfirmModal(true)
  }

  const handleBackClick = () => {
    prevStep()
  }

  const handleConfirmHome = () => {
    setShowConfirmModal(false)
    navigate('/')
  }

  return (
    <>
      <div className="fixed-bottom-buttons">
        {showBackButton && currentStep > 0 && (
          <button
            className="btn-fixed btn-back"
            onClick={handleBackClick}
            aria-label={t('fixed.backAria')}
            title={t('fixed.backTitle')}
          >
            <IconArrowLeft size={20} />
          </button>
        )}

        <button
          className="btn-fixed btn-home"
          onClick={handleHomeClick}
          aria-label={t('fixed.homeAria')}
          title={t('fixed.homeTitle')}
        >
          <IconHome size={20} />
        </button>

        <button
          className="btn-fixed btn-sos-fixed"
          onClick={handleSOSClick}
          aria-label={t('fixed.sosAria')}
          title={t('fixed.sosTitle')}
        >
          <IconPhone size={20} />
        </button>
      </div>

      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmHome}
        title={t('fixed.confirmTitle')}
        message={t('fixed.confirmMessage')}
        confirmText={t('fixed.confirmYes')}
        cancelText={t('common.cancel')}
      />
    </>
  )
}

export default FixedBottomButtons
