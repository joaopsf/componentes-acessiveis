import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '../../testes/axe'
import { Modal } from './Modal'

function Exemplo({ aoMudar }: { aoMudar?: (aberto: boolean) => void }) {
  return (
    <>
      <button type="button">Antes</button>
      <Modal aoMudarAberto={aoMudar}>
        <Modal.Gatilho>Excluir projeto</Modal.Gatilho>
        <Modal.Conteudo>
          <Modal.Titulo>Excluir o projeto?</Modal.Titulo>
          <Modal.Descricao>Não dá pra desfazer.</Modal.Descricao>
          <label>
            Digite o nome <input />
          </label>
          <Modal.Fechar>Cancelar</Modal.Fechar>
          <button type="button">Excluir</button>
        </Modal.Conteudo>
      </Modal>
      <button type="button">Depois</button>
    </>
  )
}

describe('Modal', () => {
  it('abre com nome e descrição e foca o primeiro campo', async () => {
    render(<Exemplo />)
    await userEvent.click(screen.getByRole('button', { name: 'Excluir projeto' }))
    const dialogo = screen.getByRole('dialog', { name: 'Excluir o projeto?' })
    expect(dialogo).toHaveAttribute('aria-modal', 'true')
    expect(dialogo).toHaveAccessibleDescription('Não dá pra desfazer.')
    expect(screen.getByRole('textbox', { name: 'Digite o nome' })).toHaveFocus()
  })

  it('prende o Tab: do último volta pro primeiro e Shift+Tab faz o caminho contrário', async () => {
    render(<Exemplo />)
    await userEvent.click(screen.getByRole('button', { name: 'Excluir projeto' }))
    const campo = screen.getByRole('textbox')
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Excluir' })).toHaveFocus()
    await userEvent.tab()
    expect(campo).toHaveFocus()
    await userEvent.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Excluir' })).toHaveFocus()
  })

  it('Esc fecha e devolve o foco pro botão que abriu', async () => {
    const aoMudar = vi.fn<(aberto: boolean) => void>()
    render(<Exemplo aoMudar={aoMudar} />)
    const gatilho = screen.getByRole('button', { name: 'Excluir projeto' })
    await userEvent.click(gatilho)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(gatilho).toHaveFocus()
    expect(aoMudar).toHaveBeenLastCalledWith(false)
  })

  it('deixa o resto da página inerte e trava a rolagem enquanto está aberto', async () => {
    const { container } = render(<Exemplo />)
    await userEvent.click(screen.getByRole('button', { name: 'Excluir projeto' }))
    expect(container).toHaveAttribute('inert')
    expect(container).toHaveAttribute('aria-hidden', 'true')
    expect(document.documentElement.style.overflow).toBe('hidden')
    // O leitor de tela não enxerga mais os botões de fora.
    expect(screen.queryByRole('button', { name: 'Antes' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(container).not.toHaveAttribute('inert')
    expect(container).not.toHaveAttribute('aria-hidden')
    expect(document.documentElement.style.overflow).toBe('')
    expect(screen.getByRole('button', { name: 'Excluir projeto' })).toHaveFocus()
  })

  it('clicar no fundo fecha; clicar dentro não', async () => {
    render(<Exemplo />)
    await userEvent.click(screen.getByRole('button', { name: 'Excluir projeto' }))
    await userEvent.click(screen.getByText('Não dá pra desfazer.'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.click(document.querySelector('.tr-modal-fundo')!)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('modal dentro de modal: Esc fecha só o de cima e o de baixo continua vivo', async () => {
    render(
      <Modal>
        <Modal.Gatilho>Abrir</Modal.Gatilho>
        <Modal.Conteudo>
          <Modal.Titulo>Primeiro</Modal.Titulo>
          <Modal>
            <Modal.Gatilho>Detalhes</Modal.Gatilho>
            <Modal.Conteudo>
              <Modal.Titulo>Segundo</Modal.Titulo>
              <Modal.Fechar>Ok</Modal.Fechar>
            </Modal.Conteudo>
          </Modal>
        </Modal.Conteudo>
      </Modal>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Abrir' }))
    await userEvent.click(screen.getByRole('button', { name: 'Detalhes' }))
    // Com o segundo aberto, o primeiro também fica inerte.
    expect(screen.getByRole('dialog', { name: 'Segundo' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Primeiro' })).not.toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Segundo' })).not.toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Primeiro' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Detalhes' })).toHaveFocus()
    expect(document.documentElement.style.overflow).toBe('hidden')
  })

  it('controlado: quem manda é o estado de fora', async () => {
    function Controlado() {
      const [aberto, setAberto] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setAberto(true)}>
            Abrir por fora
          </button>
          <p>estado: {aberto ? 'aberto' : 'fechado'}</p>
          <Modal aberto={aberto} aoMudarAberto={setAberto}>
            <Modal.Conteudo>
              <Modal.Titulo>Controlado</Modal.Titulo>
              <Modal.Fechar>Fechar</Modal.Fechar>
            </Modal.Conteudo>
          </Modal>
        </>
      )
    }
    render(<Controlado />)
    await userEvent.click(screen.getByRole('button', { name: 'Abrir por fora' }))
    expect(screen.getByRole('dialog', { name: 'Controlado' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.getByText('estado: fechado')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir por fora' })).toHaveFocus()
  })

  it('sem violações no axe, fechado e aberto', async () => {
    const { container } = render(<Exemplo />)
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'Excluir projeto' }))
    expect(await axe(document.body)).toHaveNoViolations()
  })
})
