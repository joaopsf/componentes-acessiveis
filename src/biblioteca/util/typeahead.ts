// Busca por digitação (typeahead) em listas: menu, listbox, árvore.
// Função pura pra dar pra testar as regras sem montar componente.

// "Édição", "edicao" e "EDIÇÃO" têm que achar o mesmo item.
export function normalizar(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR')
    .trim()
}

/**
 * Índice do item que casa com o que foi digitado, ou -1.
 *
 * - Uma letra (ou a mesma letra repetida, "eee") anda pro próximo item que começa com ela, dando a volta.
 *   É o que deixa apertar "e" várias vezes pra passar por Editar, Exportar, Excluir.
 * - Várias letras diferentes ("exp") procuram a partir do item atual, incluindo ele:
 *   quem já está em "Exportar" e continua digitando não pode ser jogado pra outro item.
 * - Itens desabilitados continuam alcançáveis, como pede o APG pra menus.
 */
export function proximoPorTexto(rotulos: string[], atual: number, digitado: string): number {
  const busca = normalizar(digitado)
  if (!busca || rotulos.length === 0) return -1
  const normalizados = rotulos.map(normalizar)
  const repetida = busca.length > 1 && [...busca].every((c) => c === busca[0])
  const termo = repetida ? busca[0]! : busca
  const inicio = termo.length === 1 ? atual + 1 : Math.max(atual, 0)
  for (let passo = 0; passo < normalizados.length; passo++) {
    const i = (inicio + passo + normalizados.length) % normalizados.length
    if (normalizados[i]!.startsWith(termo)) return i
  }
  return -1
}
