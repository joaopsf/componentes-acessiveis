import { useCallback, useLayoutEffect, useRef, useState } from 'react'

// Um componente pode ser controlado (quem usa passa `valor` e `aoMudar`) ou não controlado
// (passa só `valorPadrao` e o componente guarda o estado). Este gancho esconde a diferença:
// o componente sempre lê `valor` e sempre chama `definir`.
//
// O modo é decidido na primeira renderização, como no <input> do React. Trocar de modo no meio
// costuma ser bug de quem usa (valor que vira undefined sem querer), então avisamos em desenvolvimento.
export function useControlavel<T>(controlado: T | undefined, padrao: T, aoMudar?: (valor: T) => void): [T, (valor: T) => void] {
  const [ehControlado] = useState(controlado !== undefined)
  const [interno, setInterno] = useState(padrao)

  if (import.meta.env.DEV && ehControlado !== (controlado !== undefined)) {
    console.warn('[trama] Componente trocou entre controlado e não controlado. Escolha um modo e mantenha.')
  }

  const valor = ehControlado ? (controlado as T) : interno

  // Refs atualizados depois do render: `definir` fica estável (não recria a cada render)
  // e mesmo assim compara com o valor mais novo e chama o aoMudar mais novo.
  const atual = useRef(valor)
  const aoMudarRef = useRef(aoMudar)
  useLayoutEffect(() => {
    atual.current = valor
    aoMudarRef.current = aoMudar
  })

  const definir = useCallback(
    (novo: T) => {
      if (Object.is(novo, atual.current)) return
      // Não controlado: atualiza o ref na hora, pra duas chamadas seguidas no mesmo evento não se atropelarem.
      if (!ehControlado) {
        atual.current = novo
        setInterno(novo)
      }
      aoMudarRef.current?.(novo)
    },
    [ehControlado],
  )

  return [valor, definir]
}
