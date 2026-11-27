import { describe, expect, it } from 'vitest'
import {
  chave,
  criarData,
  dataPorExtenso,
  diasDaSemana,
  formatar,
  gradeDoMes,
  interpretar,
  moverPorTecla,
  nomeDoMes,
  somarMeses,
} from './datas'

const d = (texto: string) => {
  const [a, m, dia] = texto.split('-').map(Number) as [number, number, number]
  return criarData(a, m - 1, dia)
}

describe('contas de calendário', () => {
  it('somar mês não pula pro mês seguinte quando o dia não existe', () => {
    expect(chave(somarMeses(d('2026-01-31'), 1))).toBe('2026-02-28')
    expect(chave(somarMeses(d('2028-01-31'), 1))).toBe('2028-02-29')
    expect(chave(somarMeses(d('2026-03-31'), -1))).toBe('2026-02-28')
    expect(chave(somarMeses(d('2026-12-15'), 1))).toBe('2027-01-15')
  })

  it('grade sempre com 6 semanas, começando no domingo, com vazio nos dias de outro mês', () => {
    const grade = gradeDoMes(2026, 10) // novembro de 2026 começa num domingo
    expect(grade).toHaveLength(6)
    expect(grade[0]![0] && chave(grade[0]![0])).toBe('2026-11-01')
    expect(grade.flat().filter(Boolean)).toHaveLength(30)
    // Dezembro de 2026 começa numa terça: domingo e segunda ficam vazios.
    const dezembro = gradeDoMes(2026, 11)
    expect(dezembro[0]![0]).toBeNull()
    expect(dezembro[0]![1]).toBeNull()
    expect(chave(dezembro[0]![2]!)).toBe('2026-12-01')
  })

  it('teclas do APG', () => {
    const quinta = d('2026-11-26')
    const ir = (tecla: string, shift = false) => chave(moverPorTecla(quinta, tecla, shift)!)
    expect(ir('ArrowRight')).toBe('2026-11-27')
    expect(ir('ArrowLeft')).toBe('2026-11-25')
    expect(ir('ArrowDown')).toBe('2026-12-03')
    expect(ir('ArrowUp')).toBe('2026-11-19')
    expect(ir('Home')).toBe('2026-11-22') // domingo
    expect(ir('End')).toBe('2026-11-28') // sábado
    expect(ir('PageDown')).toBe('2026-12-26')
    expect(ir('PageUp')).toBe('2026-10-26')
    expect(ir('PageDown', true)).toBe('2027-11-26')
    expect(ir('PageUp', true)).toBe('2025-11-26')
    expect(moverPorTecla(quinta, 'a')).toBeNull()
  })

  it('semana começando na segunda, quando pedido', () => {
    expect(chave(moverPorTecla(d('2026-11-26'), 'Home', false, 1)!)).toBe('2026-11-23')
    expect(diasDaSemana(1)[0]!.longo).toBe('segunda-feira')
  })

  it('lê o que a pessoa digita e recusa data que não existe', () => {
    expect(chave(interpretar('26/11/2026')!)).toBe('2026-11-26')
    expect(chave(interpretar('5/3/2026')!)).toBe('2026-03-05')
    expect(chave(interpretar('26-11-2026')!)).toBe('2026-11-26')
    expect(chave(interpretar('26.11.26')!)).toBe('2026-11-26')
    expect(chave(interpretar('26112026')!)).toBe('2026-11-26')
    expect(chave(interpretar('29/02/2028')!)).toBe('2028-02-29')
    expect(interpretar('29/02/2026')).toBeNull()
    expect(interpretar('31/04/2026')).toBeNull()
    expect(interpretar('00/01/2026')).toBeNull()
    expect(interpretar('12/13/2026')).toBeNull()
    expect(interpretar('amanhã')).toBeNull()
  })

  it('formata e escreve em pt-BR', () => {
    expect(formatar(d('2026-03-05'))).toBe('05/03/2026')
    expect(formatar(null)).toBe('')
    expect(nomeDoMes(d('2026-11-26'))).toBe('novembro de 2026')
    expect(dataPorExtenso(d('2026-11-26'))).toBe('quinta-feira, 26 de novembro de 2026')
    expect(diasDaSemana().map((x) => x.curto)).toEqual(['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'])
  })
})
