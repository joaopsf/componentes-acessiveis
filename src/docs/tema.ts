import { useCallback, useState } from 'react'

export type Tema = 'sistema' | 'claro' | 'escuro'

const CHAVE = 'componentes-acessiveis:tema'

function lerSalvo(): Tema {
  try {
    const t = localStorage.getItem(CHAVE)
    return t === 'claro' || t === 'escuro' ? t : 'sistema'
  } catch {
    return 'sistema'
  }
}

// "Sistema" tira o atributo e deixa o prefers-color-scheme decidir. O index.html aplica o
// valor salvo antes da primeira pintura; aqui é só pra trocar depois.
export function aplicarTema(tema: Tema) {
  if (tema === 'sistema') delete document.documentElement.dataset.tema
  else document.documentElement.dataset.tema = tema
}

export function useTema() {
  const [tema, setTema] = useState<Tema>(lerSalvo)
  const trocar = useCallback((novo: Tema) => {
    aplicarTema(novo)
    try {
      if (novo === 'sistema') localStorage.removeItem(CHAVE)
      else localStorage.setItem(CHAVE, novo)
    } catch {
      // Sem localStorage (aba anônima bloqueada): o tema vale só pra esta visita.
    }
    setTema(novo)
  }, [])
  return [tema, trocar] as const
}
