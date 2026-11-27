import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from '../../testes/axe'
import { Modal } from '../modal/Modal'
import { Tooltip } from './Tooltip'

function Exemplo() {
  return (
    <>
      <button type="button">Antes</button>
      <Tooltip atraso={300}>
        <Tooltip.Gatilho aria-label="Copiar link">⧉</Tooltip.Gatilho>
        <Tooltip.Conteudo>Copia o endereço pra área de transferência</Tooltip.Conteudo>
      </Tooltip>
    </>
  )
}

const botao = () => screen.getByRole('button', { name: 'Copiar link' })
const dica = () => screen.queryByRole('tooltip')

describe('Tooltip', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())
  const usuario = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

  it('é descrição do botão desde o começo, mesmo escondido', () => {
    render(<Exemplo />)
    expect(botao()).toHaveAccessibleDescription('Copia o endereço pra área de transferência')
    expect(dica()).not.toBeInTheDocument()
  })

  it('foco pelo teclado mostra na hora; sair do botão esconde', async () => {
    render(<Exemplo />)
    await usuario().tab()
    await usuario().tab()
    expect(botao()).toHaveFocus()
    expect(dica()).toBeVisible()
    await usuario().tab({ shift: true })
    expect(dica()).not.toBeInTheDocument()
  })

  it('Esc esconde sem tirar o foco do botão', async () => {
    render(<Exemplo />)
    await usuario().tab()
    await usuario().tab()
    await usuario().keyboard('{Escape}')
    expect(dica()).not.toBeInTheDocument()
    expect(botao()).toHaveFocus()
  })

  it('mouse: espera o atraso pra abrir e dá tempo de levar o mouse até o tooltip', async () => {
    render(<Exemplo />)
    fireEvent.pointerEnter(botao(), { pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(250))
    expect(dica()).not.toBeInTheDocument()
    act(() => vi.advanceTimersByTime(60))
    const tooltip = screen.getByRole('tooltip')

    // Sai do botão e entra no tooltip antes da tolerância: continua aberto.
    fireEvent.pointerLeave(botao(), { pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(50))
    fireEvent.pointerEnter(tooltip, { pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(1000))
    expect(dica()).toBeInTheDocument()

    fireEvent.pointerLeave(tooltip, { pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(200))
    expect(dica()).not.toBeInTheDocument()
  })

  it('dentro de um modal, o primeiro Esc fecha só o tooltip', async () => {
    render(
      <Modal abertoPadrao>
        <Modal.Conteudo>
          <Modal.Titulo>Compartilhar</Modal.Titulo>
          <Exemplo />
        </Modal.Conteudo>
      </Modal>,
    )
    await usuario().tab()
    expect(botao()).toHaveFocus()
    expect(dica()).toBeInTheDocument()
    await usuario().keyboard('{Escape}')
    expect(dica()).not.toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await usuario().keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sem violações no axe, aberto', async () => {
    vi.useRealTimers()
    const { container } = render(<Exemplo />)
    await userEvent.tab()
    await userEvent.tab()
    expect(await axe(container)).toHaveNoViolations()
  })
})
