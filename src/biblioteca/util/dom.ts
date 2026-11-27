import type { Ref, RefCallback } from 'react'

// No React 19 `ref` é uma prop comum. Quando o componente também precisa do elemento
// (pra focar, medir), junta o ref de quem usa com o interno.
export function juntarRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (elemento) => {
    const limpezas: (() => void)[] = []
    for (const ref of refs) {
      if (typeof ref === 'function') {
        const limpar = ref(elemento)
        limpezas.push(typeof limpar === 'function' ? limpar : () => ref(null))
      } else if (ref) {
        ref.current = elemento
        limpezas.push(() => {
          ref.current = null
        })
      }
    }
    return () => limpezas.forEach((limpar) => limpar())
  }
}

const SELETOR_FOCAVEL = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',')

// Elementos que o Tab alcança dentro de `raiz`, na ordem do documento.
// Fica de fora: tabindex negativo, coisa escondida com `hidden` e coisa dentro de `inert`.
export function focaveis(raiz: HTMLElement): HTMLElement[] {
  return Array.from(raiz.querySelectorAll<HTMLElement>(SELETOR_FOCAVEL)).filter(
    (el) => el.tabIndex >= 0 && !el.closest('[hidden],[inert]') && el.getAttribute('aria-hidden') !== 'true',
  )
}

// Ids do React (":r1:" ou "«r1»") não servem direto em seletor CSS nem em pedaço de outro id.
export function idSeguro(...partes: (string | number)[]) {
  return partes.join('-').replace(/[^a-zA-Z0-9_-]/g, '')
}
