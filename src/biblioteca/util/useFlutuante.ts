// O que muda aqui é o estilo de um nó do DOM, não um valor do React. A regra de imutabilidade
// não diferencia os dois.
/* oxlint-disable react/immutability */
import { useLayoutEffect, type RefObject } from 'react'
import { posicionar, type Alinhamento, type Lado } from './posicionar'

interface Opcoes {
  aberto: boolean
  lado?: Lado
  alinhamento?: Alinhamento
  distancia?: number
}

// Mede âncora e caixa, chama `posicionar` e escreve o resultado direto no elemento:
//   left/top, data-lado (pra quem desenha a seta) e --tr-seta (onde a seta fica).
//
// Direto no DOM, sem estado: rolar a página dispara isso dezenas de vezes por segundo, e cada
// setState seria uma renderização do componente só pra mudar dois números.
export function useFlutuante(ancora: RefObject<HTMLElement | null>, flutuante: RefObject<HTMLElement | null>, opcoes: Opcoes) {
  const { aberto, lado = 'baixo', alinhamento = 'centro', distancia = 8 } = opcoes

  // Layout effect: calcula antes da pintura, então a caixa nunca aparece no lugar errado por um quadro.
  useLayoutEffect(() => {
    const f = flutuante.current
    if (!aberto || !f) return

    function recalcular() {
      const a = ancora.current
      if (!a || !f) return
      const r = a.getBoundingClientRect()
      const p = posicionar({
        ancora: { x: r.left, y: r.top, largura: r.width, altura: r.height },
        flutuante: { largura: f.offsetWidth, altura: f.offsetHeight },
        tela: { largura: document.documentElement.clientWidth, altura: window.innerHeight },
        lado,
        alinhamento,
        distancia,
      })
      f.style.position = 'fixed'
      f.style.left = `${p.x}px`
      f.style.top = `${p.y}px`
      f.style.setProperty('--tr-seta', `${p.seta}px`)
      f.dataset.lado = p.lado
    }

    recalcular()
    window.addEventListener('resize', recalcular)
    // capture: pega a rolagem de qualquer contêiner, não só da janela.
    window.addEventListener('scroll', recalcular, true)
    // O conteúdo pode mudar de tamanho depois de aberto (tooltip com texto novo, calendário que troca de mês).
    const observador = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(recalcular)
    observador?.observe(f)
    return () => {
      window.removeEventListener('resize', recalcular)
      window.removeEventListener('scroll', recalcular, true)
      observador?.disconnect()
    }
  }, [aberto, ancora, flutuante, lado, alinhamento, distancia])
}
