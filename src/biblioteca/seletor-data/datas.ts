// Contas de calendário em funções puras. Datas sempre à meia-noite local:
// o seletor escolhe um dia, não um instante, e misturar horário é a origem clássica do bug "um dia a menos".

export function criarData(ano: number, mes: number, dia: number) {
  const d = new Date(ano, mes, dia)
  d.setHours(0, 0, 0, 0)
  return d
}

export function hoje(agora = new Date()) {
  return criarData(agora.getFullYear(), agora.getMonth(), agora.getDate())
}

export function mesmoDia(a: Date | null | undefined, b: Date | null | undefined) {
  return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function diasNoMes(ano: number, mes: number) {
  return new Date(ano, mes + 1, 0).getDate()
}

export function somarDias(d: Date, n: number) {
  return criarData(d.getFullYear(), d.getMonth(), d.getDate() + n)
}

// 31 de janeiro + 1 mês = 28 (ou 29) de fevereiro, e não 3 de março como faria `setMonth`.
export function somarMeses(d: Date, n: number) {
  const alvo = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const dia = Math.min(d.getDate(), diasNoMes(alvo.getFullYear(), alvo.getMonth()))
  return criarData(alvo.getFullYear(), alvo.getMonth(), dia)
}

export function somarAnos(d: Date, n: number) {
  return somarMeses(d, n * 12)
}

/** 0 = domingo, que é como o calendário brasileiro começa a semana. */
export function inicioDaSemana(d: Date, primeiroDia = 0) {
  const recuo = (d.getDay() - primeiroDia + 7) % 7
  return somarDias(d, -recuo)
}

export function fimDaSemana(d: Date, primeiroDia = 0) {
  return somarDias(inicioDaSemana(d, primeiroDia), 6)
}

export function antes(a: Date, b: Date) {
  return a.getTime() < b.getTime()
}

export function foraDoIntervalo(d: Date, min?: Date | null, max?: Date | null) {
  return (!!min && antes(d, min)) || (!!max && antes(max, d))
}

export function limitar(d: Date, min?: Date | null, max?: Date | null) {
  if (min && antes(d, min)) return min
  if (max && antes(max, d)) return max
  return d
}

/**
 * Seis semanas fixas, com `null` nos dias de outro mês.
 * Seis sempre (e não 4 a 6) pra o calendário não mudar de altura ao trocar de mês
 * e os botões de mês não fugirem do lugar debaixo do dedo.
 */
export function gradeDoMes(ano: number, mes: number, primeiroDia = 0): (Date | null)[][] {
  const primeiro = criarData(ano, mes, 1)
  const inicio = inicioDaSemana(primeiro, primeiroDia)
  const semanas: (Date | null)[][] = []
  for (let s = 0; s < 6; s++) {
    const semana: (Date | null)[] = []
    for (let i = 0; i < 7; i++) {
      const d = somarDias(inicio, s * 7 + i)
      semana.push(d.getMonth() === mes ? d : null)
    }
    semanas.push(semana)
  }
  return semanas
}

/** Teclas do APG "Date Picker Dialog". Devolve a nova data em foco, ou null se a tecla não é de navegação. */
export function moverPorTecla(d: Date, tecla: string, shift = false, primeiroDia = 0): Date | null {
  switch (tecla) {
    case 'ArrowLeft':
      return somarDias(d, -1)
    case 'ArrowRight':
      return somarDias(d, 1)
    case 'ArrowUp':
      return somarDias(d, -7)
    case 'ArrowDown':
      return somarDias(d, 7)
    case 'Home':
      return inicioDaSemana(d, primeiroDia)
    case 'End':
      return fimDaSemana(d, primeiroDia)
    case 'PageUp':
      return shift ? somarAnos(d, -1) : somarMeses(d, -1)
    case 'PageDown':
      return shift ? somarAnos(d, 1) : somarMeses(d, 1)
    default:
      return null
  }
}

const doisDigitos = (n: number) => String(n).padStart(2, '0')

export function formatar(d: Date | null | undefined) {
  if (!d) return ''
  return `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}/${d.getFullYear()}`
}

/** Chave estável pra achar a célula no DOM: 2026-11-26. */
export function chave(d: Date) {
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`
}

/**
 * Lê o que a pessoa digitou. Aceita 26/11/2026, 26-11-2026, 26.11.2026, 26/11/26 e 26112026.
 * Devolve null pra data que não existe (31/02, 29/02 fora de ano bissexto).
 */
export function interpretar(texto: string): Date | null {
  const limpo = texto.trim()
  let partes: string[] | null = null
  const separado = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/.exec(limpo)
  if (separado) partes = separado.slice(1)
  const junto = /^(\d{2})(\d{2})(\d{4})$/.exec(limpo)
  if (junto) partes = junto.slice(1)
  if (!partes) return null

  const [d, m, a] = partes.map(Number) as [number, number, number]
  // Ano com dois dígitos: 00 a 69 vira 2000+, 70 a 99 vira 1900+ (a mesma regra do POSIX).
  const ano = partes[2]!.length === 2 ? (a < 70 ? 2000 + a : 1900 + a) : a
  if (m < 1 || m > 12 || d < 1 || d > diasNoMes(ano, m - 1)) return null
  return criarData(ano, m - 1, d)
}

const fmtMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })
const fmtCompleto = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' })
const fmtSemanaCurto = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
const fmtSemanaLongo = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' })

/** "novembro de 2026" */
export const nomeDoMes = (d: Date) => fmtMes.format(d)
/** "quinta-feira, 26 de novembro de 2026" */
export const dataPorExtenso = (d: Date) => fmtCompleto.format(d)

/** Cabeçalho da semana a partir do dia escolhido: [{ curto: 'dom', longo: 'domingo' }, ...] */
export function diasDaSemana(primeiroDia = 0) {
  // 4 de janeiro de 2026 é domingo.
  return Array.from({ length: 7 }, (_, i) => {
    const d = criarData(2026, 0, 4 + ((primeiroDia + i) % 7))
    return { curto: fmtSemanaCurto.format(d).replace('.', ''), longo: fmtSemanaLongo.format(d) }
  })
}
