import { TraumaType, StorageMethod } from '../../store/useWizardStore'
import i18n from '../../i18n'

export interface ResultMessageInput {
  traumaType: TraumaType | null
  foundPiece: boolean | null
  foundTooth: boolean | null
  isLoose: boolean | null
  hasBleeding: boolean | null
  storageMethod: StorageMethod | null
}

// Nível de urgência independente do idioma (usado para escolher a cor do selo).
export type UrgencyLevel = 'veryUrgent' | 'urgent' | 'moderate'

export interface ResultMessage {
  title: string
  message: string
  icon: 'success' | 'warning' | 'error' | 'info'
  // Texto de urgência já traduzido para o idioma atual
  urgency: string
  urgencyLevel: UrgencyLevel
  doList: string[]
  dontList: string[]
}

const isGoodStorage = (storageMethod: StorageMethod | null) =>
  storageMethod === 'milk' || storageMethod === 'saline' || storageMethod === 'saliva'

const list = (key: string): string[] => i18n.t(key, { returnObjects: true }) as unknown as string[]

// Monta a mensagem a partir do grupo de textos `msg.<grupo>.<caso>`
const build = (
  path: string,
  icon: ResultMessage['icon'],
  urgencyLevel: UrgencyLevel,
  hasDontList = true
): ResultMessage => ({
  title: i18n.t(`msg.${path}.title`),
  message: i18n.t(`msg.${path}.message`),
  icon,
  urgency: i18n.t(`urgency.${urgencyLevel}`),
  urgencyLevel,
  doList: list(`msg.${path}.do`),
  dontList: hasDontList ? list(`msg.${path}.dont`) : []
})

export const getResultMessage = ({
  traumaType,
  foundPiece,
  foundTooth,
  isLoose,
  hasBleeding,
  storageMethod
}: ResultMessageInput): ResultMessage => {
  if (traumaType === 'fracture') {
    if (foundPiece) {
      if (isGoodStorage(storageMethod)) return build('fx.good', 'success', 'urgent')
      if (storageMethod === 'water') return build('fx.water', 'warning', 'veryUrgent')
      if (storageMethod === 'unknown') return build('fx.unknown', 'warning', 'veryUrgent')
      return build('fx.paper', 'warning', 'urgent')
    }
    return build('fx.notFound', 'info', 'urgent')
  }

  if (traumaType === 'avulsion') {
    if (foundTooth) {
      if (isGoodStorage(storageMethod)) return build('av.good', 'success', 'veryUrgent')
      if (storageMethod === 'water') return build('av.water', 'warning', 'veryUrgent')
      if (storageMethod === 'unknown') return build('av.unknown', 'warning', 'veryUrgent')
      return build('av.paper', 'warning', 'veryUrgent')
    }
    return build('av.notFound', 'error', 'veryUrgent')
  }

  if (traumaType === 'luxation') {
    return isLoose ? build('lx.loose', 'warning', 'urgent') : build('lx.firm', 'info', 'moderate')
  }

  if (traumaType === 'bleeding') {
    return hasBleeding ? build('bl.yes', 'warning', 'urgent') : build('bl.no', 'info', 'moderate')
  }

  if (traumaType === 'other') {
    return build('other', 'info', 'moderate', false)
  }

  return build('general', 'info', 'moderate', false)
}
