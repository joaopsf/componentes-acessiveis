import { describe, expect, it } from 'vitest'
import tokensCss from '../biblioteca/tokens.css?raw'
import { contraste, lerTokens, PARES } from './contraste'

describe('contraste WCAG', () => {
  it('bate com os valores conhecidos', () => {
    expect(contraste('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contraste('#ffffff', '#ffffff')).toBe(1)
    expect(contraste('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
    expect(contraste('#fff', '#000')).toBeCloseTo(21, 5)
  })

  it('recusa cor que não é hexadecimal', () => {
    expect(() => contraste('red', '#fff')).toThrow('Cor inválida')
  })
})

// O axe no jsdom não mede contraste (não há pintura). Este teste cobre o buraco: lê o tokens.css
// e falha se algum par usado pela biblioteca ficar abaixo do mínimo em qualquer um dos temas.
describe('tokens da Trama', () => {
  const temas = lerTokens(tokensCss)

  it('o tema escuro do sistema e o forçado têm os mesmos valores', () => {
    const doSistema = /@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-tema='claro'\]\) \{([^}]*)\}/.exec(tokensCss)?.[1] ?? ''
    const faltando = Object.entries(temas.escuro).filter(([nome, valor]) => !doSistema.includes(`${nome}: ${valor};`))
    expect(faltando).toEqual([])
  })

  for (const tema of ['claro', 'escuro'] as const) {
    it.each(PARES)(`${tema}: $uso ($frente sobre $fundo) passa do mínimo`, ({ frente, fundo, minimo }) => {
      const a = temas[tema][frente]
      const b = temas[tema][fundo]
      expect(a, `${frente} sem valor`).toBeDefined()
      expect(b, `${fundo} sem valor`).toBeDefined()
      expect(contraste(a!, b!)).toBeGreaterThanOrEqual(minimo)
    })
  }
})
