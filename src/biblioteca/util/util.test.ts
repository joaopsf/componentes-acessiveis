import { describe, expect, it } from 'vitest'
import { posicionar } from './posicionar'
import { proximoPorTexto } from './typeahead'

const tela = { largura: 400, altura: 300 }
const tooltip = { largura: 120, altura: 40 }

describe('posicionar (tooltip, menu, calendário)', () => {
  it('cabe no lado pedido: fica em cima, centralizado na âncora', () => {
    const p = posicionar({ ancora: { x: 140, y: 150, largura: 40, altura: 30 }, flutuante: tooltip, tela, lado: 'cima' })
    expect(p).toEqual({ x: 100, y: 102, lado: 'cima', seta: 60 })
  })

  it('não cabe em cima (âncora colada no topo): vira pra baixo', () => {
    const p = posicionar({ ancora: { x: 140, y: 10, largura: 40, altura: 30 }, flutuante: tooltip, tela, lado: 'cima' })
    expect(p.lado).toBe('baixo')
    expect(p.y).toBe(48)
  })

  it('âncora na borda direita: empurra pra dentro e a seta continua apontando pra âncora', () => {
    const p = posicionar({ ancora: { x: 340, y: 150, largura: 24, altura: 24 }, flutuante: tooltip, tela, lado: 'cima' })
    expect(p.x).toBe(400 - 120 - 8) // encostada na margem direita
    expect(p.x + p.seta).toBe(352) // centro da âncora
  })

  it('âncora na borda esquerda: nunca fica com x negativo, e a seta não sai do canto arredondado', () => {
    const p = posicionar({ ancora: { x: 0, y: 150, largura: 10, altura: 24 }, flutuante: tooltip, tela, lado: 'cima' })
    expect(p.x).toBe(8)
    expect(p.seta).toBe(12)
  })

  it('lateral: vira pra esquerda quando não cabe à direita', () => {
    const p = posicionar({ ancora: { x: 330, y: 100, largura: 40, altura: 30 }, flutuante: tooltip, tela, lado: 'direita' })
    expect(p.lado).toBe('esquerda')
    expect(p.x).toBe(330 - 8 - 120)
  })

  it('não cabe em nenhum dos dois: fica no lado com mais espaço, dentro da tela', () => {
    const alto = { largura: 120, altura: 200 }
    const p = posicionar({ ancora: { x: 100, y: 120, largura: 40, altura: 30 }, flutuante: alto, tela, lado: 'cima' })
    expect(p.lado).toBe('baixo') // 112px em cima contra 142px embaixo
    expect(p.y).toBeGreaterThanOrEqual(8)
    expect(p.y + alto.altura).toBeLessThanOrEqual(300 - 8)
  })

  it('menu alinhado pelo início do botão', () => {
    const p = posicionar({
      ancora: { x: 20, y: 20, largura: 80, altura: 36 },
      flutuante: { largura: 200, altura: 150 },
      tela,
      lado: 'baixo',
      alinhamento: 'inicio',
      distancia: 4,
    })
    expect(p).toMatchObject({ x: 20, y: 60, lado: 'baixo' })
  })
})

describe('typeahead', () => {
  const itens = ['Editar', 'Duplicar', 'Exportar', 'Arquivar', 'Excluir']

  it('uma letra anda pro próximo que começa com ela, dando a volta', () => {
    expect(proximoPorTexto(itens, 0, 'e')).toBe(2)
    expect(proximoPorTexto(itens, 2, 'e')).toBe(4)
    expect(proximoPorTexto(itens, 4, 'e')).toBe(0)
  })

  it('letra repetida ("eee") se comporta como uma só: continua passando pelos itens', () => {
    expect(proximoPorTexto(itens, 2, 'ee')).toBe(4)
  })

  it('várias letras procuram a partir do atual, incluindo ele', () => {
    expect(proximoPorTexto(itens, 2, 'ex')).toBe(2)
    expect(proximoPorTexto(itens, 2, 'exc')).toBe(4)
  })

  it('ignora acento e caixa', () => {
    expect(proximoPorTexto(['Ação', 'Édito', 'edição'], -1, 'edi')).toBe(1)
    expect(proximoPorTexto(['Ação', 'Édito', 'edição'], 1, 'EDIC')).toBe(2)
    expect(proximoPorTexto(['Ação'], -1, 'aca')).toBe(0)
  })

  it('nada casa: -1', () => {
    expect(proximoPorTexto(itens, 0, 'z')).toBe(-1)
    expect(proximoPorTexto([], 0, 'a')).toBe(-1)
  })
})
