import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '../../testes/axe'
import { Switch } from './Switch'

describe('Switch', () => {
  it('tem papel switch, nome fixo e o estado em aria-checked', () => {
    render(<Switch descricao="Avisos de pedido por e-mail">Notificações</Switch>)
    const chave = screen.getByRole('switch', { name: 'Notificações' })
    expect(chave).toHaveAttribute('aria-checked', 'false')
    expect(chave).toHaveAccessibleDescription('Avisos de pedido por e-mail')
  })

  it('Espaço e Enter alternam; clicar no texto também', async () => {
    const aoMudar = vi.fn<(v: boolean) => void>()
    render(<Switch aoMudar={aoMudar}>Modo escuro</Switch>)
    const chave = screen.getByRole('switch')
    await userEvent.tab()
    expect(chave).toHaveFocus()
    await userEvent.keyboard(' ')
    expect(chave).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{Enter}')
    expect(chave).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(screen.getByText('Modo escuro'))
    expect(chave).toHaveAttribute('aria-checked', 'true')
    expect(aoMudar.mock.calls).toEqual([[true], [false], [true]])
  })

  it('controlado não muda sozinho; desabilitado não muda nem recebe foco', async () => {
    const aoMudar = vi.fn<(v: boolean) => void>()
    render(
      <>
        <Switch marcado={false} aoMudar={aoMudar}>
          Controlado
        </Switch>
        <Switch disabled>Travado</Switch>
      </>,
    )
    await userEvent.click(screen.getByRole('switch', { name: 'Controlado' }))
    expect(aoMudar).toHaveBeenCalledWith(true)
    expect(screen.getByRole('switch', { name: 'Controlado' })).toHaveAttribute('aria-checked', 'false')
    await userEvent.tab()
    await userEvent.tab()
    expect(screen.getByRole('switch', { name: 'Travado' })).not.toHaveFocus()
  })

  it('ref como prop (React 19) chega no botão', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Switch ref={ref}>Wi-Fi</Switch>)
    expect(ref.current).toBe(screen.getByRole('switch'))
  })

  it('sem violações no axe, ligado e desligado', async () => {
    const { container } = render(
      <>
        <Switch marcadoPadrao>Ligado</Switch>
        <Switch>Desligado</Switch>
      </>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
