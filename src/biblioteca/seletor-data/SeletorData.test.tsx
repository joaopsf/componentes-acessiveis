import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '../../testes/axe'
import { chave, criarData } from './datas'
import { SeletorData } from './SeletorData'

const HOJE = criarData(2026, 10, 26) // quinta, 26/11/2026

const celulaFocada = () => document.activeElement as HTMLElement
const abrir = () => userEvent.click(screen.getByRole('button', { name: /Escolher data|Trocar data/ }))

describe('Seletor de data', () => {
  it('abre o calendário com o foco no dia de hoje, marcado como data atual', async () => {
    render(<SeletorData rotulo="Entrega" hojeEm={HOJE} />)
    await abrir()
    const dialogo = screen.getByRole('dialog', { name: 'Entrega: escolher data' })
    expect(dialogo).toBeInTheDocument()
    expect(screen.getByRole('grid', { name: 'novembro de 2026' })).toBeInTheDocument()
    expect(celulaFocada()).toHaveAccessibleName('quinta-feira, 26 de novembro de 2026')
    expect(celulaFocada()).toHaveAttribute('aria-current', 'date')
  })

  it('setas andam por dia e semana, Home/End pela semana, PageUp/PageDown por mês e com Shift por ano', async () => {
    render(<SeletorData rotulo="Entrega" hojeEm={HOJE} />)
    await abrir()
    const passo = async (teclas: string, esperado: string) => {
      await userEvent.keyboard(teclas)
      expect(celulaFocada().dataset.data).toBe(esperado)
    }
    await passo('{ArrowRight}', '2026-11-27')
    await passo('{ArrowDown}', '2026-12-04')
    expect(screen.getByRole('grid', { name: 'dezembro de 2026' })).toBeInTheDocument()
    await passo('{ArrowLeft}', '2026-12-03')
    await passo('{ArrowUp}', '2026-11-26')
    await passo('{Home}', '2026-11-22')
    await passo('{End}', '2026-11-28')
    await passo('{PageDown}', '2026-12-28')
    await passo('{PageUp}{PageUp}', '2026-10-28')
    await passo('{Shift>}{PageDown}{/Shift}', '2027-10-28')
  })

  it('Enter escolhe, fecha, preenche o campo e devolve o foco pro botão', async () => {
    const aoMudar = vi.fn<(d: Date | null) => void>()
    render(<SeletorData rotulo="Entrega" hojeEm={HOJE} aoMudar={aoMudar} />)
    await abrir()
    await userEvent.keyboard('{ArrowRight}{Enter}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Entrega' })).toHaveValue('27/11/2026')
    expect(chave(aoMudar.mock.calls[0]![0]!)).toBe('2026-11-27')
    const botao = screen.getByRole('button', { name: 'Trocar data, sexta-feira, 27 de novembro de 2026' })
    expect(botao).toHaveFocus()

    // Reabrir começa no dia escolhido, marcado como selecionado.
    await userEvent.click(botao)
    expect(celulaFocada().dataset.data).toBe('2026-11-27')
    expect(celulaFocada()).toHaveAttribute('aria-selected', 'true')
  })

  it('Esc fecha sem escolher e o foco volta pro botão', async () => {
    const aoMudar = vi.fn<(d: Date | null) => void>()
    render(<SeletorData rotulo="Entrega" hojeEm={HOJE} aoMudar={aoMudar} />)
    await abrir()
    await userEvent.keyboard('{ArrowRight}{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(aoMudar).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Escolher data' })).toHaveFocus()
  })

  it('Tab fica preso no calendário e os botões de mês não tiram o foco do lugar', async () => {
    render(<SeletorData rotulo="Entrega" hojeEm={HOJE} />)
    await abrir()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Ano anterior' })).toHaveFocus()
    await userEvent.tab({ shift: true })
    expect(celulaFocada().dataset.data).toBe('2026-11-26')
    await userEvent.click(screen.getByRole('button', { name: 'Próximo mês' }))
    expect(screen.getByRole('button', { name: 'Próximo mês' })).toHaveFocus()
    expect(screen.getByRole('grid', { name: 'dezembro de 2026' })).toBeInTheDocument()
  })

  it('dias fora do intervalo aparecem, mas não podem ser escolhidos', async () => {
    const aoMudar = vi.fn<(d: Date | null) => void>()
    render(<SeletorData rotulo="Entrega" hojeEm={HOJE} min={HOJE} aoMudar={aoMudar} />)
    await abrir()
    await userEvent.keyboard('{ArrowLeft}')
    expect(celulaFocada()).toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{Enter}')
    expect(aoMudar).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('digitar também vale: aceita a data, recusa data que não existe e avisa o intervalo', async () => {
    const aoMudar = vi.fn<(d: Date | null) => void>()
    render(<SeletorData rotulo="Entrega" hojeEm={HOJE} max={criarData(2026, 11, 31)} aoMudar={aoMudar} />)
    const campo = screen.getByRole('textbox', { name: 'Entrega' })
    await userEvent.type(campo, '31/02/2026{Enter}')
    expect(campo).toHaveAttribute('aria-invalid', 'true')
    expect(campo).toHaveAccessibleDescription('Data inválida. Use dd/mm/aaaa.')

    await userEvent.clear(campo)
    await userEvent.type(campo, '10/01/2027{Enter}')
    expect(campo).toHaveAccessibleDescription('Escolha uma data até 31/12/2026.')

    await userEvent.clear(campo)
    await userEvent.type(campo, '05.12.26')
    await userEvent.tab()
    expect(campo).toHaveValue('05/12/2026')
    expect(campo).not.toHaveAttribute('aria-invalid')
    expect(chave(aoMudar.mock.calls.at(-1)![0]!)).toBe('2026-12-05')

    // Sair do campo de novo sem mudar nada não dispara aoMudar outra vez.
    const chamadas = aoMudar.mock.calls.length
    await userEvent.click(campo)
    await userEvent.tab()
    expect(aoMudar).toHaveBeenCalledTimes(chamadas)
  })

  it('controlado: o campo acompanha o valor de fora', () => {
    const { rerender } = render(<SeletorData rotulo="Entrega" valor={criarData(2026, 0, 2)} hojeEm={HOJE} />)
    expect(screen.getByRole('textbox')).toHaveValue('02/01/2026')
    rerender(<SeletorData rotulo="Entrega" valor={criarData(2026, 4, 20)} hojeEm={HOJE} />)
    expect(screen.getByRole('textbox')).toHaveValue('20/05/2026')
  })

  it('sem violações no axe, fechado e com o calendário aberto', async () => {
    const { container } = render(<SeletorData rotulo="Entrega" ajuda="Dias úteis." hojeEm={HOJE} />)
    expect(await axe(container)).toHaveNoViolations()
    await abrir()
    expect(await axe(document.body)).toHaveNoViolations()
  })
})
