import { describe, it, expect } from 'vitest'
import pt from './locales/pt.json'
import en from './locales/en.json'
import es from './locales/es.json'
import faqPt from '../data/faq.pt-BR.json'
import faqEn from '../data/faq.en.json'
import faqEs from '../data/faq.es.json'

type Tree = { [key: string]: string | string[] | Tree }

// Achata o JSON em "caminho -> texto" (listas viram caminho.0, caminho.1...)
const flatten = (tree: Tree, prefix = ''): Record<string, string> => {
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'string') out[path] = value
    else if (Array.isArray(value)) value.forEach((item, i) => { out[`${path}.${i}`] = item })
    else Object.assign(out, flatten(value, path))
  }
  return out
}

const placeholders = (text: string) => (text.match(/\{\{\w+\}\}/g) ?? []).sort()
const tags = (text: string) => (text.match(/<\/?\w+>/g) ?? []).sort()

const base = flatten(pt as Tree)
const languages = { en: flatten(en as Tree), es: flatten(es as Tree) }

describe('arquivos de idioma', () => {
  Object.entries(languages).forEach(([lang, texts]) => {
    describe(lang, () => {
      it('tem exatamente as mesmas chaves do português', () => {
        expect(Object.keys(texts).sort()).toEqual(Object.keys(base).sort())
      })

      it('não deixa nenhum texto vazio', () => {
        Object.entries(texts).forEach(([key, value]) => {
          expect(value.trim(), key).not.toBe('')
        })
      })

      it('mantém as variáveis {{...}} e as marcações <b> iguais às do português', () => {
        Object.entries(base).forEach(([key, value]) => {
          expect(placeholders(texts[key]), key).toEqual(placeholders(value))
          expect(tags(texts[key]), key).toEqual(tags(value))
        })
      })
    })
  })
})

describe('FAQ', () => {
  it('em inglês e espanhol tem as mesmas perguntas (ids) do português', () => {
    const ids = (data: { faq: { id: number }[] }) => data.faq.map((item) => item.id)
    expect(ids(faqEn)).toEqual(ids(faqPt))
    expect(ids(faqEs)).toEqual(ids(faqPt))
  })
})
