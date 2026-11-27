import { useLayoutEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

// Cada portal ganha uma caixa própria, filha direta do <body>. Isso importa pro modal:
// "deixar o resto inerte" vira "deixar inerte todo filho do body que não é a minha caixa".
// Popover (menu, tooltip, calendário) também vai pra cá pra não ser cortado por overflow do pai.
export function Portal({ children, atributos }: { children: ReactNode; atributos?: Record<string, string> }) {
  const [caixa] = useState(() => {
    const div = document.createElement('div')
    div.className = 'tr-portal'
    for (const [nome, valor] of Object.entries(atributos ?? {})) div.setAttribute(nome, valor)
    return div
  })

  // Layout effect: a caixa entra no documento antes do efeito do pai, que vai querer focar algo nela.
  useLayoutEffect(() => {
    document.body.appendChild(caixa)
    return () => caixa.remove()
  }, [caixa])

  return createPortal(children, caixa)
}
