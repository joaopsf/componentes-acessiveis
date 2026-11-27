import { configureAxe } from 'vitest-axe'

// axe roda no jsdom, que não calcula layout nem cor. Duas regras ficam de fora aqui e são cobertas de outro jeito:
// - color-contrast: precisa de pintura de verdade. O contraste dos tokens é calculado em `docs/contraste.ts` e testado.
// - region: componente isolado não está dentro de um landmark. A página inteira (App.test) roda com ela ligada.
export const axe = configureAxe({
  rules: {
    'color-contrast': { enabled: false },
    region: { enabled: false },
  },
})

// A página inteira: só contraste fica de fora.
export const axePagina = configureAxe({
  rules: {
    'color-contrast': { enabled: false },
  },
})
