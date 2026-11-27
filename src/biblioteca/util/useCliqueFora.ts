import { useEffect, useRef, type RefObject } from 'react'

// Chama `aoClicarFora` quando a pessoa aperta o ponteiro fora de todos os elementos passados.
// pointerdown em vez de click: fecha antes do clique chegar no que está embaixo,
// e o comportamento é o mesmo pra mouse, toque e caneta.
export function useCliqueFora(elementos: RefObject<HTMLElement | null>[], ativo: boolean, aoClicarFora: () => void) {
  const callback = useRef(aoClicarFora)
  useEffect(() => {
    callback.current = aoClicarFora
  })

  useEffect(() => {
    if (!ativo) return
    function aoApertar(evento: PointerEvent) {
      const alvo = evento.target as Node | null
      if (!alvo) return
      if (elementos.some((ref) => ref.current?.contains(alvo))) return
      callback.current()
    }
    document.addEventListener('pointerdown', aoApertar)
    return () => document.removeEventListener('pointerdown', aoApertar)
    // A lista de refs é a mesma a cada render (são objetos de useRef).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo])
}
