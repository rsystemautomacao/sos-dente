import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import pt from './locales/pt.json'
import en from './locales/en.json'
import es from './locales/es.json'

export const SUPPORTED_LANGUAGES = ['pt', 'en', 'es'] as const
export type Language = (typeof SUPPORTED_LANGUAGES)[number]

// O português é o idioma nativo e o padrão: o app só abre em outro idioma
// se a pessoa escolher a bandeira (a escolha fica salva neste aparelho).
export const DEFAULT_LANGUAGE: Language = 'pt'
export const LANGUAGE_STORAGE_KEY = 'sos_dente_lang'

// Etiqueta BCP 47 de cada idioma, usada em datas e no atributo lang do HTML.
export const LOCALE_TAGS: Record<Language, string> = {
  pt: 'pt-BR',
  en: 'en-US',
  es: 'es'
}

export const isSupportedLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && (SUPPORTED_LANGUAGES as readonly string[]).includes(value)

const readSavedLanguage = (): Language => {
  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(LANGUAGE_STORAGE_KEY) : null
    if (isSupportedLanguage(saved)) return saved
  } catch {
    // localStorage indisponível (modo privado, por exemplo): usa o padrão
  }
  return DEFAULT_LANGUAGE
}

i18n.use(initReactI18next).init({
  resources: {
    pt: { translation: pt },
    en: { translation: en },
    es: { translation: es }
  },
  lng: readSavedLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: [...SUPPORTED_LANGUAGES],
  // Os textos vêm de arquivos próprios e o React já escapa o que renderiza.
  interpolation: { escapeValue: false },
  returnNull: false,
  initImmediate: false
})

const applyDocumentLanguage = (language: string) => {
  if (typeof document !== 'undefined' && isSupportedLanguage(language)) {
    document.documentElement.lang = LOCALE_TAGS[language]
  }
}

applyDocumentLanguage(i18n.language)

i18n.on('languageChanged', (language) => {
  applyDocumentLanguage(language)
  if (isSupportedLanguage(language)) {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
    } catch {
      // sem armazenamento: a escolha vale só nesta sessão
    }
  }
})

// Idioma atual como um dos três suportados (nunca devolve outro valor).
export const getCurrentLanguage = (): Language =>
  isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE

export const getCurrentLocaleTag = (): string => LOCALE_TAGS[getCurrentLanguage()]

export default i18n
