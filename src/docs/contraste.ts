// Contraste WCAG 2.x entre duas cores. Usado na página Tokens e no teste que trava
// um token novo com contraste ruim antes de ele chegar na tela.

export function hexParaRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace('#', '')
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`Cor inválida: ${hex}`)
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}

// Luminância relativa: https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
export function luminancia(hex: string) {
  const [r, g, b] = hexParaRgb(hex).map((c) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contraste(a: string, b: string) {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number]
  return (claro + 0.05) / (escuro + 0.05)
}

export interface Par {
  frente: string
  fundo: string
  uso: string
  /** 4.5 pra texto normal; 3 pra borda de campo, anel de foco e ícone (WCAG 1.4.11). */
  minimo: 4.5 | 3
}

// Os pares que a biblioteca usa de verdade. Token novo que vira texto entra aqui.
export const PARES: Par[] = [
  { frente: '--tr-texto', fundo: '--tr-fundo', uso: 'Texto principal na página', minimo: 4.5 },
  { frente: '--tr-texto', fundo: '--tr-superficie', uso: 'Texto em cartão, modal, menu', minimo: 4.5 },
  { frente: '--tr-texto-2', fundo: '--tr-superficie', uso: 'Descrição, texto de apoio', minimo: 4.5 },
  { frente: '--tr-texto-3', fundo: '--tr-superficie', uso: 'Ajuda de campo, dica', minimo: 4.5 },
  { frente: '--tr-texto-3', fundo: '--tr-superficie-2', uso: 'Dica sobre fundo cinza', minimo: 4.5 },
  { frente: '--tr-marca', fundo: '--tr-superficie', uso: 'Aba ativa, link, dia de hoje', minimo: 4.5 },
  { frente: '--tr-sobre-marca', fundo: '--tr-marca', uso: 'Botão primário, dia escolhido', minimo: 4.5 },
  { frente: '--tr-marca-forte', fundo: '--tr-marca-suave', uso: 'Item de menu focado', minimo: 4.5 },
  { frente: '--tr-erro', fundo: '--tr-superficie', uso: 'Mensagem de erro', minimo: 4.5 },
  { frente: '--tr-sucesso', fundo: '--tr-superficie', uso: 'Confirmação', minimo: 4.5 },
  { frente: '--tr-aviso', fundo: '--tr-aviso-suave', uso: 'Aviso em destaque', minimo: 4.5 },
  { frente: '--tr-fundo', fundo: '--tr-texto', uso: 'Tooltip (cores invertidas)', minimo: 4.5 },
  { frente: '--tr-linha-forte', fundo: '--tr-superficie', uso: 'Borda de campo e do switch', minimo: 3 },
  { frente: '--tr-foco', fundo: '--tr-fundo', uso: 'Anel de foco', minimo: 3 },
]

// Lê os valores de cada tema direto do tokens.css. Duas seções: :root (claro) e [data-tema='escuro'].
export function lerTokens(css: string): { claro: Record<string, string>; escuro: Record<string, string> } {
  const bloco = (seletor: RegExp) => {
    const m = seletor.exec(css)
    if (!m) throw new Error(`Bloco não achado: ${seletor}`)
    const corpo = css.slice(m.index + m[0].length, css.indexOf('}', m.index))
    return Object.fromEntries([...corpo.matchAll(/(--tr-[\w-]+):\s*(#[0-9a-fA-F]{3,6})\s*;/g)].map((x) => [x[1]!, x[2]!]))
  }
  return { claro: bloco(/^:root \{/m), escuro: bloco(/^:root\[data-tema='escuro'\] \{/m) }
}
