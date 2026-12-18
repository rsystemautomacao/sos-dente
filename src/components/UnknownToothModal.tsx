import { useTranslation } from 'react-i18next'
import { IconX, IconAlertTriangle, IconShield } from '@tabler/icons-react'
import Button from './Button'
import ExpandableModalContent from './ExpandableModalContent'

interface UnknownToothModalProps {
  isOpen: boolean
  onClose: () => void
  onContinue: () => void
}

const UnknownToothModal = ({ isOpen, onClose, onContinue }: UnknownToothModalProps) => {
  const { t } = useTranslation()

  if (!isOpen) return null

  return (
    <div className="unknown-tooth-modal-overlay" onClick={onClose}>
      <div className="unknown-tooth-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="unknown-tooth-modal-close" onClick={onClose}>
          <IconX size={24} />
        </button>

        <div className="unknown-tooth-modal-header">
          <div className="unknown-tooth-modal-icon">
            <IconShield size={32} />
          </div>
          <h2 className="unknown-tooth-modal-title">{t('unknownModal.title')}</h2>
        </div>

        <div className="unknown-tooth-modal-body">
          <ExpandableModalContent maxHeight="360px">
            <div className="unknown-tooth-alert">
              <IconAlertTriangle size={24} className="alert-icon" />
              <h3>{t('unknownModal.alert')}</h3>
            </div>

            <div className="unknown-tooth-info">
              <p>{t('unknownModal.info')}</p>

              <div className="unknown-tooth-actions">
                <h4>{t('babyModal.whatToDo')}</h4>
                <ol>
                  <li>{t('unknownModal.step1')}</li>
                  <li><strong>{t('unknownModal.step2')}</strong></li>
                </ol>
              </div>
            </div>
          </ExpandableModalContent>
        </div>

        <div className="unknown-tooth-modal-actions">
          <Button variant="primary" size="md" onClick={onContinue}>
            {t('modal.continueAssessment')}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default UnknownToothModal
