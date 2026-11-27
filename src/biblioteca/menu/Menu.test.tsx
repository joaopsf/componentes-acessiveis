import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '../../testes/axe'
import { Modal } from '../modal/Modal'
import { Menu } from './Menu'

function Exemplo({ aoSelecionar = () => {} }: { aoSelecionar?: (acao: string) => void }) {
  return (
    <>
      <Menu>
        <Menu.Gatilho>Ações</Menu.Gatilho>
        <Menu.Lista>
          <Menu.Item aoSelecionar={() => aoSelecionar('editar')}>Editar</Menu.Item>
          <Menu.Item aoSelecionar={() => aoSelecionar('duplicar')}>Duplicar</Menu.Item>
          <Menu.Item aoSelecionar={() => aoSelecionar('exportar')}>Exportar</Menu.Item>
          <Menu.Item desabilitado aoSelecionar={() => aoSelecionar('arquivar')}>
            Arquivar
          </Menu.Item>
          <Menu.Separador />
          <Menu.Item aoSelecionar={() => aoSelecionar('excluir')}>Excluir</Menu.Item>
        </Menu.Lista>
      </Menu>
      <button type="button">Outro botão</button>
    </>
  )
}

const gatilho = () => screen.getByRole('button', { name: 'Ações' })
const item = (nome: string) => screen.getByRole('menuitem', { name: nome })

describe('Menu', () => {
  it('Enter abre e foca o primeiro item; aria-expanded acompanha', async () => {
    render(<Exemplo />)
    expect(gatilho()).toHaveAttribute('aria-haspopup', 'menu')
    expect(gatilho()).toHaveAttribute('aria-expanded', 'false')
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByRole('menu', { name: 'Ações' })).toBeInTheDocument()
    expect(gatilho()).toHaveAttribute('aria-expanded', 'true')
    expect(item('Editar')).toHaveFocus()
  })

  it('seta pra cima no botão abre focando o último', async () => {
    render(<Exemplo />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowUp}')
    expect(item('Excluir')).toHaveFocus()
  })

  it('setas andam e dão a volta, Home e End vão pras pontas, item desabilitado é focável', async () => {
    render(<Exemplo />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(item('Arquivar')).toHaveFocus()
    expect(item('Arquivar')).toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(item('Editar')).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    expect(item('Excluir')).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(item('Editar')).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(item('Excluir')).toHaveFocus()
  })

  it('typeahead: "e" passa pelos itens com E; "ex" vai direto pro Exportar', async () => {
    render(<Exemplo />)
    await userEvent.click(gatilho())
    expect(item('Editar')).toHaveFocus()
    await userEvent.keyboard('e')
    expect(item('Exportar')).toHaveFocus()
    await userEvent.keyboard('e')
    expect(item('Excluir')).toHaveFocus()
    await userEvent.keyboard('e')
    expect(item('Editar')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}') // sai do Editar
    await new Promise((r) => setTimeout(r, 550)) // a busca zera depois de meio segundo parado
    await userEvent.keyboard('ex')
    expect(item('Exportar')).toHaveFocus()
  })

  it('Enter executa e fecha devolvendo o foco; item desabilitado não executa', async () => {
    const aoSelecionar = vi.fn<(acao: string) => void>()
    render(<Exemplo aoSelecionar={aoSelecionar} />)
    await userEvent.click(gatilho())
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(aoSelecionar).toHaveBeenCalledWith('duplicar')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(gatilho()).toHaveFocus()

    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard('{End}{ArrowUp}{Enter}')
    expect(aoSelecionar).not.toHaveBeenCalledWith('arquivar')
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('Esc e Tab fecham e devolvem o foco pro botão', async () => {
    render(<Exemplo />)
    await userEvent.click(gatilho())
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(gatilho()).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.tab()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(gatilho()).toHaveFocus()
  })

  it('clicar fora fecha sem roubar o foco', async () => {
    render(<Exemplo />)
    await userEvent.click(gatilho())
    await userEvent.click(screen.getByRole('button', { name: 'Outro botão' }))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Outro botão' })).toHaveFocus()
  })

  it('dentro de um modal, Esc fecha só o menu', async () => {
    render(
      <Modal abertoPadrao>
        <Modal.Conteudo>
          <Modal.Titulo>Arquivo</Modal.Titulo>
          <Exemplo />
        </Modal.Conteudo>
      </Modal>,
    )
    await userEvent.click(gatilho())
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Arquivo' })).toBeInTheDocument()
    expect(gatilho()).toHaveFocus()
  })

  it('sem violações no axe, aberto', async () => {
    render(<Exemplo />)
    await userEvent.click(gatilho())
    expect(await axe(document.body)).toHaveNoViolations()
  })
})
