import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from '../../testes/axe'
import { Modal } from '../modal/Modal'
import { ProvedorToast, useToast, type PedidoToast } from './Toast'

function Botao({ pedido, rotulo = 'Disparar' }: { pedido: PedidoToast; rotulo?: string }) {
  const { mostrar } = useToast()
  return (
    <button type="button" onClick={() => mostrar(pedido)}>
      {rotulo}
    </button>
  )
}

const regiao = () => screen.getByRole('region', { name: /Notificações/ })
const avisos = () => within(regiao()).queryAllByRole('listitem')

describe('Toast', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())
  const usuario = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

  it('a região ao vivo já existe antes do primeiro aviso, e erro vai pra região assertiva', async () => {
    render(
      <ProvedorToast>
        <Botao pedido={{ titulo: 'Salvo' }} rotulo="Ok" />
        <Botao pedido={{ titulo: 'Falhou', tipo: 'erro' }} rotulo="Erro" />
      </ProvedorToast>,
    )
    const [assertiva, educada] = regiao().querySelectorAll('ol')
    expect(assertiva).toHaveAttribute('aria-live', 'assertive')
    expect(educada).toHaveAttribute('aria-live', 'polite')
    await usuario().click(screen.getByRole('button', { name: 'Ok' }))
    await usuario().click(screen.getByRole('button', { name: 'Erro' }))
    expect(educada).toHaveTextContent('Aviso: Salvo')
    expect(assertiva).toHaveTextContent('Erro: Falhou')
  })

  it('some sozinho depois do tempo; erro fica até alguém fechar', async () => {
    render(
      <ProvedorToast duracao={3000}>
        <Botao pedido={{ titulo: 'Salvo' }} rotulo="Ok" />
        <Botao pedido={{ titulo: 'Falhou', tipo: 'erro' }} rotulo="Erro" />
      </ProvedorToast>,
    )
    await usuario().click(screen.getByRole('button', { name: 'Ok' }))
    await usuario().click(screen.getByRole('button', { name: 'Erro' }))
    act(() => vi.advanceTimersByTime(60_000))
    expect(avisos()).toHaveLength(1)
    await usuario().click(screen.getByRole('button', { name: 'Fechar aviso: Falhou' }))
    expect(avisos()).toHaveLength(0)
  })

  it('mouse em cima pausa e, ao sair, continua de onde parou (não do zero)', async () => {
    render(
      <ProvedorToast duracao={5000}>
        <Botao pedido={{ titulo: 'Salvo' }} />
      </ProvedorToast>,
    )
    await usuario().click(screen.getByRole('button', { name: 'Disparar' }))
    act(() => vi.advanceTimersByTime(3000))
    fireEvent.pointerEnter(avisos()[0]!)
    act(() => vi.advanceTimersByTime(20_000))
    expect(avisos()).toHaveLength(1)
    fireEvent.pointerLeave(avisos()[0]!)
    act(() => vi.advanceTimersByTime(1900))
    expect(avisos()).toHaveLength(1)
    act(() => vi.advanceTimersByTime(200))
    expect(avisos()).toHaveLength(0)
  })

  it('foco dentro também pausa; F8 leva o foco pros avisos e Esc fecha o focado', async () => {
    render(
      <ProvedorToast duracao={4000}>
        <Botao pedido={{ titulo: 'Arquivo enviado' }} />
      </ProvedorToast>,
    )
    const botao = screen.getByRole('button', { name: 'Disparar' })
    await usuario().click(botao)
    await usuario().keyboard('{F8}')
    const aviso = avisos()[0]!
    expect(aviso).toHaveFocus()
    act(() => vi.advanceTimersByTime(30_000))
    expect(avisos()).toHaveLength(1)
    await usuario().keyboard('{Escape}')
    expect(avisos()).toHaveLength(0)
    // O foco volta pra onde estava antes do F8, em vez de cair no <body>.
    expect(botao).toHaveFocus()
  })

  it('aba em segundo plano pausa', async () => {
    render(
      <ProvedorToast duracao={2000}>
        <Botao pedido={{ titulo: 'Oi' }} />
      </ProvedorToast>,
    )
    await usuario().click(screen.getByRole('button', { name: 'Disparar' }))
    const estado = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    act(() => vi.advanceTimersByTime(10_000))
    expect(avisos()).toHaveLength(1)
    estado.mockReturnValue('visible')
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    act(() => vi.advanceTimersByTime(2100))
    expect(avisos()).toHaveLength(0)
  })

  it('fila: além do limite espera, e entra quando abre vaga', async () => {
    render(
      <ProvedorToast limite={2} duracao={1000}>
        <Botao pedido={{ titulo: 'Novo' }} />
      </ProvedorToast>,
    )
    const botao = screen.getByRole('button', { name: 'Disparar' })
    for (let i = 0; i < 3; i++) await usuario().click(botao)
    expect(avisos()).toHaveLength(2)
    expect(screen.getByText('+1 na fila')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1000))
    expect(avisos()).toHaveLength(1)
    expect(screen.queryByText(/na fila/)).not.toBeInTheDocument()
  })

  it('ação executa e fecha', async () => {
    const desfazer = vi.fn<() => void>()
    render(
      <ProvedorToast>
        <Botao pedido={{ titulo: 'Item excluído', acao: { rotulo: 'Desfazer', aoClicar: desfazer } }} />
      </ProvedorToast>,
    )
    await usuario().click(screen.getByRole('button', { name: 'Disparar' }))
    await usuario().click(screen.getByRole('button', { name: 'Desfazer' }))
    expect(desfazer).toHaveBeenCalledOnce()
    expect(avisos()).toHaveLength(0)
  })

  it('com um modal aberto, a região de avisos continua viva (não fica inerte)', async () => {
    render(
      <ProvedorToast>
        <Modal abertoPadrao>
          <Modal.Conteudo>
            <Modal.Titulo>Editar</Modal.Titulo>
            <Botao pedido={{ titulo: 'Salvo' }} rotulo="Salvar" />
          </Modal.Conteudo>
        </Modal>
      </ProvedorToast>,
    )
    await usuario().click(screen.getByRole('button', { name: 'Salvar' }))
    expect(regiao().closest('[inert]')).toBeNull()
    expect(screen.getByRole('button', { name: 'Fechar aviso: Salvo' })).toBeInTheDocument()
  })

  it('sem violações no axe, com avisos na tela', async () => {
    vi.useRealTimers()
    render(
      <ProvedorToast>
        <Botao pedido={{ titulo: 'Salvo', descricao: 'Tudo certo', acao: { rotulo: 'Ver', aoClicar: () => {} } }} rotulo="Ok" />
        <Botao pedido={{ titulo: 'Falhou', tipo: 'erro' }} rotulo="Erro" />
      </ProvedorToast>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Ok' }))
    await userEvent.click(screen.getByRole('button', { name: 'Erro' }))
    expect(await axe(document.body)).toHaveNoViolations()
  })
})
