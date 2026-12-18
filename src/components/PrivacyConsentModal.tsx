import { useState } from 'react'
import { useTranslation, Trans } from 'react-i18next'
import { IconShield, IconCheck, IconX, IconInfoCircle } from '@tabler/icons-react'
import Button from './Button'
import LanguageSwitcher from './LanguageSwitcher'

interface PrivacyConsentModalProps {
  isOpen: boolean
  onAccept: () => void
  onDecline: () => void
}

const PrivacyConsentModal = ({ isOpen, onAccept, onDecline }: PrivacyConsentModalProps) => {
  const { t } = useTranslation()
  const [hasRead, setHasRead] = useState(false)
  const [showFullContent, setShowFullContent] = useState(false)

  if (!isOpen) return null

  const list = (key: string) => t(key, { returnObjects: true }) as unknown as string[]
  const bold = { b: <strong /> }

  return (
    <div className="privacy-consent-overlay">
      <div className="privacy-consent-modal">
        <div className="privacy-consent-header">
          {/* Quem abre o app pela primeira vez precisa poder trocar o idioma já aqui */}
          <div className="privacy-consent-lang">
            <LanguageSwitcher />
          </div>
          <IconShield size={32} className="privacy-icon" />
          <h2>{t('privacy.title')}</h2>
        </div>

        <div className="privacy-consent-content">
          {/* Versão Compacta */}
          {!showFullContent && (
            <div className="privacy-compact">
              <div className="privacy-section">
                <h3>{t('privacy.c.s1Title')}</h3>
                <p>
                  <Trans i18nKey="privacy.c.s1Text" components={bold} />
                </p>
              </div>

              <div className="privacy-section">
                <h3>{t('privacy.c.s2Title')}</h3>
                <ul>
                  {list('privacy.c.s2Items').map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>

              <div className="privacy-section">
                <h3>{t('privacy.c.s3Title')}</h3>
                <ul>
                  {list('privacy.c.s3Items').map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>

              <div className="privacy-notice">
                <IconInfoCircle size={20} />
                <p>
                  <Trans i18nKey="privacy.c.notice" components={bold} />
                </p>
              </div>

              <Button
                variant="outline"
                size="md"
                onClick={() => setShowFullContent(true)}
                className="ver-mais-button"
              >
                {t('privacy.c.more')}
              </Button>
            </div>
          )}

          {/* Versão Completa */}
          {showFullContent && (
            <div className="privacy-full">
              <div className="privacy-section">
                <h3>{t('privacy.c.s1Title')}</h3>
                <p>
                  <Trans i18nKey="privacy.f.s1Text" components={bold} />
                </p>
              </div>

              <div className="privacy-section">
                <h3>{t('privacy.f.s2Title')}</h3>
                <ul>
                  {list('privacy.f.s2Items').map((item) => (
                    <li key={item}>
                      <Trans defaults={item} components={bold} />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="privacy-section">
                <h3>{t('privacy.f.s3Title')}</h3>
                <ul>
                  {list('privacy.f.s3Items').map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>

              <div className="privacy-section">
                <h3>{t('privacy.f.s4Title')}</h3>
                <ul>
                  {list('privacy.f.s4Items').map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>

              <div className="privacy-section">
                <h3>{t('privacy.f.s5Title')}</h3>
                <p>{t('privacy.f.s5Text')}</p>
              </div>

              <div className="privacy-notice">
                <IconInfoCircle size={20} />
                <p>
                  <Trans i18nKey="privacy.f.notice" components={bold} />
                </p>
              </div>

              <Button
                variant="outline"
                size="md"
                onClick={() => setShowFullContent(false)}
                className="ver-menos-button"
              >
                {t('privacy.f.less')}
              </Button>
            </div>
          )}
        </div>

        <div className="privacy-consent-actions">
          <label className="privacy-checkbox">
            <input
              type="checkbox"
              checked={hasRead}
              onChange={(e) => setHasRead(e.target.checked)}
            />
            <span>{t('privacy.read')}</span>
          </label>

          <div className="privacy-buttons">
            <Button
              variant="outline"
              size="lg"
              onClick={onDecline}
              className="decline-button"
            >
              <IconX size={20} />
              {t('privacy.decline')}
            </Button>
            <Button
              variant="primary"
              size="lg"
              onClick={onAccept}
              disabled={!hasRead}
              className="accept-button"
            >
              <IconCheck size={20} />
              {t('privacy.accept')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PrivacyConsentModal
