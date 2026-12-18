import { IconX, IconPhone } from '@tabler/icons-react'
import { useTranslation } from 'react-i18next'
import { EMERGENCY_NUMBERS, countryName } from '../constants/emergencyNumbers'
import { getCurrentLocaleTag } from '../i18n'

interface EmergencyCallModalProps {
  isOpen: boolean
  onClose: () => void
}

// Lista de números de emergência por país. Só é usada em inglês e espanhol:
// em português o app continua discando 192 (SAMU) direto, como sempre.
const EmergencyCallModal = ({ isOpen, onClose }: EmergencyCallModalProps) => {
  const { t } = useTranslation()

  if (!isOpen) return null

  const localeTag = getCurrentLocaleTag()
  const items = EMERGENCY_NUMBERS
    .map(item => ({ ...item, name: countryName(item.country, localeTag) }))
    .sort((a, b) => a.name.localeCompare(b.name, localeTag))

  return (
    <div className="confirm-modal-overlay" onClick={onClose}>
      <div
        className="confirm-modal-content emergency-numbers-modal"
        role="dialog"
        aria-modal="true"
        aria-label={t('emergencyNumbers.title')}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="confirm-modal-close" onClick={onClose} aria-label={t('emergencyNumbers.close')}>
          <IconX size={20} />
        </button>

        <div className="confirm-modal-header">
          <h3 className="confirm-modal-title">{t('emergencyNumbers.title')}</h3>
        </div>

        <div className="confirm-modal-body">
          <p className="confirm-modal-message">{t('emergencyNumbers.intro')}</p>
          <ul className="emergency-numbers-list">
            {items.map(item => (
              <li key={item.country}>
                <a
                  className="emergency-numbers-item"
                  href={`tel:${item.number}`}
                  aria-label={t('emergencyNumbers.callAria', { number: item.number, country: item.name })}
                >
                  <span className="emergency-numbers-country">{item.name}</span>
                  <span className="emergency-numbers-number">
                    <IconPhone size={16} />
                    {item.number}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="emergency-numbers-note">{t('emergencyNumbers.other')}</p>
          <p className="emergency-numbers-note">{t('emergencyNumbers.disclaimer')}</p>
        </div>
      </div>
    </div>
  )
}

export default EmergencyCallModal
