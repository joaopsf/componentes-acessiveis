import { createContext, use, useId, type ComponentPropsWithRef, type KeyboardEvent } from 'react'
import { useControlavel } from '../util/controlavel'
import { idSeguro } from '../util/dom'
import './Abas.css'

// Padrão APG "Tabs": https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
//
// Ativação automática: a seta já troca o painel. Boa quando o painel aparece na hora.
// Ativação manual: a seta só move o foco, Enter ou Espaço troca. Use quando trocar de painel custa
// (busca na API, gráfico pesado): senão cada seta dispara uma carga que a pessoa nem queria ver.

export type Ativacao = 'automatica' | 'manual'
export type Orientacao = 'horizontal' | 'vertical'

interface Contexto {
  valor: string
  selecionar: (valor: string) => void
  ativacao: Ativacao
  orientacao: Orientacao
  base: string
}

const ContextoAbas = createContext<Contexto | null>(null)

function useAbas(peca: string) {
  const ctx = use(ContextoAbas)
  if (!ctx) throw new Error(`<Abas.${peca}> precisa estar dentro de <Abas>.`)
  return ctx
}

export interface PropsAbas extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue'> {
  valor?: string
  valorPadrao?: string
  aoMudar?: (valor: string) => void
  ativacao?: Ativacao
  orientacao?: Orientacao
}

function AbasRaiz({
  valor,
  valorPadrao = '',
  aoMudar,
  ativacao = 'automatica',
  orientacao = 'horizontal',
  className,
  ...props
}: PropsAbas) {
  const [atual, selecionar] = useControlavel(valor, valorPadrao, aoMudar)
  const base = useId()
  return (
    <ContextoAbas value={{ valor: atual, selecionar, ativacao, orientacao, base }}>
      <div className={['tr-abas', className].filter(Boolean).join(' ')} data-orientacao={orientacao} {...props} />
    </ContextoAbas>
  )
}

const idAba = (base: string, valor: string) => `${base}aba-${idSeguro(valor)}`
const idPainel = (base: string, valor: string) => `${base}painel-${idSeguro(valor)}`

function Lista({ className, onKeyDown, ...props }: ComponentPropsWithRef<'div'>) {
  const { ativacao, orientacao, selecionar } = useAbas('Lista')

  function aoTeclar(evento: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(evento)
    if (evento.defaultPrevented) return
    const abas = Array.from(evento.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'))
    const i = abas.indexOf(document.activeElement as HTMLButtonElement)
    if (i < 0) return
    const anterior = orientacao === 'horizontal' ? 'ArrowLeft' : 'ArrowUp'
    const proximo = orientacao === 'horizontal' ? 'ArrowRight' : 'ArrowDown'
    let destino: number
    switch (evento.key) {
      case anterior:
        destino = (i - 1 + abas.length) % abas.length
        break
      case proximo:
        destino = (i + 1) % abas.length
        break
      case 'Home':
        destino = 0
        break
      case 'End':
        destino = abas.length - 1
        break
      default:
        return
    }
    evento.preventDefault()
    const aba = abas[destino]
    if (!aba) return
    aba.focus()
    if (ativacao === 'automatica' && aba.dataset.valor) selecionar(aba.dataset.valor)
  }

  return (
    // A lista não recebe foco: com tabindex móvel quem entra no Tab é a aba selecionada.
    // oxlint-disable-next-line jsx-a11y/interactive-supports-focus
    <div
      role="tablist"
      aria-orientation={orientacao}
      className={['tr-abas-lista', className].filter(Boolean).join(' ')}
      onKeyDown={aoTeclar}
      {...props}
    />
  )
}

export interface PropsAba extends Omit<ComponentPropsWithRef<'button'>, 'value'> {
  valor: string
}

function Aba({ valor, className, onClick, ...props }: PropsAba) {
  const { valor: atual, selecionar, base } = useAbas('Aba')
  const selecionada = atual === valor
  return (
    <button
      type="button"
      role="tab"
      id={idAba(base, valor)}
      aria-selected={selecionada}
      aria-controls={idPainel(base, valor)}
      // Tabindex móvel: só a aba selecionada entra na ordem do Tab. As outras são alcançadas pelas setas.
      tabIndex={selecionada ? 0 : -1}
      data-valor={valor}
      className={['tr-abas-aba', className].filter(Boolean).join(' ')}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) selecionar(valor)
      }}
      {...props}
    />
  )
}

export interface PropsPainel extends ComponentPropsWithRef<'div'> {
  valor: string
  /** Mantém o painel montado (só escondido) quando não está ativo. Útil pra não perder o estado de um formulário. */
  manterMontado?: boolean
}

function Painel({ valor, manterMontado = false, className, children, ...props }: PropsPainel) {
  const { valor: atual, base } = useAbas('Painel')
  const ativo = atual === valor
  return (
    <div
      role="tabpanel"
      id={idPainel(base, valor)}
      aria-labelledby={idAba(base, valor)}
      hidden={!ativo}
      // O painel entra no Tab: quem usa leitor de tela chega no conteúdo mesmo se não houver nada focável dentro.
      tabIndex={0}
      className={['tr-abas-painel', 'tr-foco', className].filter(Boolean).join(' ')}
      {...props}
    >
      {ativo || manterMontado ? children : null}
    </div>
  )
}

export const Abas = Object.assign(AbasRaiz, { Lista, Aba, Painel })
