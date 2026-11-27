import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { useControlavel } from '../util/controlavel'
import { juntarRefs } from '../util/dom'
import { Portal } from '../util/Portal'
import type { Alinhamento, Lado } from '../util/posicionar'
import { proximoPorTexto } from '../util/typeahead'
import { useCliqueFora } from '../util/useCliqueFora'
import { useFlutuante } from '../util/useFlutuante'
import './Menu.css'

// Padrão APG "Menu Button": https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
// Menu é pra ações (Editar, Duplicar, Excluir). Pra escolher um valor de formulário o certo é
// listbox/combobox, que o leitor de tela anuncia de outro jeito.

type FocoAoAbrir = 'primeiro' | 'ultimo'

interface Contexto {
  aberto: boolean
  abrir: (foco: FocoAoAbrir) => void
  fechar: (devolverFoco: boolean) => void
  focoAoAbrir: FocoAoAbrir
  gatilho: RefObject<HTMLButtonElement | null>
  lista: RefObject<HTMLDivElement | null>
  idGatilho: string
  idLista: string
}

const ContextoMenu = createContext<Contexto | null>(null)

function useMenu(peca: string) {
  const ctx = use(ContextoMenu)
  if (!ctx) throw new Error(`<Menu.${peca}> precisa estar dentro de <Menu>.`)
  return ctx
}

export interface PropsMenu {
  aberto?: boolean
  abertoPadrao?: boolean
  aoMudarAberto?: (aberto: boolean) => void
  children: ReactNode
}

function MenuRaiz({ aberto, abertoPadrao = false, aoMudarAberto, children }: PropsMenu) {
  const [estaAberto, definirAberto] = useControlavel(aberto, abertoPadrao, aoMudarAberto)
  const [focoAoAbrir, setFocoAoAbrir] = useState<FocoAoAbrir>('primeiro')
  const gatilho = useRef<HTMLButtonElement>(null)
  const lista = useRef<HTMLDivElement>(null)
  const id = useId()

  const ctx: Contexto = {
    aberto: estaAberto,
    abrir(foco) {
      setFocoAoAbrir(foco)
      definirAberto(true)
    },
    fechar(devolverFoco) {
      definirAberto(false)
      if (devolverFoco) gatilho.current?.focus()
    },
    focoAoAbrir,
    gatilho,
    lista,
    idGatilho: `${id}gatilho`,
    idLista: `${id}lista`,
  }

  useCliqueFora([gatilho, lista], estaAberto, () => ctx.fechar(false))

  return <ContextoMenu value={ctx}>{children}</ContextoMenu>
}

function Gatilho({ ref, onClick, onKeyDown, ...props }: ComponentPropsWithRef<'button'>) {
  const { aberto, abrir, fechar, gatilho, idGatilho, idLista } = useMenu('Gatilho')
  return (
    <button
      type="button"
      id={idGatilho}
      aria-haspopup="menu"
      aria-expanded={aberto}
      aria-controls={aberto ? idLista : undefined}
      ref={juntarRefs(gatilho, ref)}
      {...props}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (aberto) fechar(false)
        else abrir('primeiro')
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented) return
        if (e.key === 'ArrowDown') {
          e.preventDefault()
          abrir('primeiro')
        } else if (e.key === 'ArrowUp') {
          e.preventDefault()
          abrir('ultimo')
        }
      }}
    />
  )
}

export interface PropsLista extends Omit<ComponentPropsWithRef<'div'>, 'role'> {
  lado?: Lado
  alinhamento?: Alinhamento
}

function Lista(props: PropsLista) {
  const { aberto } = useMenu('Lista')
  if (!aberto) return null
  return <ListaAberta {...props} />
}

const SELETOR_ITEM = '[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"]'

function ListaAberta({ lado = 'baixo', alinhamento = 'inicio', className, style, ref, onKeyDown, ...props }: PropsLista) {
  const { fechar, focoAoAbrir, gatilho, lista, idGatilho, idLista } = useMenu('Lista')
  useFlutuante(gatilho, lista, { aberto: true, lado, alinhamento, distancia: 6 })
  const busca = useRef({ texto: '', relogio: 0 })

  const itens = () => Array.from(lista.current?.querySelectorAll<HTMLElement>(SELETOR_ITEM) ?? [])

  useLayoutEffect(() => {
    const todos = itens()
    const alvo = focoAoAbrir === 'ultimo' ? todos.at(-1) : todos[0]
    alvo?.focus()
    const relogio = busca.current
    return () => window.clearTimeout(relogio.relogio)
    // Só na abertura.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function aoTeclar(evento: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(evento)
    if (evento.defaultPrevented) return
    const todos = itens()
    const i = todos.indexOf(document.activeElement as HTMLElement)
    const focar = (n: number) => todos[(n + todos.length) % todos.length]?.focus()

    switch (evento.key) {
      case 'ArrowDown':
        evento.preventDefault()
        return focar(i + 1)
      case 'ArrowUp':
        evento.preventDefault()
        return focar(i - 1)
      case 'Home':
      case 'PageUp':
        evento.preventDefault()
        return focar(0)
      case 'End':
      case 'PageDown':
        evento.preventDefault()
        return focar(todos.length - 1)
      case 'Escape':
        evento.preventDefault()
        // Não deixa o Esc subir pro modal que estiver por trás: fecha só o menu.
        evento.stopPropagation()
        return fechar(true)
      case 'Tab':
        // O menu está num portal no fim do <body>. Deixar o Tab seguir levaria o foco pro lugar errado.
        evento.preventDefault()
        return fechar(true)
      case 'Enter':
      case ' ': {
        if (evento.key === ' ' && busca.current.texto) break // espaço no meio de uma busca é parte do texto
        evento.preventDefault()
        ;(document.activeElement as HTMLElement | null)?.click()
        return
      }
    }

    // Typeahead: letras digitadas em sequência (com menos de 500 ms entre elas) formam uma busca.
    if (evento.key.length === 1 && !evento.ctrlKey && !evento.metaKey && !evento.altKey) {
      evento.preventDefault()
      window.clearTimeout(busca.current.relogio)
      busca.current.texto += evento.key
      busca.current.relogio = window.setTimeout(() => {
        busca.current.texto = ''
      }, 500)
      const rotulos = todos.map((el) => el.dataset.textoBusca ?? el.textContent ?? '')
      const achado = proximoPorTexto(rotulos, i, busca.current.texto)
      if (achado >= 0) todos[achado]?.focus()
    }
  }

  return (
    <Portal>
      <div
        role="menu"
        id={idLista}
        aria-labelledby={idGatilho}
        tabIndex={-1}
        className={['tr-menu', className].filter(Boolean).join(' ')}
        style={style}
        ref={juntarRefs(lista, ref)}
        onKeyDown={aoTeclar}
        {...props}
      />
    </Portal>
  )
}

export interface PropsItem extends Omit<ComponentPropsWithRef<'div'>, 'role'> {
  aoSelecionar?: () => void
  /** Desabilitado continua focável (a pessoa descobre que a opção existe), mas não executa. */
  desabilitado?: boolean
  /** Com valor, o item vira menuitemradio: uma opção marcada dentro de um grupo (ex.: tema). */
  marcado?: boolean
  /** Texto usado no typeahead quando o conteúdo tem ícone, atalho ou outra coisa além do nome. */
  textoBusca?: string
}

function Item({
  aoSelecionar,
  desabilitado = false,
  marcado,
  textoBusca,
  className,
  onClick,
  onPointerMove,
  children,
  ...props
}: PropsItem) {
  const { fechar } = useMenu('Item')
  return (
    // O papel é menuitem ou menuitemradio (o linter não enxerga a expressão), e o teclado é tratado
    // uma vez só no role="menu", que sabe qual item está focado.
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events
    <div
      role={marcado === undefined ? 'menuitem' : 'menuitemradio'}
      aria-checked={marcado}
      aria-disabled={desabilitado || undefined}
      tabIndex={-1}
      data-texto-busca={textoBusca}
      className={['tr-menu-item', className].filter(Boolean).join(' ')}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || desabilitado) return
        aoSelecionar?.()
        fechar(true)
      }}
      // Passar o mouse move o foco: teclado e mouse mostram o mesmo item ativo, nunca dois.
      onPointerMove={(e) => {
        onPointerMove?.(e)
        if (document.activeElement !== e.currentTarget) e.currentTarget.focus()
      }}
      {...props}
    >
      {marcado !== undefined && (
        <svg className="tr-menu-marca" viewBox="0 0 24 24" aria-hidden="true">
          {marcado && <path d="M5 12.5l4.5 4.5L19 7.5" />}
        </svg>
      )}
      {children}
    </div>
  )
}

function Separador({ className, ...props }: ComponentPropsWithRef<'hr'>) {
  // <hr> já tem papel separator e é filho válido de role="menu".
  return <hr className={['tr-menu-separador', className].filter(Boolean).join(' ')} {...props} />
}

export const Menu = Object.assign(MenuRaiz, { Gatilho, Lista, Item, Separador })
