import { createContext, use, useEffect, useId, useRef, type ComponentPropsWithRef, type ReactNode, type RefObject } from 'react'
import { useControlavel } from '../util/controlavel'
import { juntarRefs } from '../util/dom'
import type { Lado } from '../util/posicionar'
import { useFlutuante } from '../util/useFlutuante'
import './Tooltip.css'

// Padrão APG "Tooltip": https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
// e WCAG 1.4.13 (conteúdo no hover ou foco): o tooltip precisa ser
//   - dispensável: Esc fecha sem tirar o foco nem o mouse do lugar;
//   - "passável": dá pra levar o mouse até ele sem ele sumir;
//   - persistente: fica enquanto o mouse ou o foco estiverem ali.
//
// Tooltip descreve, não nomeia. Botão só com ícone continua precisando de aria-label.
// E nada interativo dentro dele: pra isso existe popover ou modal.

interface Contexto {
  aberto: boolean
  definirAberto: (aberto: boolean) => void
  agendar: (aberto: boolean, atraso: number) => void
  gatilho: RefObject<HTMLButtonElement | null>
  idConteudo: string
  atraso: number
  lado: Lado
}

const ContextoTooltip = createContext<Contexto | null>(null)

function useTooltip(peca: string) {
  const ctx = use(ContextoTooltip)
  if (!ctx) throw new Error(`<Tooltip.${peca}> precisa estar dentro de <Tooltip>.`)
  return ctx
}

export interface PropsTooltip {
  aberto?: boolean
  abertoPadrao?: boolean
  aoMudarAberto?: (aberto: boolean) => void
  /** Espera antes de abrir com o mouse, em ms. No foco abre na hora. */
  atraso?: number
  /** Lado preferido. Se não couber, vai pro oposto. */
  lado?: Lado
  children: ReactNode
}

// Tempo pra o mouse sair do gatilho e chegar no tooltip sem ele fechar no caminho.
const TOLERANCIA_SAIDA = 120

function TooltipRaiz({ aberto, abertoPadrao = false, aoMudarAberto, atraso = 400, lado = 'cima', children }: PropsTooltip) {
  const [estaAberto, definirAberto] = useControlavel(aberto, abertoPadrao, aoMudarAberto)
  const gatilho = useRef<HTMLButtonElement>(null)
  const relogio = useRef(0)
  const id = useId()

  useEffect(() => () => window.clearTimeout(relogio.current), [])

  const ctx: Contexto = {
    aberto: estaAberto,
    definirAberto(a) {
      window.clearTimeout(relogio.current)
      definirAberto(a)
    },
    agendar(a, espera) {
      window.clearTimeout(relogio.current)
      relogio.current = window.setTimeout(() => definirAberto(a), espera)
    },
    gatilho,
    idConteudo: `${id}tooltip`,
    atraso,
    lado,
  }

  return <ContextoTooltip value={ctx}>{children}</ContextoTooltip>
}

function focoVisivel(el: Element) {
  try {
    return el.matches(':focus-visible')
  } catch {
    return true // navegador sem suporte ao seletor: melhor mostrar do que esconder
  }
}

function Gatilho({ ref, onPointerEnter, onPointerLeave, onPointerDown, onFocus, onBlur, ...props }: ComponentPropsWithRef<'button'>) {
  const { aberto, definirAberto, agendar, gatilho, idConteudo, atraso } = useTooltip('Gatilho')

  // Esc fecha só o tooltip, esteja o foco onde estiver (ele pode ter aberto pelo mouse).
  // Ouvinte no document em fase de captura: roda antes do ouvinte do modal em volta, então o
  // primeiro Esc fecha o tooltip e só o segundo fecha o modal.
  useEffect(() => {
    if (!aberto) return
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key !== 'Escape') return
      evento.preventDefault()
      evento.stopPropagation()
      definirAberto(false)
    }
    document.addEventListener('keydown', aoTeclar, true)
    return () => document.removeEventListener('keydown', aoTeclar, true)
  }, [aberto, definirAberto])

  return (
    <button
      type="button"
      ref={juntarRefs(gatilho, ref)}
      aria-describedby={idConteudo}
      {...props}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        // No toque não existe "passar por cima": quem abre é o foco.
        if (e.pointerType === 'mouse') agendar(true, atraso)
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e)
        if (e.pointerType === 'mouse' && document.activeElement !== e.currentTarget) agendar(false, TOLERANCIA_SAIDA)
      }}
      onPointerDown={(e) => {
        onPointerDown?.(e)
        // Clicou: a pessoa já sabe o que o botão faz.
        definirAberto(false)
      }}
      onFocus={(e) => {
        onFocus?.(e)
        // Só foco por teclado. Foco que veio de clique já fechou no pointerdown.
        if (focoVisivel(e.currentTarget)) definirAberto(true)
      }}
      onBlur={(e) => {
        onBlur?.(e)
        definirAberto(false)
      }}
    />
  )
}

function Conteudo({
  className,
  ref,
  children,
  onPointerEnter,
  onPointerLeave,
  ...props
}: Omit<ComponentPropsWithRef<'div'>, 'role' | 'id'>) {
  const { aberto, agendar, gatilho, idConteudo, lado } = useTooltip('Conteudo')
  const caixa = useRef<HTMLDivElement>(null)
  useFlutuante(gatilho, caixa, { aberto, lado, alinhamento: 'centro', distancia: 10 })

  // Fica sempre no DOM (só escondido): aria-describedby precisa achar o texto já no momento do foco.
  // Não vai pra portal: dentro de um modal, um portal no <body> ficaria inerte e o mouse não chegaria nele.
  // position: fixed já escapa do overflow: hidden do pai.
  return (
    <div
      role="tooltip"
      id={idConteudo}
      ref={juntarRefs(caixa, ref)}
      hidden={!aberto}
      className={['tr-tooltip', className].filter(Boolean).join(' ')}
      onPointerEnter={(e) => {
        onPointerEnter?.(e)
        if (aberto) agendar(true, 0)
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e)
        if (document.activeElement !== gatilho.current) agendar(false, TOLERANCIA_SAIDA)
      }}
      {...props}
    >
      {children}
    </div>
  )
}

export const Tooltip = Object.assign(TooltipRaiz, { Gatilho, Conteudo })
