import {
  createContext,
  use,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
  type RefObject,
} from 'react'
import { abrirCamada } from '../util/camadas'
import { useControlavel } from '../util/controlavel'
import { juntarRefs } from '../util/dom'
import { Portal } from '../util/Portal'
import { useArmadilhaFoco } from '../util/useArmadilhaFoco'
import './Modal.css'

// Padrão APG "Dialog (Modal)": https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/

interface Contexto {
  aberto: boolean
  definirAberto: (aberto: boolean) => void
  idTitulo: string
  idDescricao: string
  temDescricao: boolean
  marcarDescricao: (tem: boolean) => void
}

const ContextoModal = createContext<Contexto | null>(null)

function useModal(peca: string) {
  const ctx = use(ContextoModal)
  if (!ctx) throw new Error(`<Modal.${peca}> precisa estar dentro de <Modal>.`)
  return ctx
}

export interface PropsModal {
  /** Controlado: se o modal está aberto. */
  aberto?: boolean
  /** Não controlado: estado inicial. */
  abertoPadrao?: boolean
  aoMudarAberto?: (aberto: boolean) => void
  children: ReactNode
}

function ModalRaiz({ aberto, abertoPadrao = false, aoMudarAberto, children }: PropsModal) {
  const [estaAberto, definirAberto] = useControlavel(aberto, abertoPadrao, aoMudarAberto)
  const [temDescricao, marcarDescricao] = useState(false)
  const id = useId()
  return (
    <ContextoModal
      value={{ aberto: estaAberto, definirAberto, idTitulo: `${id}titulo`, idDescricao: `${id}descricao`, temDescricao, marcarDescricao }}
    >
      {children}
    </ContextoModal>
  )
}

function Gatilho({ onClick, ...props }: ComponentPropsWithRef<'button'>) {
  const { aberto, definirAberto } = useModal('Gatilho')
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={aberto}
      {...props}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) definirAberto(true)
      }}
    />
  )
}

export interface PropsConteudo extends Omit<ComponentPropsWithRef<'div'>, 'role'> {
  /** Clicar no fundo escuro fecha. Desligue em formulário longo, onde fechar sem querer perde o que foi digitado. */
  fecharAoClicarFora?: boolean
  /** Elemento que recebe o foco ao abrir. Padrão: o primeiro focável. */
  focoInicial?: RefObject<HTMLElement | null>
  /** "alertdialog" pra confirmação que exige resposta (excluir, sair sem salvar). */
  papel?: 'dialog' | 'alertdialog'
}

function Conteudo(props: PropsConteudo) {
  const { aberto } = useModal('Conteudo')
  if (!aberto) return null
  return <ConteudoAberto {...props} />
}

function ConteudoAberto({ fecharAoClicarFora = true, focoInicial, papel = 'dialog', className, ref, children, ...props }: PropsConteudo) {
  const { definirAberto, idTitulo, idDescricao, temDescricao } = useModal('Conteudo')
  const caixa = useRef<HTMLDivElement>(null)

  // A ordem dos dois efeitos importa: ao fechar, a página precisa deixar de ser inerte
  // antes de o foco voltar pro botão que abriu (elemento inerte não recebe foco).
  useLayoutEffect(() => {
    const portal = caixa.current?.closest<HTMLElement>('.tr-portal')
    if (!portal) return
    return abrirCamada(portal)
  }, [])

  useArmadilhaFoco(caixa, { ativo: true, focoInicial, aoEsc: () => definirAberto(false) })

  return (
    <Portal>
      <div
        className="tr-modal-fundo"
        onPointerDown={(e) => {
          // Só o fundo em si: arrastar a seleção de texto de dentro pra fora não fecha.
          if (fecharAoClicarFora && e.target === e.currentTarget) definirAberto(false)
        }}
      >
        <div
          role={papel}
          aria-modal="true"
          aria-labelledby={idTitulo}
          aria-describedby={temDescricao ? idDescricao : undefined}
          tabIndex={-1}
          className={['tr-modal', className].filter(Boolean).join(' ')}
          ref={juntarRefs(caixa, ref)}
          {...props}
        >
          {children}
        </div>
      </div>
    </Portal>
  )
}

function Titulo({ className, ...props }: ComponentPropsWithRef<'h2'>) {
  const { idTitulo } = useModal('Titulo')
  // O texto chega por children (dentro de props); o linter não enxerga.
  // oxlint-disable-next-line jsx-a11y/heading-has-content
  return <h2 id={idTitulo} className={['tr-modal-titulo', className].filter(Boolean).join(' ')} {...props} />
}

function Descricao({ className, ...props }: ComponentPropsWithRef<'p'>) {
  const { idDescricao, marcarDescricao } = useModal('Descricao')
  useLayoutEffect(() => {
    marcarDescricao(true)
    return () => marcarDescricao(false)
  }, [marcarDescricao])
  return <p id={idDescricao} className={['tr-modal-descricao', className].filter(Boolean).join(' ')} {...props} />
}

function Fechar({ onClick, ...props }: ComponentPropsWithRef<'button'>) {
  const { definirAberto } = useModal('Fechar')
  return (
    <button
      type="button"
      {...props}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) definirAberto(false)
      }}
    />
  )
}

export const Modal = Object.assign(ModalRaiz, { Gatilho, Conteudo, Titulo, Descricao, Fechar })
