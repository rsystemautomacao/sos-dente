import type { TraumaType } from '../store/useWizardStore'
import i18n from '../i18n'

// Termo técnico + termo leigo de cada tipo de trauma. Usado no resumo da
// tela e no relatório em PDF, para que os dois mostrem a mesma informação.
// Os termos leigos reaproveitam as palavras das opções de "Tipo de Trauma".
// Os textos vêm do arquivo de idioma (traumaLabels.<tipo>.technical/plain).
export const TRAUMA_TYPES: TraumaType[] = ['fracture', 'avulsion', 'luxation', 'bleeding', 'other']

export const isTraumaType = (value: string | null | undefined): value is TraumaType =>
  !!value && (TRAUMA_TYPES as string[]).includes(value)

export const getTraumaLabel = (type: TraumaType): { technical: string; plain: string } => ({
  technical: i18n.t(`traumaLabels.${type}.technical`),
  plain: i18n.t(`traumaLabels.${type}.plain`)
})
