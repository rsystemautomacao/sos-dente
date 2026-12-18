import { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { IconX, IconAlertTriangle, IconInfoCircle, IconCheck } from '@tabler/icons-react'
import Button from './Button'
import ExpandableModalContent from './ExpandableModalContent'

interface StorageAlertModalProps {
  isOpen: boolean
  onClose: () => void
  onContinue: () => void
  storageMethod: string
  traumaType: 'fracture' | 'avulsion'
  alertType?: 'incorrect' | 'correct' // Novo prop para diferenciar o tipo de alerta
}

type UrgencyKey = 'veryUrgent' | 'urgent' | 'emergency'

interface AlertContent {
  title: string
  instructions: ReactNode[]
  urgency: UrgencyKey
  icon: 'success' | 'warning' | 'error'
}

const StorageAlertModal = ({
  isOpen,
  onClose,
  onContinue,
  storageMethod,
  traumaType,
  alertType = 'incorrect' // Padrão para manter compatibilidade
}: StorageAlertModalProps) => {
  const { t } = useTranslation()

  if (!isOpen) return null

  const isAvulsion = traumaType === 'avulsion'
  const subject = t(isAvulsion ? 'storage.subject.tooth' : 'storage.subject.fragment')

  const getAlertContent = (): AlertContent | null => {
    // Para armazenamento CORRETO
    if (alertType === 'correct') {
      const dentist = isAvulsion
        ? <strong>{t('storage.dentistNowAvulsion')}</strong>
        : <strong>{t('storage.dentistUrgent')}</strong>
      const urgency: UrgencyKey = isAvulsion ? 'veryUrgent' : 'urgent'

      if (storageMethod === 'milk' || storageMethod === 'saline') {
        return {
          title: t('storage.excellentTitle'),
          instructions: [
            <strong>{t('storage.keepMilk')}</strong>,
            t('storage.noWaterPaper'),
            dentist
          ],
          urgency,
          icon: 'success'
        }
      }

      if (storageMethod === 'saliva') {
        return {
          title: t('storage.goodTitle'),
          instructions: [
            <strong>{t('storage.salivaKeep', { subject })}</strong>,
            t('storage.salivaNotInMouth', { subject }),
            t('storage.noWaterPaper'),
            dentist
          ],
          urgency,
          icon: 'success'
        }
      }

      return null
    }

    // Para armazenamento INCORRETO ou desconhecido
    const salivaInCup = t('storage.salivaInCup', { subject })
    const dentist = isAvulsion
      ? <strong>{t('storage.dentistWithin30')}</strong>
      : <strong>{t('storage.dentistUrgent')}</strong>
    const title = isAvulsion ? t('storage.titleEmergency') : t('storage.titleWarning')
    const urgency: UrgencyKey = isAvulsion ? 'emergency' : 'veryUrgent'
    const icon = isAvulsion ? 'error' : 'warning'

    if (storageMethod === 'water' || storageMethod === 'paper') {
      return {
        title,
        instructions: [
          <strong>{t(storageMethod === 'water' ? 'storage.swapWater' : 'storage.swapPaper')}</strong>,
          salivaInCup,
          dentist
        ],
        urgency,
        icon
      }
    }

    if (storageMethod === 'unknown') {
      return {
        title: isAvulsion ? t('storage.unknownEmergency') : t('storage.unknownWarning'),
        instructions: [
          <strong>{t('storage.putNow', { subject })}</strong>,
          salivaInCup,
          dentist
        ],
        urgency,
        icon
      }
    }

    return null
  }

  const content = getAlertContent()

  if (!content) return null

  const handleContinue = () => {
    onContinue()
    onClose()
  }

  const getIcon = () => {
    switch (content.icon) {
      case 'success':
        return <IconCheck size={48} />
      case 'warning':
        return <IconAlertTriangle size={48} />
      case 'error':
        return <IconAlertTriangle size={48} />
      default:
        return <IconInfoCircle size={48} />
    }
  }

  return (
    <div className="storage-alert-modal-overlay" onClick={onClose}>
      <div className={`storage-alert-modal-content ${alertType === 'incorrect' ? 'incorrect' : ''}`} onClick={(e) => e.stopPropagation()}>
        <button className="storage-alert-modal-close" onClick={onClose}>
          <IconX size={24} />
        </button>

        <div className="storage-alert-modal-header">
          <div className="storage-alert-modal-icon">
            {getIcon()}
          </div>
          <h3 className="storage-alert-modal-title">{content.title}</h3>
          <div className={`storage-alert-modal-urgency ${content.urgency === 'emergency' ? 'emergency' : content.urgency === 'veryUrgent' ? 'urgent' : ''}`}>
            {t(`storage.urgency.${content.urgency}`)}
          </div>
        </div>

        <div className="storage-alert-modal-body">
          <ExpandableModalContent maxHeight="300px">
            <div className="storage-alert-modal-instructions">
              <h4>{alertType === 'correct' ? t('storage.keepDoing') : t('storage.doNow')}</h4>
              <ol>
                {content.instructions.map((instruction, index) => (
                  <li key={index} className="storage-alert-modal-instruction">
                    {instruction}
                  </li>
                ))}
              </ol>
            </div>
          </ExpandableModalContent>
        </div>

        <div className="storage-alert-modal-actions">
          <Button
            variant={alertType === 'correct' ? 'primary' : 'error'}
            size="lg"
            onClick={handleContinue}
            className="storage-alert-modal-continue"
          >
            {t('storage.understood')}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default StorageAlertModal
