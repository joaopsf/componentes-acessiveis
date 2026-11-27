// Fila de toasts. Funções puras: o componente só guarda o resultado.
//
// Regras:
// - No máximo `limite` visíveis. O resto espera e entra quando um visível sai, na ordem em que chegou.
// - Toast com a mesma `chave` substitui o anterior no lugar, em vez de empilhar.
//   Ex.: "Salvando..." vira "Salvo" sem a pessoa ver dois avisos.

export type TipoToast = 'info' | 'sucesso' | 'erro'

export interface Toast {
  id: string
  titulo: string
  descricao?: string
  tipo: TipoToast
  /** Em milissegundos. Infinity = só fecha quando a pessoa fecha. */
  duracao: number
  chave?: string
  acao?: { rotulo: string; aoClicar: () => void }
  /** Muda quando o toast é substituído pela chave, pra reiniciar o tempo. */
  versao: number
}

export interface Fila {
  visiveis: Toast[]
  espera: Toast[]
}

export const filaVazia: Fila = { visiveis: [], espera: [] }

function completar({ visiveis, espera }: Fila, limite: number): Fila {
  if (visiveis.length >= limite || espera.length === 0) return { visiveis, espera }
  const entram = espera.slice(0, limite - visiveis.length)
  return { visiveis: [...visiveis, ...entram], espera: espera.slice(entram.length) }
}

export function adicionar(fila: Fila, toast: Toast, limite: number): Fila {
  if (toast.chave) {
    const trocar = (lista: Toast[]) => lista.map((t) => (t.chave === toast.chave ? { ...toast, id: t.id, versao: t.versao + 1 } : t))
    if (fila.visiveis.some((t) => t.chave === toast.chave)) return { ...fila, visiveis: trocar(fila.visiveis) }
    if (fila.espera.some((t) => t.chave === toast.chave)) return { ...fila, espera: trocar(fila.espera) }
  }
  return completar({ visiveis: fila.visiveis, espera: [...fila.espera, toast] }, limite)
}

export function remover(fila: Fila, id: string, limite: number): Fila {
  return completar({ visiveis: fila.visiveis.filter((t) => t.id !== id), espera: fila.espera.filter((t) => t.id !== id) }, limite)
}

// Erro não some sozinho: a pessoa pode estar lendo outra coisa e perder a informação (WCAG 2.2.1).
// Toast com ação ganha mais tempo, porque além de ler a pessoa precisa decidir e alcançar o botão.
export function duracaoPadrao(tipo: TipoToast, temAcao: boolean, base: number) {
  if (tipo === 'erro') return Infinity
  return temAcao ? Math.max(base, 10_000) : base
}
