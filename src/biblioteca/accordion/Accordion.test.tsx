import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from '../../testes/axe'
import { Accordion, type PropsAccordion } from './Accordion'

function Exemplo(props: Omit<PropsAccordion, 'children'>) {
  return (
    <Accordion {...props}>
      <Accordion.Item valor="prazo">
        <Accordion.Cabecalho>Qual o prazo de entrega?</Accordion.Cabecalho>
        <Accordion.Painel>De 3 a 5 dias úteis.</Accordion.Painel>
      </Accordion.Item>
      <Accordion.Item valor="troca">
        <Accordion.Cabecalho>Posso trocar?</Accordion.Cabecalho>
        <Accordion.Painel>Em até 7 dias.</Accordion.Painel>
      </Accordion.Item>
      <Accordion.Item valor="nota" desabilitado>
        <Accordion.Cabecalho>Nota fiscal</Accordion.Cabecalho>
        <Accordion.Painel>Vai por e-mail.</Accordion.Painel>
      </Accordion.Item>
      <Accordion.Item valor="pix">
        <Accordion.Cabecalho>Aceita Pix?</Accordion.Cabecalho>
        <Accordion.Painel>Sim.</Accordion.Painel>
      </Accordion.Item>
    </Accordion>
  )
}

const cabecalho = (nome: string) => screen.getByRole('button', { name: nome })

describe('Accordion', () => {
  it('cabeçalho é botão dentro de heading, com aria-expanded e painel ligado', async () => {
    render(<Exemplo />)
    expect(screen.getByRole('heading', { level: 3, name: 'Qual o prazo de entrega?' })).toBeInTheDocument()
    const prazo = cabecalho('Qual o prazo de entrega?')
    expect(prazo).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('region')).not.toBeInTheDocument()

    await userEvent.click(prazo)
    expect(prazo).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('region', { name: 'Qual o prazo de entrega?' })).toHaveTextContent('De 3 a 5 dias úteis.')
    expect(prazo).toHaveAttribute('aria-controls', screen.getByRole('region').id)
  })

  it('Enter e Espaço abrem e fecham pelo teclado', async () => {
    render(<Exemplo />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(cabecalho('Qual o prazo de entrega?')).toHaveAttribute('aria-expanded', 'true')
    await userEvent.keyboard(' ')
    expect(cabecalho('Qual o prazo de entrega?')).toHaveAttribute('aria-expanded', 'false')
  })

  it('setas, Home e End andam entre os cabeçalhos e pulam o desabilitado', async () => {
    render(<Exemplo />)
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    expect(cabecalho('Posso trocar?')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(cabecalho('Aceita Pix?')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(cabecalho('Qual o prazo de entrega?')).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(cabecalho('Aceita Pix?')).toHaveFocus()
    await userEvent.keyboard('{Home}{ArrowUp}')
    expect(cabecalho('Aceita Pix?')).toHaveFocus()
  })

  it('modo único: abrir um fecha o outro', async () => {
    const aoMudar = vi.fn<(v: string[]) => void>()
    render(<Exemplo aoMudar={aoMudar} />)
    await userEvent.click(cabecalho('Qual o prazo de entrega?'))
    await userEvent.click(cabecalho('Posso trocar?'))
    expect(cabecalho('Qual o prazo de entrega?')).toHaveAttribute('aria-expanded', 'false')
    expect(aoMudar.mock.calls).toEqual([[['prazo']], [['troca']]])
  })

  it('modo único sem recolher: o aberto avisa que não fecha (aria-disabled)', async () => {
    render(<Exemplo valorPadrao={['prazo']} recolhivel={false} />)
    const prazo = cabecalho('Qual o prazo de entrega?')
    expect(prazo).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(prazo)
    expect(prazo).toHaveAttribute('aria-expanded', 'true')
  })

  it('modo múltiplo: cada um por conta própria', async () => {
    render(<Exemplo tipo="multiplo" />)
    await userEvent.click(cabecalho('Qual o prazo de entrega?'))
    await userEvent.click(cabecalho('Aceita Pix?'))
    expect(screen.getAllByRole('region')).toHaveLength(2)
  })

  it('controlado: abre só quando o valor de fora muda', async () => {
    const aoMudar = vi.fn<(v: string[]) => void>()
    const { rerender } = render(<Exemplo valor={[]} aoMudar={aoMudar} />)
    await userEvent.click(cabecalho('Posso trocar?'))
    expect(aoMudar).toHaveBeenCalledWith(['troca'])
    expect(cabecalho('Posso trocar?')).toHaveAttribute('aria-expanded', 'false')
    rerender(<Exemplo valor={['troca']} aoMudar={aoMudar} />)
    expect(cabecalho('Posso trocar?')).toHaveAttribute('aria-expanded', 'true')
  })

  it('sem violações no axe', async () => {
    const { container } = render(<Exemplo valorPadrao={['troca']} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
