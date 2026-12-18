import { useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DentalIcon from './DentalIcon'
import HamburgerMenu from './HamburgerMenu'

interface HeaderProps {
  onShowAbout: () => void
}

const Header = ({ onShowAbout }: HeaderProps) => {
  const location = useLocation()
  const { t } = useTranslation()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return t('header.home')
      case '/wizard':
        return t('header.wizard')
      case '/faq':
        return t('header.faq')
      case '/ebook':
        return t('header.ebook')
      default:
        return t('header.home')
    }
  }

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <DentalIcon size={32} className="header-icon" />
          <h1 className="header-title">{getPageTitle()}</h1>
        </div>
        <div className="header-right">
          <HamburgerMenu
            isOpen={isMenuOpen}
            onToggle={() => setIsMenuOpen(!isMenuOpen)}
            onShowAbout={onShowAbout}
          />
        </div>
      </div>
    </header>
  )
}

export default Header
