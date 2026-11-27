import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, expect, vi } from 'vitest'
import * as matchersAxe from 'vitest-axe/matchers'

expect.extend(matchersAxe)

// A Testing Library só reconhece relógio falso do Jest: com o do Vitest ligado, ela espera um
// setTimeout(0) que nunca anda e o teste trava. Esse atalho deixa ela avançar o relógio do Vitest.
Object.assign(globalThis, { jest: { advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms) } })

// O axe tenta medir texto num <canvas>; o jsdom não tem canvas e só reclama no console.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext

// jsdom não rola a página; a documentação volta pro topo ao trocar de rota.
window.scrollTo = (() => {}) as typeof window.scrollTo

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.removeAttribute('style')
})
