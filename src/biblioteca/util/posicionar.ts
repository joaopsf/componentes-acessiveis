// Onde colocar uma caixa flutuante (tooltip, menu, calendário) perto de uma âncora sem sair da tela.
// Função pura: recebe medidas, devolve coordenadas. É o que dá pra testar sem navegador.
//
// A ordem das decisões:
// 1. Tenta o lado pedido. Se não couber e o lado oposto couber, vira (flip).
//    Se nenhum dos dois couber, fica no que tem mais espaço.
// 2. No outro eixo, centraliza ou alinha pelo início e depois empurra pra dentro da tela (shift).
// 3. A seta acompanha a âncora mesmo quando a caixa foi empurrada.

export type Lado = 'cima' | 'baixo' | 'esquerda' | 'direita'
export type Alinhamento = 'centro' | 'inicio' | 'fim'

export interface Retangulo {
  x: number
  y: number
  largura: number
  altura: number
}

export interface Tamanho {
  largura: number
  altura: number
}

export interface Pedido {
  ancora: Retangulo
  flutuante: Tamanho
  tela: Tamanho
  lado?: Lado
  alinhamento?: Alinhamento
  /** Espaço entre a âncora e a caixa. */
  distancia?: number
  /** Espaço mínimo entre a caixa e a borda da tela. */
  margem?: number
}

export interface Posicao {
  x: number
  y: number
  lado: Lado
  /** Posição do centro da seta, medida a partir do canto da caixa no eixo cruzado. */
  seta: number
}

const OPOSTO: Record<Lado, Lado> = { cima: 'baixo', baixo: 'cima', esquerda: 'direita', direita: 'esquerda' }

function espacoNoLado(lado: Lado, ancora: Retangulo, tela: Tamanho, margem: number) {
  switch (lado) {
    case 'cima':
      return ancora.y - margem
    case 'baixo':
      return tela.altura - (ancora.y + ancora.altura) - margem
    case 'esquerda':
      return ancora.x - margem
    case 'direita':
      return tela.largura - (ancora.x + ancora.largura) - margem
  }
}

function limitar(valor: number, minimo: number, maximo: number) {
  // Se a caixa é maior que a tela, prefere mostrar o começo dela.
  if (maximo < minimo) return minimo
  return Math.min(Math.max(valor, minimo), maximo)
}

export function escolherLado({ ancora, flutuante, tela, lado = 'cima', distancia = 8, margem = 8 }: Pedido): Lado {
  const vertical = lado === 'cima' || lado === 'baixo'
  const precisa = (vertical ? flutuante.altura : flutuante.largura) + distancia
  const aqui = espacoNoLado(lado, ancora, tela, margem)
  if (aqui >= precisa) return lado
  const oposto = OPOSTO[lado]
  const ali = espacoNoLado(oposto, ancora, tela, margem)
  if (ali >= precisa) return oposto
  return ali > aqui ? oposto : lado
}

export function posicionar(pedido: Pedido): Posicao {
  const { ancora, flutuante, tela, alinhamento = 'centro', distancia = 8, margem = 8 } = pedido
  const lado = escolherLado(pedido)
  const vertical = lado === 'cima' || lado === 'baixo'

  let x: number
  let y: number
  if (vertical) {
    y = lado === 'cima' ? ancora.y - distancia - flutuante.altura : ancora.y + ancora.altura + distancia
    x =
      alinhamento === 'inicio'
        ? ancora.x
        : alinhamento === 'fim'
          ? ancora.x + ancora.largura - flutuante.largura
          : ancora.x + ancora.largura / 2 - flutuante.largura / 2
    x = limitar(x, margem, tela.largura - flutuante.largura - margem)
    y = limitar(y, margem, tela.altura - flutuante.altura - margem)
  } else {
    x = lado === 'esquerda' ? ancora.x - distancia - flutuante.largura : ancora.x + ancora.largura + distancia
    y =
      alinhamento === 'inicio'
        ? ancora.y
        : alinhamento === 'fim'
          ? ancora.y + ancora.altura - flutuante.altura
          : ancora.y + ancora.altura / 2 - flutuante.altura / 2
    y = limitar(y, margem, tela.altura - flutuante.altura - margem)
    x = limitar(x, margem, tela.largura - flutuante.largura - margem)
  }

  // A seta aponta pro centro da âncora, mas nunca encosta no canto arredondado da caixa.
  const centroAncora = vertical ? ancora.x + ancora.largura / 2 - x : ancora.y + ancora.altura / 2 - y
  const tamanhoCruzado = vertical ? flutuante.largura : flutuante.altura
  const seta = limitar(centroAncora, 12, tamanhoCruzado - 12)

  return { x: Math.round(x), y: Math.round(y), lado, seta: Math.round(seta) }
}
