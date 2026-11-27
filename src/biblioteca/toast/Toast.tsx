import { createContext, use, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ATRIBUTO_SEMPRE_VIVO } from '../util/camadas'
import { Portal } from '../util/Portal'
import { adicionar, duracaoPadrao, filaVazia, remover, type Fila, type TipoToast, type Toast } from './fila'
import './Toast.css'

// Não existe padrão APG específico pra toast. O que vale aqui:
// - região ao vivo (aria-live) que já existe na página ANTES do primeiro aviso, senão o leitor de tela não anuncia;
// - erro numa região "assertive" (interrompe), o resto em "polite" (espera a pessoa parar);
// - o tempo pausa com mouse em cima, foco dentro ou aba em segundo plano (WCAG 2.2.1 e 2.2.2);
// - F8 leva o foco pros avisos, pra quem usa teclado conseguir chegar no botão de ação.

export interface PedidoToast {
  titulo: string
  descricao?: string
  tipo?: TipoToast
  duracao?: number
  chave?: string
  acao?: { rotulo: string; aoClicar: () => void }
}

interface Api {
  mostrar: (pedido: PedidoToast) => string
  fechar: (id: string) => void
}

const ContextoToast = createContext<Api | null>(null)

export function useToast() {
  const api = use(ContextoToast)
  if (!api) throw new Error('useToast() precisa de um <ProvedorToast> acima.')
  return api
}

export interface PropsProvedorToast {
  children: ReactNode
  /** Quantos aparecem ao mesmo tempo. O resto espera na fila. */
  limite?: number
  /** Tempo padrão de um toast, em ms. */
  duracao?: number
  /** Tecla que leva o foco até os avisos. */
  atalho?: string
}

let contador = 0

export function ProvedorToast({ children, limite = 3, duracao = 6000, atalho = 'F8' }: PropsProvedorToast) {
  const [fila, setFila] = useState<Fila>(filaVazia)
  const [sobre, setSobre] = useState(false)
  const [focoDentro, setFocoDentro] = useState(false)
  const [abaOculta, setAbaOculta] = useState(false)
  const regiao = useRef<HTMLElement>(null)
  // Quem estava focado antes do F8, pra devolver o foco quando o último aviso fechar.
  const antes = useRef<HTMLElement | null>(null)

  const fechar = useCallback((id: string) => setFila((f) => remover(f, id, limite)), [limite])

  const mostrar = useCallback(
    (pedido: PedidoToast) => {
      const id = `tr-toast-${++contador}`
      const tipo = pedido.tipo ?? 'info'
      const toast: Toast = {
        id,
        titulo: pedido.titulo,
        descricao: pedido.descricao,
        tipo,
        chave: pedido.chave,
        acao: pedido.acao,
        duracao: pedido.duracao ?? duracaoPadrao(tipo, Boolean(pedido.acao), duracao),
        versao: 0,
      }
      setFila((f) => adicionar(f, toast, limite))
      return id
    },
    [limite, duracao],
  )

  useEffect(() => {
    const aoMudarVisibilidade = () => setAbaOculta(document.visibilityState === 'hidden')
    document.addEventListener('visibilitychange', aoMudarVisibilidade)
    return () => document.removeEventListener('visibilitychange', aoMudarVisibilidade)
  }, [])

  useEffect(() => {
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key !== atalho) return
      const el = regiao.current
      if (!el) return
      evento.preventDefault()
      if (!el.contains(document.activeElement)) {
        antes.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      }
      const primeiro = el.querySelector<HTMLElement>('.tr-toast')
      ;(primeiro ?? el).focus()
    }
    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [atalho])

  // Se o foco estava num aviso que acabou de sair, ele cairia no <body>. Leva pro próximo aviso
  // ou de volta pra onde a pessoa estava antes do F8.
  const focoEstavaDentro = useRef(false)
  useLayoutEffect(() => {
    if (!focoEstavaDentro.current) return
    const el = regiao.current
    if (!el || el.contains(document.activeElement)) return
    const proximo = el.querySelector<HTMLElement>('.tr-toast')
    if (proximo) {
      proximo.focus()
      return
    }
    // Nem todo navegador dispara blur quando o elemento focado some, então a pausa é desligada aqui.
    focoEstavaDentro.current = false
    setFocoDentro(false)
    if (antes.current?.isConnected) antes.current.focus()
  }, [fila])

  const pausado = sobre || focoDentro || abaOculta
  const api = useMemo(() => ({ mostrar, fechar }), [mostrar, fechar])
  const erros = fila.visiveis.filter((t) => t.tipo === 'erro')
  const outros = fila.visiveis.filter((t) => t.tipo !== 'erro')
  const item = (t: Toast) => <ItemToast key={`${t.id}:${t.versao}`} toast={t} pausado={pausado} aoFechar={() => fechar(t.id)} />

  return (
    <ContextoToast value={api}>
      {children}
      <Portal atributos={{ [ATRIBUTO_SEMPRE_VIVO]: '' }}>
        {/* Os ouvintes de ponteiro e foco só pausam o relógio; não são uma interação com a região. */}
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <section
          ref={regiao}
          aria-label={`Notificações (${atalho})`}
          tabIndex={-1}
          className="tr-toasts"
          data-pausado={pausado || undefined}
          onPointerEnter={() => setSobre(true)}
          onPointerLeave={() => setSobre(false)}
          onFocus={() => {
            setFocoDentro(true)
            focoEstavaDentro.current = true
          }}
          onBlur={(e) => {
            if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
            // relatedTarget nulo com o elemento sumindo da tela: o foco não saiu por vontade da pessoa.
            if (e.relatedTarget === null && !e.target.isConnected) return
            setFocoDentro(false)
            focoEstavaDentro.current = false
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Escape') return
            const atual = (e.target as HTMLElement).closest<HTMLElement>('.tr-toast')
            if (atual?.dataset.id) {
              e.preventDefault()
              fechar(atual.dataset.id)
            }
          }}
        >
          <ol aria-live="assertive" className="tr-toasts-lista">
            {erros.map(item)}
          </ol>
          <ol aria-live="polite" className="tr-toasts-lista">
            {outros.map(item)}
          </ol>
          {fila.espera.length > 0 && <p className="tr-toasts-espera">+{fila.espera.length} na fila</p>}
        </section>
      </Portal>
    </ContextoToast>
  )
}

const ROTULO_TIPO: Record<TipoToast, string> = { info: 'Aviso', sucesso: 'Sucesso', erro: 'Erro' }

function ItemToast({ toast, pausado, aoFechar }: { toast: Toast; pausado: boolean; aoFechar: () => void }) {
  const restante = useRef(toast.duracao)
  const finito = Number.isFinite(toast.duracao)
  const aoFecharRef = useRef(aoFechar)
  useEffect(() => {
    aoFecharRef.current = aoFechar
  })

  // O relógio só anda quando não está pausado. Ao pausar, guarda quanto faltava;
  // ao voltar, continua dali (e não do começo, como num setTimeout ingênuo).
  useEffect(() => {
    if (pausado || !finito) return
    const inicio = Date.now()
    const relogio = window.setTimeout(() => aoFecharRef.current(), restante.current)
    return () => {
      window.clearTimeout(relogio)
      restante.current = Math.max(0, restante.current - (Date.now() - inicio))
    }
  }, [pausado, finito])

  return (
    <li className="tr-toast" data-tipo={toast.tipo} data-id={toast.id} tabIndex={-1}>
      <span className="tr-toast-icone" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          {toast.tipo === 'sucesso' && <path d="M5 12.5l4.5 4.5L19 7.5" />}
          {toast.tipo === 'erro' && <path d="M12 7v6M12 17h.01" />}
          {toast.tipo === 'info' && <path d="M12 11v6M12 7h.01" />}
        </svg>
      </span>
      <div className="tr-toast-texto">
        <p className="tr-toast-titulo">
          {/* O tipo vai escrito pro leitor de tela: a cor e o ícone não chegam nele. */}
          <span className="tr-sr">{ROTULO_TIPO[toast.tipo]}: </span>
          {toast.titulo}
        </p>
        {toast.descricao && <p className="tr-toast-descricao">{toast.descricao}</p>}
        {toast.acao && (
          <button
            type="button"
            className="tr-toast-acao"
            onClick={() => {
              toast.acao?.aoClicar()
              aoFechar()
            }}
          >
            {toast.acao.rotulo}
          </button>
        )}
      </div>
      <button type="button" className="tr-toast-fechar" aria-label={`Fechar aviso: ${toast.titulo}`} onClick={aoFechar}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      {finito && (
        <span
          className="tr-toast-tempo"
          aria-hidden="true"
          style={{ animationDuration: `${toast.duracao}ms`, animationPlayState: pausado ? 'paused' : 'running' }}
        />
      )}
    </li>
  )
}
