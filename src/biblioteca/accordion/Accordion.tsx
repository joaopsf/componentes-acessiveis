import { createContext, use, useId, type ComponentPropsWithRef, type KeyboardEvent, type Ref } from 'react'
import { useControlavel } from '../util/controlavel'
import './Accordion.css'

// Padrão APG "Accordion": https://www.w3.org/WAI/ARIA/apg/patterns/accordion/
// Cada cabeçalho é um <button> dentro de um heading de verdade: quem navega por títulos no leitor
// de tela (atalho H) encontra as seções, e o botão anuncia aberto/fechado com aria-expanded.

type Tipo = 'unico' | 'multiplo'

interface Contexto {
  abertos: string[]
  alternar: (valor: string) => void
  tipo: Tipo
  recolhivel: boolean
  nivel: 2 | 3 | 4 | 5 | 6
}

const ContextoAccordion = createContext<Contexto | null>(null)
const ContextoItem = createContext<{ valor: string; idBotao: string; idPainel: string; aberto: boolean; desabilitado: boolean } | null>(
  null,
)

function useAccordion(peca: string) {
  const ctx = use(ContextoAccordion)
  if (!ctx) throw new Error(`<Accordion.${peca}> precisa estar dentro de <Accordion>.`)
  return ctx
}

function useItem(peca: string) {
  const ctx = use(ContextoItem)
  if (!ctx) throw new Error(`<Accordion.${peca}> precisa estar dentro de <Accordion.Item>.`)
  return ctx
}

export interface PropsAccordion extends Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'defaultValue'> {
  /** "unico": abrir um fecha o outro. "multiplo": cada um abre e fecha sozinho. */
  tipo?: Tipo
  /** Lista dos itens abertos (controlado). */
  valor?: string[]
  valorPadrao?: string[]
  aoMudar?: (abertos: string[]) => void
  /** No modo único, deixa fechar o item aberto e ficar com todos fechados. */
  recolhivel?: boolean
  /** Nível do heading de cada cabeçalho. Escolha o que encaixa na hierarquia da página. */
  nivel?: 2 | 3 | 4 | 5 | 6
}

function AccordionRaiz({
  tipo = 'unico',
  valor,
  valorPadrao = [],
  aoMudar,
  recolhivel = true,
  nivel = 3,
  className,
  onKeyDown,
  ...props
}: PropsAccordion) {
  const [abertos, definir] = useControlavel(valor, valorPadrao, aoMudar)

  function alternar(item: string) {
    const aberto = abertos.includes(item)
    if (tipo === 'multiplo') return definir(aberto ? abertos.filter((v) => v !== item) : [...abertos, item])
    if (aberto) return recolhivel ? definir([]) : undefined
    definir([item])
  }

  // Setas, Home e End entre os cabeçalhos (opcional no APG, mas ajuda em lista longa).
  function aoTeclar(evento: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(evento)
    if (evento.defaultPrevented) return
    const alvo = evento.target as HTMLElement
    if (!alvo.matches('.tr-accordion-botao')) return
    // Só os cabeçalhos deste accordion, não os de um accordion aninhado num painel.
    const botoes = Array.from(evento.currentTarget.querySelectorAll<HTMLButtonElement>('.tr-accordion-botao:not(:disabled)')).filter(
      (b) => b.closest('.tr-accordion') === evento.currentTarget,
    )
    const i = botoes.indexOf(alvo as HTMLButtonElement)
    if (i < 0) return
    const destino = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: botoes.length - 1 }[evento.key]
    if (destino === undefined) return
    evento.preventDefault()
    botoes[(destino + botoes.length) % botoes.length]?.focus()
  }

  return (
    <ContextoAccordion value={{ abertos, alternar, tipo, recolhivel, nivel }}>
      {/* Delegação: um ouvinte de teclado no contêiner, que só age quando o foco está num cabeçalho. */}
      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div className={['tr-accordion', className].filter(Boolean).join(' ')} onKeyDown={aoTeclar} {...props} />
    </ContextoAccordion>
  )
}

export interface PropsItem extends ComponentPropsWithRef<'div'> {
  valor: string
  desabilitado?: boolean
}

function Item({ valor, desabilitado = false, className, ...props }: PropsItem) {
  const { abertos } = useAccordion('Item')
  const id = useId()
  const aberto = abertos.includes(valor)
  return (
    <ContextoItem value={{ valor, idBotao: `${id}botao`, idPainel: `${id}painel`, aberto, desabilitado }}>
      <div className={['tr-accordion-item', className].filter(Boolean).join(' ')} data-aberto={aberto || undefined} {...props} />
    </ContextoItem>
  )
}

function Cabecalho({ className, children, onClick, ...props }: ComponentPropsWithRef<'button'>) {
  const { alternar, tipo, recolhivel, nivel } = useAccordion('Cabecalho')
  const { valor, idBotao, idPainel, aberto, desabilitado } = useItem('Cabecalho')
  const Titulo = `h${nivel}` as const
  // No modo único sem recolher, o item aberto não fecha: o APG pede aria-disabled pra avisar isso.
  const travado = tipo === 'unico' && !recolhivel && aberto
  return (
    <Titulo className="tr-accordion-titulo">
      <button
        type="button"
        id={idBotao}
        aria-expanded={aberto}
        aria-controls={idPainel}
        aria-disabled={travado || undefined}
        disabled={desabilitado}
        className={['tr-accordion-botao', className].filter(Boolean).join(' ')}
        onClick={(e) => {
          onClick?.(e)
          if (!e.defaultPrevented && !travado) alternar(valor)
        }}
        {...props}
      >
        <span className="tr-accordion-texto">{children}</span>
        <svg className="tr-accordion-seta" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </Titulo>
  )
}

// <section> com nome (aria-labelledby) vira landmark "region". Em accordion com muitos itens
// (mais de 6, diz o APG) isso polui a lista de landmarks: aí passe `comoRegiao={false}`.
function Painel({ className, comoRegiao = true, ...props }: ComponentPropsWithRef<'div'> & { comoRegiao?: boolean }) {
  const { idBotao, idPainel, aberto } = useItem('Painel')
  const comum = { id: idPainel, hidden: !aberto, className: ['tr-accordion-painel', className].filter(Boolean).join(' ') }
  if (!comoRegiao) return <div {...comum} {...props} />
  const { ref, ...resto } = props
  return <section {...comum} aria-labelledby={idBotao} ref={ref as Ref<HTMLElement>} {...resto} />
}

export const Accordion = Object.assign(AccordionRaiz, { Item, Cabecalho, Painel })
