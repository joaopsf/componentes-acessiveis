import { useState } from 'react'
import { Accordion, Switch } from '../../biblioteca'
import { Demo, Pagina, SEM_PADRAO, useEventos } from '../ui/Pagina'

const codigo = `<Accordion tipo="unico" valorPadrao={['prazo']} nivel={3}>
  <Accordion.Item valor="prazo">
    <Accordion.Cabecalho>Qual o prazo de entrega?</Accordion.Cabecalho>
    <Accordion.Painel>De 3 a 5 dias úteis.</Accordion.Painel>
  </Accordion.Item>
  <Accordion.Item valor="troca">
    <Accordion.Cabecalho>Posso trocar?</Accordion.Cabecalho>
    <Accordion.Painel>Em até 7 dias.</Accordion.Painel>
  </Accordion.Item>
</Accordion>`

const PERGUNTAS = [
  {
    valor: 'prazo',
    pergunta: 'Qual o prazo de entrega?',
    resposta: 'De 3 a 5 dias úteis pra capitais e até 10 pro interior. O código de rastreio chega por e-mail.',
  },
  {
    valor: 'troca',
    pergunta: 'Posso trocar ou devolver?',
    resposta: 'Em até 7 dias depois de receber, sem precisar explicar o motivo. O frete da devolução é por nossa conta.',
  },
  { valor: 'pagamento', pergunta: 'Quais formas de pagamento?', resposta: 'Pix, boleto e cartão em até 6 vezes sem juros.' },
  { valor: 'nota', pergunta: 'Nota fiscal (em breve)', resposta: '', desabilitado: true },
  {
    valor: 'cancelar',
    pergunta: 'Como cancelo um pedido?',
    resposta: 'Pelo menu Pedidos, enquanto ele não foi enviado. Depois disso, vira devolução.',
  },
]

export function PaginaAccordion() {
  const [multiplo, setMultiplo] = useState(false)
  const [eventos, registrar] = useEventos()

  return (
    <Pagina
      titulo="Accordion"
      resumo="Lista de seções que abrem e fecham. Cada cabeçalho é um botão dentro de um heading de verdade. Modo único (abrir um fecha o outro) ou múltiplo."
      apg={{ nome: 'Accordion', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/accordion/' }}
      codigo={codigo}
      pecas={[
        {
          nome: 'Accordion',
          props: [
            { nome: 'tipo', tipo: "'unico' | 'multiplo'", padrao: "'unico'", descricao: 'Único: abrir um fecha o outro.' },
            { nome: 'valor', tipo: 'string[]', padrao: SEM_PADRAO, descricao: 'Controlado: os itens abertos.' },
            { nome: 'valorPadrao', tipo: 'string[]', padrao: '[]', descricao: 'Não controlado.' },
            { nome: 'aoMudar', tipo: '(abertos: string[]) => void', padrao: SEM_PADRAO, descricao: 'Chamado ao abrir ou fechar.' },
            {
              nome: 'recolhivel',
              tipo: 'boolean',
              padrao: 'true',
              descricao: 'No modo único, deixa fechar o aberto e ficar com todos fechados.',
            },
            {
              nome: 'nivel',
              tipo: '2 | 3 | 4 | 5 | 6',
              padrao: '3',
              descricao: 'Nível do heading de cada cabeçalho, pra encaixar na hierarquia da página.',
            },
          ],
        },
        {
          nome: 'Accordion.Item',
          props: [
            { nome: 'valor', tipo: 'string', descricao: 'Identifica o item.' },
            { nome: 'desabilitado', tipo: 'boolean', padrao: 'false', descricao: 'Não abre e sai das setas.' },
          ],
        },
        {
          nome: 'Accordion.Painel',
          props: [
            {
              nome: 'comoRegiao',
              tipo: 'boolean',
              padrao: 'true',
              descricao: 'Vira landmark (section nomeada). Desligue em lista com mais de 6 itens.',
            },
          ],
        },
      ]}
      teclado={[
        { teclas: ['Enter', 'Espaço'], acao: 'Abre ou fecha o item focado.' },
        { teclas: ['Tab'], acao: 'Próximo cabeçalho ou o conteúdo do painel aberto.' },
        { teclas: ['↓', '↑'], acao: 'Próximo ou anterior cabeçalho, dando a volta.' },
        { teclas: ['Home', 'End'], acao: 'Primeiro ou último cabeçalho.' },
      ]}
      notas={[
        <>
          <code>&lt;h3&gt;&lt;button aria-expanded aria-controls&gt;</code>: quem navega por títulos no leitor de tela (atalho H) acha as
          seções, e o botão diz se está aberto.
        </>,
        <>
          O painel é uma <code>&lt;section&gt;</code> nomeada pelo cabeçalho. O APG sugere tirar isso quando há muitos itens, pra não lotar
          a lista de landmarks: <code>comoRegiao={'{false}'}</code>.
        </>,
        <>
          No modo único sem recolher, o item aberto recebe <code>aria-disabled="true"</code>: o leitor de tela avisa que aquele botão não
          fecha.
        </>,
        <>A seta gira e o item aberto muda de cor, mas quem diz o estado é o aria-expanded.</>,
        <>As setas só andam entre os cabeçalhos deste accordion, não entram num accordion aninhado dentro de um painel.</>,
      ]}
    >
      <Demo titulo="Perguntas frequentes" eventos={eventos}>
        <div className="pilha">
          <Switch marcado={multiplo} aoMudar={setMultiplo}>
            Vários abertos ao mesmo tempo
          </Switch>
          <Accordion
            key={String(multiplo)}
            tipo={multiplo ? 'multiplo' : 'unico'}
            valorPadrao={['prazo']}
            aoMudar={(v) => registrar(`aoMudar([${v.map((x) => `"${x}"`).join(', ')}])`)}
          >
            {PERGUNTAS.map((p) => (
              <Accordion.Item key={p.valor} valor={p.valor} desabilitado={p.desabilitado}>
                <Accordion.Cabecalho>{p.pergunta}</Accordion.Cabecalho>
                <Accordion.Painel>{p.resposta}</Accordion.Painel>
              </Accordion.Item>
            ))}
          </Accordion>
        </div>
      </Demo>
    </Pagina>
  )
}
