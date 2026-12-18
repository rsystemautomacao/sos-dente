import { describe, it, expect } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import '../i18n'
import StorageAlertModal from './StorageAlertModal'

// Diretriz IADT 2020 (Fouad et al., Dent Traumatol 2020;36:331-342): o dente/fragmento
// não deve ser guardado na boca; saliva só depois de cuspida em um copo.

const noop = () => undefined

const render = (storageMethod: string, traumaType: 'fracture' | 'avulsion', alertType: 'incorrect' | 'correct') => {
  const html = renderToStaticMarkup(
    createElement(StorageAlertModal, {
      isOpen: true,
      onClose: noop,
      onContinue: noop,
      storageMethod,
      traumaType,
      alertType
    })
  )
  // Só o texto, sem as tags; as instruções ficam em <li>.
  const items = [...html.matchAll(/<li[^>]*>(.*?)<\/li>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''))
  return { html, items, text: items.join(' ') }
}

const FORBIDDEN = /na boca|dentro da boca|bochecha/i
const traumas = ['fracture', 'avulsion'] as const

describe('StorageAlertModal: nenhuma orientação de guardar na boca', () => {
  traumas.forEach((trauma) => {
    const subject = trauma === 'avulsion' ? 'dente' : 'fragmento'

    ;(['water', 'paper', 'unknown'] as const).forEach((method) => {
      it(`${trauma} / ${method}: manda cuspir em um copo, sem citar a boca`, () => {
        const { text, items } = render(method, trauma, 'incorrect')
        expect(items.length).toBeGreaterThan(0)
        expect(text).not.toMatch(FORBIDDEN)
        expect(text).toContain(
          `Se não tiver leite nem soro, peça para a pessoa cuspir em um copo e coloque o ${subject} na saliva.`
        )
      })
    })

    it(`${trauma} / saliva: mantém na saliva dentro de um copo e alerta sobre engolir`, () => {
      const { text, items } = render('saliva', trauma, 'correct')
      expect(items).toContain(`Mantenha o ${subject} na saliva, dentro de um copo.`)
      const negation = `Não deixe o ${subject} na boca da criança: ela pode engolir.`
      expect(items).toContain(negation)
      // A única menção à boca é a negação acima; nenhuma instrução manda guardar na boca.
      expect(text.replace(negation, '')).not.toMatch(FORBIDDEN)
    })

    ;(['milk', 'saline'] as const).forEach((method) => {
      it(`${trauma} / ${method}: segue sem citar a boca`, () => {
        const { text } = render(method, trauma, 'correct')
        expect(text).not.toMatch(FORBIDDEN)
      })
    })
  })
})
