import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { IconMenu2, IconX, IconQuestionMark, IconBook, IconInfoCircle, IconHome } from '@tabler/icons-react'
import LanguageSwitcher from './LanguageSwitcher'

interface HamburgerMenuProps {
  isOpen: boolean
  onToggle: () => void
  onShowAbout: () => void
}

const HamburgerMenu = ({ isOpen, onToggle, onShowAbout }: HamburgerMenuProps) => {
  const navigate = useNavigate()
  // O painel administrativo continua só em português: sem seletor de idioma ali
  const showLanguageSwitcher = useLocation().pathname !== '/dashboard'
  const { t } = useTranslation()

  const handleNavigate = (path: string) => {
    navigate(path)
    onToggle()
  }

  const handleShowAbout = () => {
    onShowAbout()
    onToggle()
  }

  return (
    <>
      {showLanguageSwitcher && <LanguageSwitcher />}
      <button
        className="hamburger-button"
        onClick={onToggle}
        aria-label={t('menu.open')}
        aria-expanded={isOpen}
      >
        {isOpen ? <IconX size={24} /> : <IconMenu2 size={24} />}
      </button>

      {isOpen && (
        <div className="hamburger-overlay" onClick={onToggle}>
          <div className="hamburger-menu" onClick={(e) => e.stopPropagation()}>
            <div className="hamburger-header">
              <h3>{t('menu.title')}</h3>
              <button
                className="hamburger-close"
                onClick={onToggle}
                aria-label={t('menu.close')}
              >
                <IconX size={20} />
              </button>
            </div>
            
            <div className="hamburger-items">
              <button
                className="hamburger-item"
                onClick={() => handleNavigate('/')}
              >
                <IconHome size={20} />
                <span>{t('menu.home')}</span>
              </button>

              <button
                className="hamburger-item"
                onClick={() => handleNavigate('/faq')}
              >
                <IconQuestionMark size={20} />
                <span>{t('menu.faq')}</span>
              </button>
              
              <button
                className="hamburger-item"
                onClick={() => handleNavigate('/ebook')}
              >
                <IconBook size={20} />
                <span>{t('menu.ebook')}</span>
              </button>

              <button
                className="hamburger-item"
                onClick={handleShowAbout}
              >
                <IconInfoCircle size={20} />
                <span>{t('menu.about')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default HamburgerMenu
