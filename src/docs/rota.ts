import { useSyncExternalStore } from 'react'

// Rota pelo hash (#/modal): funciona no GitHub Pages sem configurar servidor pra SPA.
export const PAGINAS = [
  { id: '', nome: 'Início', grupo: 'Guia' },
  { id: 'tokens', nome: 'Tokens e tema', grupo: 'Guia' },
  { id: 'modal', nome: 'Modal', grupo: 'Componentes' },
  { id: 'abas', nome: 'Abas', grupo: 'Componentes' },
  { id: 'menu', nome: 'Menu suspenso', grupo: 'Componentes' },
  { id: 'toast', nome: 'Toast', grupo: 'Componentes' },
  { id: 'seletor-data', nome: 'Seletor de data', grupo: 'Componentes' },
  { id: 'tooltip', nome: 'Tooltip', grupo: 'Componentes' },
  { id: 'accordion', nome: 'Accordion', grupo: 'Componentes' },
  { id: 'switch', nome: 'Switch', grupo: 'Componentes' },
] as const

export type IdPagina = (typeof PAGINAS)[number]['id']

function lerRota(): IdPagina {
  const id = location.hash.replace(/^#\/?/, '')
  return PAGINAS.some((p) => p.id === id) ? (id as IdPagina) : ''
}

function assinar(avisar: () => void) {
  addEventListener('hashchange', avisar)
  return () => removeEventListener('hashchange', avisar)
}

export function useRota() {
  return useSyncExternalStore(assinar, lerRota)
}

export const link = (id: IdPagina) => `#/${id}`
