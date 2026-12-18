import { describe, it, expect } from 'vitest'
import { EMERGENCY_NUMBERS, countryName } from './emergencyNumbers'

describe('emergencyNumbers', () => {
  it('não repete países e usa só dígitos', () => {
    const codes = EMERGENCY_NUMBERS.map(e => e.country)
    expect(new Set(codes).size).toBe(codes.length)
    EMERGENCY_NUMBERS.forEach(e => {
      expect(e.country).toMatch(/^[A-Z]{2}$/)
      expect(e.number).toMatch(/^\d{2,4}$/)
    })
  })

  it('mantém o Brasil com o SAMU (192)', () => {
    expect(EMERGENCY_NUMBERS.find(e => e.country === 'BR')?.number).toBe('192')
  })

  it('traduz o nome do país conforme o idioma', () => {
    expect(countryName('BR', 'pt-BR')).toBe('Brasil')
    expect(countryName('BR', 'en-US')).toBe('Brazil')
    expect(countryName('BR', 'es')).toBe('Brasil')
    expect(countryName('US', 'es')).toMatch(/Estados Unidos/)
  })
})
