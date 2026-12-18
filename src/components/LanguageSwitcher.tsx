import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SUPPORTED_LANGUAGES, getCurrentLanguage, type Language } from '../i18n'

// Bandeiras desenhadas em SVG: os emojis de bandeira não aparecem no Windows.
const Flag = ({ language }: { language: Language }) => {
  const common = { width: 28, height: 20, viewBox: '0 0 28 20', 'aria-hidden': true as const, focusable: false as const }
  const clipId = `flag-clip-${language}`

  return (
    <svg {...common} className="lang-flag">
      <defs>
        <clipPath id={clipId}>
          <rect width="28" height="20" rx="3" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {language === 'pt' && (
          <>
            <rect width="28" height="20" fill="#009b3a" />
            <polygon points="14,2.2 25.6,10 14,17.8 2.4,10" fill="#fedf00" />
            <circle cx="14" cy="10" r="4.3" fill="#002776" />
            <path d="M9.9 9.1c2.6-.6 5.7-.2 8.3 1.4" stroke="#fff" strokeWidth="0.9" fill="none" />
          </>
        )}
        {language === 'en' && (
          <>
            <rect width="28" height="20" fill="#fff" />
            {[0, 2, 4, 6, 8, 10, 12].map((i) => (
              <rect key={i} y={(i * 20) / 13} width="28" height={20 / 13} fill="#b22234" />
            ))}
            <rect width="12.5" height={(7 * 20) / 13} fill="#3c3b6e" />
            {[2.2, 5.2, 8.2, 11.2].map((x) =>
              [1.8, 4.2, 6.6].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.6" fill="#fff" />)
            )}
          </>
        )}
        {language === 'es' && (
          <>
            <rect width="28" height="20" fill="#aa151b" />
            <rect y="5" width="28" height="10" fill="#f1bf00" />
          </>
        )}
      </g>
      <rect width="28" height="20" rx="3" fill="none" stroke="rgba(0,0,0,0.18)" />
    </svg>
  )
}

const LanguageSwitcher = () => {
  const { t, i18n } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const current = getCurrentLanguage()

  // Fecha ao clicar fora ou apertar Esc
  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleSelect = (language: Language) => {
    setIsOpen(false)
    if (language !== current) {
      i18n.changeLanguage(language)
    }
  }

  return (
    <div className="lang-switcher" ref={containerRef}>
      <button
        type="button"
        className="lang-switcher-button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={`${t('language.change')}: ${t(`language.${current}`)}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        title={t('language.change')}
      >
        <Flag language={current} />
      </button>

      {isOpen && (
        <ul className="lang-switcher-menu" role="listbox" aria-label={t('language.change')}>
          {SUPPORTED_LANGUAGES.map((language) => (
            <li key={language} role="none">
              <button
                type="button"
                role="option"
                aria-selected={language === current}
                className={`lang-switcher-option ${language === current ? 'selected' : ''}`}
                onClick={() => handleSelect(language)}
                lang={language}
              >
                <Flag language={language} />
                <span>{t(`language.${language}`)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default LanguageSwitcher
