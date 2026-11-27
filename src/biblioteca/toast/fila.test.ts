import { describe, expect, it } from 'vitest'
import { adicionar, duracaoPadrao, filaVazia, remover, type Toast } from './fila'

const toast = (id: string, extra: Partial<Toast> = {}): Toast => ({ id, titulo: id, tipo: 'info', duracao: 5000, versao: 0, ...extra })

describe('fila de toasts', () => {
  it('mostra até o limite e guarda o resto na ordem de chegada', () => {
    let f = filaVazia
    for (const id of ['a', 'b', 'c', 'd', 'e']) f = adicionar(f, toast(id), 3)
    expect(f.visiveis.map((t) => t.id)).toEqual(['a', 'b', 'c'])
    expect(f.espera.map((t) => t.id)).toEqual(['d', 'e'])
  })

  it('quando um visível sai, o primeiro da espera entra', () => {
    let f = filaVazia
    for (const id of ['a', 'b', 'c', 'd']) f = adicionar(f, toast(id), 2)
    f = remover(f, 'a', 2)
    expect(f.visiveis.map((t) => t.id)).toEqual(['b', 'c'])
    expect(f.espera.map((t) => t.id)).toEqual(['d'])
  })

  it('remover da espera não mexe nos visíveis', () => {
    let f = filaVazia
    for (const id of ['a', 'b', 'c']) f = adicionar(f, toast(id), 1)
    f = remover(f, 'c', 1)
    expect(f.visiveis.map((t) => t.id)).toEqual(['a'])
    expect(f.espera.map((t) => t.id)).toEqual(['b'])
  })

  it('mesma chave substitui no lugar, mantém o id e sobe a versão (pra reiniciar o tempo)', () => {
    let f = adicionar(filaVazia, toast('a', { chave: 'salvar', titulo: 'Salvando...' }), 3)
    f = adicionar(f, toast('b'), 3)
    f = adicionar(f, toast('c', { chave: 'salvar', titulo: 'Salvo', tipo: 'sucesso' }), 3)
    expect(f.visiveis).toHaveLength(2)
    expect(f.visiveis[0]).toMatchObject({ id: 'a', titulo: 'Salvo', tipo: 'sucesso', versao: 1 })
  })

  it('erro não some sozinho; com ação ganha pelo menos 10 s', () => {
    expect(duracaoPadrao('erro', false, 5000)).toBe(Infinity)
    expect(duracaoPadrao('info', true, 5000)).toBe(10_000)
    expect(duracaoPadrao('sucesso', false, 5000)).toBe(5000)
  })
})
