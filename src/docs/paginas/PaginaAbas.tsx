import { useState } from 'react'
import { Abas, Switch, type Ativacao } from '../../biblioteca'
import { Demo, Pagina, SEM_PADRAO, useEventos } from '../ui/Pagina'

const codigo = `<Abas valorPadrao="resumo" ativacao="manual" aoMudar={carregar}>
  <Abas.Lista aria-label="Pedido 1042">
    <Abas.Aba valor="resumo">Resumo</Abas.Aba>
    <Abas.Aba valor="itens">Itens</Abas.Aba>
    <Abas.Aba valor="nota" disabled>Nota fiscal</Abas.Aba>
  </Abas.Lista>
  <Abas.Painel valor="resumo">...</Abas.Painel>
  <Abas.Painel valor="itens" manterMontado>...</Abas.Painel>
</Abas>`

function Pedido({ ativacao, aoMudar }: { ativacao: Ativacao; aoMudar: (v: string) => void }) {
  return (
    <Abas valorPadrao="resumo" ativacao={ativacao} aoMudar={aoMudar}>
      <Abas.Lista aria-label="Pedido 1042">
        <Abas.Aba valor="resumo">Resumo</Abas.Aba>
        <Abas.Aba valor="itens">Itens</Abas.Aba>
        <Abas.Aba valor="entrega">Entrega</Abas.Aba>
        <Abas.Aba valor="nota" disabled>
          Nota fiscal
        </Abas.Aba>
        <Abas.Aba valor="historico">Histórico</Abas.Aba>
      </Abas.Lista>
      <Abas.Painel valor="resumo">
        <dl className="ficha">
          <dt>Cliente</dt>
          <dd>Mercado Boa Vista</dd>
          <dt>Total</dt>
          <dd>R$ 1.284,90</dd>
          <dt>Situação</dt>
          <dd>Pago</dd>
        </dl>
      </Abas.Painel>
      <Abas.Painel valor="itens">
        <ul className="lista-simples">
          <li>12 × Café torrado 500 g</li>
          <li>6 × Filtro de papel 103</li>
          <li>2 × Garrafa térmica 1 L</li>
        </ul>
      </Abas.Painel>
      <Abas.Painel valor="entrega">Transportadora, previsão de 3 dias úteis.</Abas.Painel>
      <Abas.Painel valor="nota">A nota sai quando o pagamento compensar.</Abas.Painel>
      <Abas.Painel valor="historico">Criado ontem às 14:02 · Pago hoje às 09:15</Abas.Painel>
    </Abas>
  )
}

export function PaginaAbas() {
  const [manual, setManual] = useState(false)
  const [eventos, registrar] = useEventos()
  const [aba, setAba] = useState('conta')

  return (
    <Pagina
      titulo="Abas"
      resumo="Mostra um painel por vez dentro do mesmo espaço. Só a aba ativa entra no Tab; as setas andam entre as abas. Ativação automática ou manual."
      apg={{ nome: 'Tabs', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/' }}
      codigo={codigo}
      pecas={[
        {
          nome: 'Abas',
          props: [
            { nome: 'valor', tipo: 'string', padrao: SEM_PADRAO, descricao: 'Controlado: a aba selecionada.' },
            { nome: 'valorPadrao', tipo: 'string', padrao: "''", descricao: 'Não controlado: a aba inicial. Passe sempre um dos dois.' },
            { nome: 'aoMudar', tipo: '(valor: string) => void', padrao: SEM_PADRAO, descricao: 'Chamado quando outra aba é selecionada.' },
            {
              nome: 'ativacao',
              tipo: "'automatica' | 'manual'",
              padrao: "'automatica'",
              descricao: 'Manual quando trocar de painel custa (busca na API, gráfico pesado).',
            },
            {
              nome: 'orientacao',
              tipo: "'horizontal' | 'vertical'",
              padrao: "'horizontal'",
              descricao: 'Define se as setas são ← → ou ↑ ↓.',
            },
          ],
        },
        {
          nome: 'Abas.Aba',
          props: [
            { nome: 'valor', tipo: 'string', descricao: 'Liga a aba ao painel de mesmo valor.' },
            { nome: 'disabled', tipo: 'boolean', padrao: 'false', descricao: 'Fica de fora das setas.' },
          ],
        },
        {
          nome: 'Abas.Painel',
          props: [
            { nome: 'valor', tipo: 'string', descricao: 'Mesmo valor da aba.' },
            {
              nome: 'manterMontado',
              tipo: 'boolean',
              padrao: 'false',
              descricao: 'Esconde em vez de desmontar, pra não perder estado de formulário.',
            },
          ],
        },
      ]}
      teclado={[
        { teclas: ['Tab'], acao: 'Entra na aba selecionada; o próximo Tab vai pro painel.' },
        { teclas: ['←', '→'], acao: 'Aba anterior ou próxima, dando a volta. Na automática, já troca o painel.' },
        { teclas: ['↑', '↓'], acao: 'O mesmo, quando a orientação é vertical.' },
        { teclas: ['Home', 'End'], acao: 'Primeira ou última aba.' },
        { teclas: ['Enter', 'Espaço'], acao: 'Na ativação manual, troca pro painel da aba focada.' },
      ]}
      notas={[
        <>
          <code>tablist</code>, <code>tab</code> e <code>tabpanel</code>, com <code>aria-selected</code>, <code>aria-controls</code> e o
          painel nomeado pela aba (<code>aria-labelledby</code>).
        </>,
        <>
          Tabindex móvel: só a aba selecionada tem <code>tabindex="0"</code>. Uma lista de 8 abas custa 1 Tab, não 8.
        </>,
        <>O painel entra no Tab mesmo sem nada focável dentro, pra quem usa leitor de tela chegar no conteúdo.</>,
        <>A aba ativa tem barra embaixo, não só cor diferente: quem não distingue cor também vê qual é.</>,
        <>
          <code>aria-orientation</code> acompanha a orientação, e no celular a lista vertical continua em coluna, pra tecla anunciada bater
          com a posição na tela.
        </>,
      ]}
    >
      <Demo
        titulo="Pedido"
        descricao={
          <>
            Com a ativação manual, as setas só movem o foco e o painel troca no <kbd>Enter</kbd>.
          </>
        }
        eventos={eventos}
      >
        <div className="pilha">
          <Switch marcado={manual} aoMudar={setManual} descricao="Repare no painel enquanto anda com as setas.">
            Ativação manual
          </Switch>
          <Pedido
            key={manual ? 'manual' : 'auto'}
            ativacao={manual ? 'manual' : 'automatica'}
            aoMudar={(v) => registrar(`aoMudar("${v}")`)}
          />
        </div>
      </Demo>

      <Demo titulo="Vertical e controlada" descricao="Setas pra cima e pra baixo. O valor mora fora do componente.">
        <div className="pilha">
          <span className="estado">
            valor: <code>{aba}</code>
          </span>
          <Abas valor={aba} aoMudar={setAba} orientacao="vertical">
            <Abas.Lista aria-label="Configurações">
              <Abas.Aba valor="conta">Conta</Abas.Aba>
              <Abas.Aba valor="seguranca">Segurança</Abas.Aba>
              <Abas.Aba valor="avisos">Avisos</Abas.Aba>
            </Abas.Lista>
            <Abas.Painel valor="conta">Nome, e-mail e foto.</Abas.Painel>
            <Abas.Painel valor="seguranca">Senha e verificação em duas etapas.</Abas.Painel>
            <Abas.Painel valor="avisos">O que chega por e-mail e no celular.</Abas.Painel>
          </Abas>
        </div>
      </Demo>
    </Pagina>
  )
}
