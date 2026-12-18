import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IconX, IconCode, IconCalendar, IconUser, IconHeart } from '@tabler/icons-react'
import Button from './Button'
import { getCurrentLocaleTag } from '../i18n'

interface AboutModalProps {
  isOpen: boolean
  onClose: () => void
}

// Versões publicadas, da mais nova para a mais antiga. As datas ficam em formato
// ISO e são exibidas no formato do idioma atual (no português: 18/12/2026).
const RELEASES = [
  { version: '1.5.0', date: '2026-12-18', notesKey: 'about.v150' },
  { version: '1.4.0', date: '2026-12-18', notesKey: 'about.v140' },
  { version: '1.3.1', date: '2026-12-13', notesKey: 'about.v131' },
  { version: '1.3.0', date: '2026-10-27', notesKey: 'about.v130' }
]

const AboutModal = ({ isOpen, onClose }: AboutModalProps) => {
  const { t } = useTranslation()
  const [clickCount, setClickCount] = useState(0)
  const [showSecretMessage, setShowSecretMessage] = useState(false)

  if (!isOpen) return null

  const locale = getCurrentLocaleTag()
  const [latest] = RELEASES
  const appVersion = latest.version
  const formatDate = (iso: string, options: Intl.DateTimeFormatOptions) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString(locale, options)
  const lastUpdate = formatDate(latest.date, { day: 'numeric', month: 'long', year: 'numeric' })
  const developer = 'Richard Spanhol'

  const handleSecretClick = () => {
    const newCount = clickCount + 1
    setClickCount(newCount)
    
    if (newCount >= 5) {
      setShowSecretMessage(true)
      // Redirecionar para o dashboard após 2 segundos
      setTimeout(() => {
        window.location.href = '/dashboard'
      }, 2000)
    }
  }

  return (
    <div className="about-modal-overlay" onClick={onClose}>
      <div className="about-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="about-modal-close" onClick={onClose}>
          <IconX size={24} />
        </button>

        <div className="about-modal-header">
          <div className="about-modal-icon">
            <IconHeart size={32} />
          </div>
          <h2 className="about-modal-title">{t('about.title')}</h2>
        </div>

        <div className="about-modal-body">
          <div className="about-info-grid">
            <div className="about-info-item">
              <div className="about-info-icon">
                <IconCode size={20} />
              </div>
              <div className="about-info-content">
                <span className="about-info-label">{t('about.versionLabel')}</span>
                <span className="about-info-value">{appVersion}</span>
              </div>
            </div>

            <div className="about-info-item">
              <div className="about-info-icon">
                <IconCalendar size={20} />
              </div>
              <div className="about-info-content">
                <span className="about-info-label">{t('about.updateLabel')}</span>
                <span className="about-info-value">{lastUpdate}</span>
              </div>
            </div>

            <div className="about-info-item">
              <div className="about-info-icon">
                <IconUser size={20} />
              </div>
              <div className="about-info-content">
                <span className="about-info-label">{t('about.developerLabel')}</span>
                <span className="about-info-value">{developer}</span>
              </div>
            </div>
          </div>

          <div className="about-description">
            <p>{t('about.p1')}</p>
            <p>{t('about.p2')}</p>
          </div>

          <div className="about-changelog">
            {RELEASES.map((release) => (
              <div key={release.version}>
                <h3>
                  {t('about.whatsNew', {
                    version: release.version,
                    date: formatDate(release.date, { day: '2-digit', month: '2-digit', year: 'numeric' })
                  })}
                </h3>
                <ul>
                  {(t(release.notesKey, { returnObjects: true }) as unknown as string[]).map((note, index) => (
                    <li key={index}>{note}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="about-footer">
            <div 
              className="about-credits secret-clickable"
              onClick={handleSecretClick}
              style={{ cursor: 'pointer' }}
            >
              <IconHeart size={16} className="heart-icon" />
              <span>{t('about.footer')}</span>
              {showSecretMessage && (
                <div className="secret-message">
                  {t('about.secret')}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="about-modal-actions">
          <Button variant="primary" size="md" onClick={onClose}>
            {t('common.close')}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AboutModal
