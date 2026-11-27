import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '../../testes/axe'
import { Abas, type Ativacao } from './Abas'

function Exemplo({ ativacao, aoMudar, valor }: { ativacao?: Ativacao; aoMudar?: (v: string) => void; valor?: string }) {
  return (
    <Abas valor={valor} valorPadrao={valor === undefined ? 'resumo' : undefined} aoMudar={aoMudar} ativacao={ativacao}>
      <Abas.Lista aria-label="Pedido">
        <Abas.Aba valor="resumo">Resumo</Abas.Aba>
        <Abas.Aba valor="itens">Itens</Abas.Aba>
        <Abas.Aba valor="frete" disabled>
          Frete
        </Abas.Aba>
        <Abas.Aba valor="historico">Histórico</Abas.Aba>
      </Abas.Lista>
      <Abas.Painel valor="resumo">Total R$ 120</Abas.Painel>
      <Abas.Painel valor="itens">3 itens</Abas.Painel>
      <Abas.Painel valor="frete">Sedex</Abas.Painel>
      <Abas.Painel valor="historico">Pago ontem</Abas.Painel>
    </Abas>
  )
}

describe('Abas', () => {
  it('liga aba e painel pelo nome e só a selecionada entra no Tab', async () => {
    render(<Exemplo />)
    const resumo = screen.getByRole('tab', { name: 'Resumo' })
    expect(resumo).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel', { name: 'Resumo' })).toHaveTextContent('Total R$ 120')
    expect(screen.getByRole('tab', { name: 'Itens' })).toHaveAttribute('tabindex', '-1')

    await userEvent.tab()
    expect(resumo).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('tabpanel')).toHaveFocus()
  })

  it('ativação automática: a seta move o foco e já troca o painel, pulando a desabilitada', async () => {
    const aoMudar = vi.fn<(v: string) => void>()
    render(<Exemplo aoMudar={aoMudar} />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Itens' })).toHaveFocus()
    expect(screen.getByRole('tabpanel')).toHaveTextContent('3 itens')
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Histórico' })).toHaveFocus()
    // Dá a volta.
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Resumo' })).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(screen.getByRole('tab', { name: 'Histórico' })).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(screen.getByRole('tab', { name: 'Resumo' })).toHaveFocus()
    expect(aoMudar.mock.calls.map((c) => c[0])).toEqual(['itens', 'historico', 'resumo', 'historico', 'resumo'])
  })

  it('ativação manual: a seta só move o foco; Enter ou Espaço trocam o painel', async () => {
    render(<Exemplo ativacao="manual" />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    const itens = screen.getByRole('tab', { name: 'Itens' })
    expect(itens).toHaveFocus()
    expect(itens).toHaveAttribute('aria-selected', 'false')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Total R$ 120')
    await userEvent.keyboard('{Enter}')
    expect(itens).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('3 itens')
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(screen.getByRole('tab', { name: 'Histórico' })).toHaveFocus()
    await userEvent.keyboard(' ')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Pago ontem')
  })

  it('controlado: sem mudar o valor de fora, nada muda', async () => {
    const aoMudar = vi.fn<(v: string) => void>()
    render(<Exemplo valor="resumo" aoMudar={aoMudar} />)
    await userEvent.click(screen.getByRole('tab', { name: 'Itens' }))
    expect(aoMudar).toHaveBeenCalledWith('itens')
    expect(screen.getByRole('tab', { name: 'Resumo' })).toHaveAttribute('aria-selected', 'true')
  })

  it('vertical usa setas pra cima e pra baixo', async () => {
    render(
      <Abas valorPadrao="a" orientacao="vertical">
        <Abas.Lista aria-label="Config">
          <Abas.Aba valor="a">Conta</Abas.Aba>
          <Abas.Aba valor="b">Senha</Abas.Aba>
        </Abas.Lista>
        <Abas.Painel valor="a">A</Abas.Painel>
        <Abas.Painel valor="b">B</Abas.Painel>
      </Abas>,
    )
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Conta' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('tab', { name: 'Senha' })).toHaveFocus()
  })

  it('sem violações no axe', async () => {
    const { container } = render(<Exemplo />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
