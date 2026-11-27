import { useState } from 'react'
import { SeletorData } from '../../biblioteca'
import { formatar, hoje, somarDias } from '../../biblioteca/seletor-data/datas'
import { Demo, Pagina, SEM_PADRAO, useEventos } from '../ui/Pagina'

const codigo = `// Não controlado
<SeletorData rotulo="Data de nascimento" ajuda="Formato dd/mm/aaaa." />

// Controlado, com intervalo
const [entrega, setEntrega] = useState<Date | null>(null)
<SeletorData
  rotulo="Entrega"
  valor={entrega}
  aoMudar={setEntrega}
  min={amanha}
  max={daquiA60Dias}
  obrigatorio
/>`

export function PaginaSeletorData() {
  const [eventos, registrar] = useEventos()
  const amanha = somarDias(hoje(), 1)
  const limite = somarDias(hoje(), 60)
  const [entrega, setEntrega] = useState<Date | null>(null)

  return (
    <Pagina
      titulo="Seletor de data"
      resumo="Campo de data em pt-BR que aceita digitação (26/11/2026) e tem um calendário em grade pra quem prefere escolher. Setas andam por dia, PageUp/PageDown por mês e, com Shift, por ano."
      apg={{ nome: 'Date Picker Dialog', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/' }}
      codigo={codigo}
      pecas={[
        {
          nome: 'SeletorData',
          props: [
            { nome: 'rotulo', tipo: 'string', descricao: 'Nome visível do campo. Também nomeia o calendário.' },
            { nome: 'valor', tipo: 'Date | null', padrao: SEM_PADRAO, descricao: 'Controlado.' },
            { nome: 'valorPadrao', tipo: 'Date | null', padrao: 'null', descricao: 'Não controlado.' },
            {
              nome: 'aoMudar',
              tipo: '(data: Date | null) => void',
              padrao: SEM_PADRAO,
              descricao: 'Data à meia-noite local. Sair do campo sem mudar nada não chama.',
            },
            {
              nome: 'min / max',
              tipo: 'Date',
              padrao: SEM_PADRAO,
              descricao: 'Fora disso o dia aparece riscado e não pode ser escolhido.',
            },
            { nome: 'ajuda', tipo: 'string', padrao: SEM_PADRAO, descricao: 'Texto abaixo do campo, ligado por aria-describedby.' },
            {
              nome: 'primeiroDiaDaSemana',
              tipo: 'number',
              padrao: '0 (domingo)',
              descricao: 'Como no calendário brasileiro. 1 = segunda.',
            },
            { nome: 'obrigatorio', tipo: 'boolean', padrao: 'false', descricao: 'Campo vazio vira erro ao sair.' },
            { nome: 'ref', tipo: 'Ref<HTMLInputElement>', padrao: SEM_PADRAO, descricao: 'Ref do campo de texto.' },
          ],
        },
      ]}
      teclado={[
        { teclas: ['← →'], acao: 'Dia anterior ou seguinte.' },
        { teclas: ['↑ ↓'], acao: 'Mesmo dia na semana anterior ou seguinte.' },
        { teclas: ['Home', 'End'], acao: 'Domingo ou sábado da semana.' },
        { teclas: ['PageUp', 'PageDown'], acao: 'Mês anterior ou seguinte (31/01 vira 28/02, não 03/03).' },
        { teclas: ['Shift + PageUp', 'Shift + PageDown'], acao: 'Ano anterior ou seguinte.' },
        { teclas: ['Enter', 'Espaço'], acao: 'Escolhe o dia, fecha e volta pro botão do calendário.' },
        { teclas: ['Esc'], acao: 'Fecha sem escolher.' },
        { teclas: ['Tab'], acao: 'Anda entre os botões de mês e ano e a grade, sem sair do calendário.' },
      ]}
      notas={[
        <>
          O campo de texto é o caminho principal: digitar é mais rápido que navegar num calendário, e é o que funciona melhor com leitor de
          tela. Aceita 26/11/2026, 26-11-26, 26.11.2026 e 26112026, e recusa data que não existe (31/02).
        </>,
        <>
          Calendário em <code>role="dialog"</code> com <code>&lt;table role="grid"&gt;</code>. Cada dia tem o nome por extenso
          (“quinta-feira, 26 de novembro de 2026”), <code>aria-selected</code> no escolhido e <code>aria-current="date"</code> no dia de
          hoje.
        </>,
        <>
          O título do mês é <code>aria-live</code>: ao virar o mês pelas setas, o leitor de tela anuncia “dezembro de 2026”.
        </>,
        <>
          Cabeçalho da semana com <code>abbr</code> (“dom” é lido como “domingo”). Mês, dias e nomes vêm do <code>Intl</code> em pt-BR.
        </>,
        <>A grade tem sempre 6 semanas, pra o calendário não mudar de altura ao trocar de mês e os botões não fugirem do dedo.</>,
        <>
          Erro de digitação aparece em texto, ligado ao campo por <code>aria-describedby</code>, com <code>aria-invalid</code>.
        </>,
      ]}
    >
      <Demo
        titulo="Entrega"
        descricao={`Só entre amanhã (${formatar(amanha)}) e ${formatar(limite)}. Tente digitar 31/02/2026.`}
        eventos={eventos}
      >
        <div className="pilha">
          <SeletorData
            rotulo="Data de entrega"
            valor={entrega}
            aoMudar={(d) => {
              setEntrega(d)
              registrar(`aoMudar(${d ? formatar(d) : 'null'})`)
            }}
            min={amanha}
            max={limite}
            obrigatorio
            ajuda="Formato dd/mm/aaaa."
          />
          <button type="button" className="tr-botao" onClick={() => setEntrega(somarDias(hoje(), 7))}>
            Daqui a uma semana (controlado)
          </button>
        </div>
      </Demo>
      <Demo titulo="Semana começando na segunda" descricao="Não controlado, sem limite.">
        <SeletorData rotulo="Início do contrato" primeiroDiaDaSemana={1} />
      </Demo>
    </Pagina>
  )
}
