import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axePagina } from '../testes/axe'
import { App } from './App'
import { PAGINAS } from './rota'
import { GuiaRapido } from './ui/GuiaRapido'

function irPara(id: string) {
  act(() => {
    location.hash = `#/${id}`
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
}

afterEach(() => {
  history.replaceState(null, '', '/')
  delete document.documentElement.dataset.tema
})

describe('guia "Teste em 1 minuto"', () => {
  it('diz o que fazer e o que reparar', () => {
    render(<GuiaRapido aoFechar={() => {}} />)
    expect(screen.getByRole('heading', { name: 'Teste em 1 minuto' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getByText(/Repare:/)).toBeInTheDocument()
  })

  it('"Entendi" e o × fecham', async () => {
    const aoFechar = vi.fn<() => void>()
    render(<GuiaRapido aoFechar={aoFechar} />)
    await userEvent.click(screen.getByRole('button', { name: 'Entendi' }))
    await userEvent.click(screen.getByRole('button', { name: 'Fechar o guia' }))
    expect(aoFechar).toHaveBeenCalledTimes(2)
  })

  it('fechado fica lembrado, e "Como testar" abre de novo', async () => {
    const { unmount } = render(<App />)
    await userEvent.click(screen.getByRole('button', { name: 'Entendi' }))
    expect(localStorage.getItem('componentes-acessiveis:guia-fechado')).toBe('1')
    unmount()
    render(<App />)
    expect(screen.queryByRole('heading', { name: 'Teste em 1 minuto' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Como testar' }))
    expect(screen.getByRole('heading', { name: 'Teste em 1 minuto' })).toBeInTheDocument()
  })
})

describe('documentação', () => {
  it('trocar de página muda o título da aba e leva o foco pro <h1> novo', () => {
    render(<App />)
    irPara('menu')
    const titulo = screen.getByRole('heading', { level: 1, name: 'Menu suspenso' })
    expect(titulo).toHaveFocus()
    expect(document.title).toBe('Menu suspenso | Trama')
    const nav = screen.getByRole('navigation', { name: 'Documentação' })
    expect(within(nav).getByRole('link', { name: 'Menu suspenso' })).toHaveAttribute('aria-current', 'page')
  })

  it('o tema escolhido no menu vai pro <html> e fica salvo', async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: /^Tema/ }))
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Escuro' }))
    expect(document.documentElement.dataset.tema).toBe('escuro')
    expect(localStorage.getItem('componentes-acessiveis:tema')).toBe('escuro')
    expect(screen.getByRole('button', { name: 'Tema: Escuro' })).toHaveFocus()
  })

  it('o link do autor aponta pro site do João', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: /por João Paulo/ })).toHaveAttribute('href', 'https://joaopaulo.omniahub.com.br')
  })

  // A página inteira, com landmarks: aqui a regra "region" do axe fica ligada.
  it.each(PAGINAS.map((p) => [p.nome, p.id]))('página %s sem violações no axe', async (_, id) => {
    render(<App />)
    irPara(id)
    expect(await axePagina(document.body)).toHaveNoViolations()
  })
})
