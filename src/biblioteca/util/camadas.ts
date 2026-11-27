// Controle da página "por trás" de um modal: deixar inerte e travar a rolagem.
//
// Fica fora do React de propósito. É estado do documento inteiro e precisa funcionar com modal
// dentro de modal: só o de cima fica vivo, e quando ele fecha o de baixo volta a ser o vivo.

const pilha: HTMLElement[] = []
const marcados = new Set<Element>()

// Quem tiver este atributo nunca fica inerte. É o caso da região de toasts: um aviso disparado
// de dentro de um modal ainda precisa ser lido pelo leitor de tela e poder ser fechado.
export const ATRIBUTO_SEMPRE_VIVO = 'data-tr-sempre-vivo'

function aplicar() {
  for (const el of marcados) {
    el.removeAttribute('inert')
    el.removeAttribute('aria-hidden')
  }
  marcados.clear()

  const topo = pilha.at(-1)
  if (!topo) return
  for (const filho of Array.from(document.body.children)) {
    if (filho === topo || filho.contains(topo)) continue
    if (filho.hasAttribute(ATRIBUTO_SEMPRE_VIVO)) continue
    if (filho.tagName === 'SCRIPT' || filho.tagName === 'STYLE') continue
    // Elemento que já era inerte por conta de outra pessoa não é nosso pra devolver.
    if (filho.hasAttribute('inert')) continue
    filho.setAttribute('inert', '')
    // `inert` já tira do leitor de tela nos navegadores atuais; o aria-hidden cobre os mais velhos.
    filho.setAttribute('aria-hidden', 'true')
    marcados.add(filho)
  }
}

let travas = 0
let estiloAnterior = { overflow: '', paddingRight: '' }

function travarRolagem() {
  travas++
  if (travas > 1) return
  const html = document.documentElement
  estiloAnterior = { overflow: html.style.overflow, paddingRight: html.style.paddingRight }
  // Sem compensar a largura da barra de rolagem, a página "pula" pro lado ao abrir o modal.
  const barra = window.innerWidth - html.clientWidth
  html.style.overflow = 'hidden'
  if (barra > 0) html.style.paddingRight = `${barra}px`
}

function soltarRolagem() {
  travas = Math.max(0, travas - 1)
  if (travas > 0) return
  const html = document.documentElement
  html.style.overflow = estiloAnterior.overflow
  html.style.paddingRight = estiloAnterior.paddingRight
}

// Registra uma camada modal. Devolve a função que desfaz tudo.
export function abrirCamada(elemento: HTMLElement): () => void {
  pilha.push(elemento)
  aplicar()
  travarRolagem()
  return () => {
    const i = pilha.lastIndexOf(elemento)
    if (i >= 0) pilha.splice(i, 1)
    aplicar()
    soltarRolagem()
  }
}

// A camada de cima é a única que reage ao Esc.
export function ehCamadaDoTopo(elemento: HTMLElement) {
  return pilha.at(-1) === elemento
}
