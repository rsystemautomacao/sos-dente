// Número de emergência médica por país (código ISO 3166-1 alfa-2).
// O app não sabe em que país a pessoa está; por isso, nos idiomas que não são o
// português, ela escolhe o país numa lista em vez de o app discar 192 (SAMU, só Brasil).
// IMPORTANTE: lista curta e conservadora. Revise antes de ampliar; um número errado
// numa emergência é pior do que um país ausente (que cai no aviso do 112).
export interface EmergencyNumber {
  country: string
  number: string
}

export const EMERGENCY_NUMBERS: EmergencyNumber[] = [
  { country: 'AR', number: '107' },
  { country: 'AU', number: '000' },
  { country: 'BR', number: '192' },
  { country: 'CA', number: '911' },
  { country: 'CL', number: '131' },
  { country: 'CO', number: '123' },
  { country: 'CR', number: '911' },
  { country: 'EC', number: '911' },
  { country: 'ES', number: '112' },
  { country: 'US', number: '911' },
  { country: 'MX', number: '911' },
  { country: 'NZ', number: '111' },
  { country: 'PY', number: '911' },
  { country: 'PT', number: '112' },
  { country: 'GB', number: '999' },
  { country: 'UY', number: '911' },
  { country: 'VE', number: '171' },
]

/** Nome do país no idioma informado (ex.: "Brasil", "Brazil"). */
export function countryName(code: string, localeTag: string): string {
  try {
    return new Intl.DisplayNames([localeTag], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}
