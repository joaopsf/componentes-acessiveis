import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref, type RefObject } from 'react'
import { useControlavel } from '../util/controlavel'
import { juntarRefs } from '../util/dom'
import { Portal } from '../util/Portal'
import { useArmadilhaFoco } from '../util/useArmadilhaFoco'
import { useCliqueFora } from '../util/useCliqueFora'
import { useFlutuante } from '../util/useFlutuante'
import {
  chave,
  dataPorExtenso,
  diasDaSemana,
  foraDoIntervalo,
  formatar,
  gradeDoMes,
  hoje,
  interpretar,
  limitar,
  mesmoDia,
  moverPorTecla,
  nomeDoMes,
  somarAnos,
  somarMeses,
} from './datas'
import './SeletorData.css'

// Padrão APG "Date Picker Dialog": https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/
// O campo de texto continua sendo o caminho principal: digitar 26/11/2026 é mais rápido que navegar
// num calendário, e é o que funciona bem com leitor de tela. O calendário é a ajuda.

export interface PropsSeletorData {
  rotulo: string
  valor?: Date | null
  valorPadrao?: Date | null
  aoMudar?: (data: Date | null) => void
  min?: Date
  max?: Date
  /** Texto de ajuda abaixo do campo. */
  ajuda?: string
  /** 0 = domingo (padrão no Brasil), 1 = segunda. */
  primeiroDiaDaSemana?: number
  nome?: string
  obrigatorio?: boolean
  desabilitado?: boolean
  /** Ref do campo de texto. */
  ref?: Ref<HTMLInputElement>
  /** Pra testes: qual dia é "hoje". */
  hojeEm?: Date
}

export function SeletorData({
  rotulo,
  valor,
  valorPadrao = null,
  aoMudar,
  min,
  max,
  ajuda,
  primeiroDiaDaSemana = 0,
  nome,
  obrigatorio,
  desabilitado,
  ref,
  hojeEm,
}: PropsSeletorData) {
  const [data, definirData] = useControlavel<Date | null>(valor, valorPadrao, aoMudar)
  const [texto, setTexto] = useState(() => formatar(data))
  const [erro, setErro] = useState('')
  const [aberto, setAberto] = useState(false)

  // Quando o valor muda por fora (controlado) ou pelo calendário, o texto acompanha.
  // Ajuste durante a renderização em vez de efeito: evita um quadro com o texto velho.
  const [ultimaData, setUltimaData] = useState(data)
  if (!mesmoDia(ultimaData, data) && !(ultimaData === null && data === null)) {
    setUltimaData(data)
    setTexto(formatar(data))
    setErro('')
  }

  const id = useId()
  const idAjuda = `${id}ajuda`
  const idErro = `${id}erro`
  const campo = useRef<HTMLInputElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const ancora = useRef<HTMLDivElement>(null)

  function confirmarTexto() {
    if (!texto.trim()) {
      setErro(obrigatorio ? 'Informe uma data.' : '')
      if (data) definirData(null)
      return
    }
    const lida = interpretar(texto)
    if (!lida) {
      setErro('Data inválida. Use dd/mm/aaaa.')
      return
    }
    if (foraDoIntervalo(lida, min, max)) {
      setErro(mensagemIntervalo(min, max))
      return
    }
    setErro('')
    setTexto(formatar(lida))
    // Sair do campo sem mudar nada não pode disparar aoMudar (Date novo a cada leitura).
    if (!mesmoDia(lida, data)) definirData(lida)
  }

  const descritoPor = [ajuda ? idAjuda : '', erro ? idErro : ''].filter(Boolean).join(' ') || undefined

  return (
    <div className="tr-data">
      <label className="tr-data-rotulo" htmlFor={`${id}campo`}>
        {rotulo}
      </label>
      <div className="tr-data-linha" ref={ancora}>
        <input
          id={`${id}campo`}
          ref={juntarRefs(campo, ref)}
          className="tr-data-campo"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="dd/mm/aaaa"
          name={nome}
          required={obrigatorio}
          disabled={desabilitado}
          value={texto}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descritoPor}
          onChange={(e) => setTexto(e.target.value)}
          onBlur={confirmarTexto}
          onKeyDown={(e) => {
            if (e.key === 'Enter') confirmarTexto()
          }}
        />
        <button
          ref={botao}
          type="button"
          className="tr-data-botao"
          disabled={desabilitado}
          aria-haspopup="dialog"
          aria-expanded={aberto}
          aria-label={data ? `Trocar data, ${dataPorExtenso(data)}` : 'Escolher data'}
          onClick={() => setAberto((a) => !a)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
            <path d="M3.5 10h17M8 3v4M16 3v4" />
          </svg>
        </button>
      </div>
      {ajuda && (
        <p id={idAjuda} className="tr-data-ajuda">
          {ajuda}
        </p>
      )}
      {erro && (
        <p id={idErro} className="tr-data-erro">
          {erro}
        </p>
      )}
      {aberto && (
        <Calendario
          selecionada={data}
          min={min}
          max={max}
          primeiroDia={primeiroDiaDaSemana}
          hojeEm={hojeEm}
          ancora={ancora}
          botao={botao}
          rotulo={rotulo}
          aoEscolher={(d) => {
            definirData(d)
            setAberto(false)
          }}
          aoFechar={() => setAberto(false)}
        />
      )}
    </div>
  )
}

function mensagemIntervalo(min?: Date, max?: Date) {
  if (min && max) return `Escolha uma data entre ${formatar(min)} e ${formatar(max)}.`
  if (min) return `Escolha uma data a partir de ${formatar(min)}.`
  return `Escolha uma data até ${formatar(max)}.`
}

interface PropsCalendario {
  selecionada: Date | null
  min?: Date
  max?: Date
  primeiroDia: number
  hojeEm?: Date
  ancora: RefObject<HTMLDivElement | null>
  botao: RefObject<HTMLButtonElement | null>
  rotulo: string
  aoEscolher: (d: Date) => void
  aoFechar: () => void
}

function Calendario({ selecionada, min, max, primeiroDia, hojeEm, ancora, botao, rotulo, aoEscolher, aoFechar }: PropsCalendario) {
  const diaDeHoje = hoje(hojeEm)
  const [foco, setFoco] = useState(() => limitar(selecionada ?? diaDeHoje, min, max))
  const caixa = useRef<HTMLDivElement>(null)
  const celulaAtiva = useRef<HTMLTableCellElement>(null)
  // Só puxa o foco pra célula quando a mudança veio das setas. Clicar em "próximo mês"
  // troca a data em foco mas deixa o foco no botão, pra dar pra clicar de novo.
  const focarCelula = useRef(false)
  const id = useId()

  useFlutuante(ancora, caixa, { aberto: true, lado: 'baixo', alinhamento: 'inicio', distancia: 6 })
  useArmadilhaFoco(caixa, { ativo: true, focoInicial: celulaAtiva, focoFinal: botao, aoEsc: aoFechar })
  useCliqueFora([caixa, botao], true, aoFechar)

  useLayoutEffect(() => {
    if (!focarCelula.current) return
    focarCelula.current = false
    celulaAtiva.current?.focus()
  }, [foco])

  function aoTeclar(evento: KeyboardEvent<HTMLTableElement>) {
    const nova = moverPorTecla(foco, evento.key, evento.shiftKey, primeiroDia)
    if (nova) {
      evento.preventDefault()
      focarCelula.current = true
      setFoco(nova)
      return
    }
    if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault()
      if (!foraDoIntervalo(foco, min, max)) aoEscolher(foco)
    }
  }

  const semanas = gradeDoMes(foco.getFullYear(), foco.getMonth(), primeiroDia)
  const cabecalho = diasDaSemana(primeiroDia)
  const navegar = (d: Date) => setFoco(d)

  return (
    <Portal>
      {/* div com role e não <dialog>: o <dialog> nativo em modo não modal não prende o foco nem
          trata o Esc, e em modo modal (showModal) iria pra camada do topo por cima de tudo. */}
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
      <div ref={caixa} role="dialog" aria-modal="true" aria-label={`${rotulo}: escolher data`} className="tr-calendario">
        <div className="tr-calendario-topo">
          <button type="button" className="tr-calendario-nav" aria-label="Ano anterior" onClick={() => navegar(somarAnos(foco, -1))}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 6l-6 6 6 6M18 6l-6 6 6 6" />
            </svg>
          </button>
          <button type="button" className="tr-calendario-nav" aria-label="Mês anterior" onClick={() => navegar(somarMeses(foco, -1))}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
          <h2 id={`${id}mes`} className="tr-calendario-mes" aria-live="polite">
            {nomeDoMes(foco)}
          </h2>
          <button type="button" className="tr-calendario-nav" aria-label="Próximo mês" onClick={() => navegar(somarMeses(foco, 1))}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
          <button type="button" className="tr-calendario-nav" aria-label="Próximo ano" onClick={() => navegar(somarAnos(foco, 1))}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l6 6-6 6M12 6l6 6-6 6" />
            </svg>
          </button>
        </div>
        {/* <table role="grid"> é o que o APG usa no calendário: mantém cabeçalho de coluna (o dia da semana)
            e o leitor de tela anuncia "quinta-feira, coluna 5" ao navegar. */}
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-to-interactive-role */}
        <table role="grid" aria-labelledby={`${id}mes`} className="tr-calendario-grade" onKeyDown={aoTeclar}>
          <thead>
            <tr>
              {cabecalho.map((d) => (
                <th key={d.longo} scope="col" abbr={d.longo}>
                  {d.curto}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {semanas.map((semana, s) => (
              <tr key={s}>
                {semana.map((dia, i) => {
                  // Célula vazia (dia de outro mês): sem conteúdo, o leitor de tela pula.
                  // oxlint-disable-next-line jsx-a11y/control-has-associated-label
                  if (!dia) return <td key={i} className="tr-calendario-vazio" />
                  const emFoco = mesmoDia(dia, foco)
                  const indisponivel = foraDoIntervalo(dia, min, max)
                  return (
                    <td
                      key={i}
                      ref={emFoco ? celulaAtiva : undefined}
                      tabIndex={emFoco ? 0 : -1}
                      data-data={chave(dia)}
                      aria-selected={mesmoDia(dia, selecionada)}
                      aria-current={mesmoDia(dia, diaDeHoje) ? 'date' : undefined}
                      aria-disabled={indisponivel || undefined}
                      aria-label={dataPorExtenso(dia)}
                      className="tr-calendario-dia"
                      onClick={() => {
                        if (indisponivel) return
                        aoEscolher(dia)
                      }}
                    >
                      {dia.getDate()}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="tr-calendario-dica">Setas mudam o dia · PageUp/PageDown, o mês · Shift junto, o ano</p>
      </div>
    </Portal>
  )
}
