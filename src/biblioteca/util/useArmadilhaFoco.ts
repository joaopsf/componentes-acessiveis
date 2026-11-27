import { useLayoutEffect, useRef, type RefObject } from 'react'
import { focaveis } from './dom'

interface Opcoes {
  ativo: boolean
  /** Elemento que recebe o foco ao abrir. Sem ele, vai pro primeiro focável (ou pra própria caixa). */
  focoInicial?: RefObject<HTMLElement | null>
  /** Pra onde o foco volta ao fechar. Sem ele, volta pra quem estava focado na hora de abrir. */
  focoFinal?: RefObject<HTMLElement | null>
  aoEsc?: () => void
}

// Prende o Tab dentro da caixa, trata o Esc e devolve o foco ao fechar.
//
// Ouvinte nativo no próprio elemento, e não onKeyDown do React: no React o evento atravessa portais
// seguindo a árvore de componentes, então o Tab de um modal aberto dentro de outro chegaria também
// no de baixo. No DOM cada portal é irmão do outro e o problema não existe.
export function useArmadilhaFoco(caixa: RefObject<HTMLElement | null>, { ativo, focoInicial, focoFinal, aoEsc }: Opcoes) {
  // Ref pra o Esc sempre chamar a versão mais nova da função sem reinstalar o ouvinte.
  const aoEscRef = useRef(aoEsc)
  useLayoutEffect(() => {
    aoEscRef.current = aoEsc
  })

  useLayoutEffect(() => {
    const el = caixa.current
    if (!ativo || !el) return

    const anterior = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const destino = focoFinal?.current ?? anterior
    const alvo = focoInicial?.current ?? focaveis(el)[0] ?? el
    alvo.focus()

    function aoTeclar(evento: KeyboardEvent) {
      if (!el) return
      const fecharComEsc = aoEscRef.current
      if (evento.key === 'Escape' && fecharComEsc) {
        evento.preventDefault()
        evento.stopPropagation()
        fecharComEsc()
        return
      }
      if (evento.key !== 'Tab') return
      const lista = focaveis(el)
      const primeiro = lista[0]
      const ultimo = lista.at(-1)
      if (!primeiro || !ultimo) {
        evento.preventDefault()
        el.focus()
        return
      }
      const atual = document.activeElement
      if (evento.shiftKey && (atual === primeiro || atual === el)) {
        evento.preventDefault()
        ultimo.focus()
      } else if (!evento.shiftKey && atual === ultimo) {
        evento.preventDefault()
        primeiro.focus()
      }
    }

    el.addEventListener('keydown', aoTeclar)
    return () => {
      el.removeEventListener('keydown', aoTeclar)
      // Devolve o foco só se ele ainda estava aqui dentro (ou se perdeu no body ao desmontar).
      // Se a pessoa clicou em outro campo pra fechar, não puxamos ela de volta.
      const focoAgora = document.activeElement
      const perdido = !focoAgora || focoAgora === document.body || el.contains(focoAgora)
      if (destino && destino.isConnected && perdido) destino.focus()
    }
    // focoInicial e focoFinal são refs: lidos na hora, não precisam reinstalar nada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo, caixa])
}
