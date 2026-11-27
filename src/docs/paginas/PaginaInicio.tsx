import { link, type IdPagina } from '../rota'
import { Icone } from '../ui/Icone'
import { Codigo } from '../ui/Pagina'

const COMPONENTES: { id: IdPagina; nome: string; resumo: string; destaque: string }[] = [
  { id: 'modal', nome: 'Modal', resumo: 'Diálogo que bloqueia o resto da página.', destaque: 'focus trap · inert · pilha' },
  { id: 'abas', nome: 'Abas', resumo: 'Um painel por vez no mesmo espaço.', destaque: 'ativação automática e manual' },
  { id: 'menu', nome: 'Menu suspenso', resumo: 'Lista de ações atrás de um botão.', destaque: 'setas · typeahead' },
  { id: 'toast', nome: 'Toast', resumo: 'Aviso curto que some sozinho.', destaque: 'fila · pausa · aria-live' },
  { id: 'seletor-data', nome: 'Seletor de data', resumo: 'Digitar ou escolher na grade.', destaque: 'PageUp/PageDown · pt-BR' },
  { id: 'tooltip', nome: 'Tooltip', resumo: 'Dica no hover e no foco.', destaque: 'não corta na borda' },
  { id: 'accordion', nome: 'Accordion', resumo: 'Seções que abrem e fecham.', destaque: 'heading + botão' },
  { id: 'switch', nome: 'Switch', resumo: 'Liga e desliga na hora.', destaque: 'role="switch"' },
]

const API = `// 1. Composto: cada peça é um componente, e o contexto liga tudo.
<Abas valorPadrao="resumo">
  <Abas.Lista aria-label="Pedido">
    <Abas.Aba valor="resumo">Resumo</Abas.Aba>
    <Abas.Aba valor="itens">Itens</Abas.Aba>
  </Abas.Lista>
  <Abas.Painel valor="resumo">...</Abas.Painel>
  <Abas.Painel valor="itens">...</Abas.Painel>
</Abas>

// 2. Não controlado (o componente guarda o estado) ou controlado (você guarda):
<Switch marcadoPadrao>Wi-Fi</Switch>
<Switch marcado={wifi} aoMudar={setWifi}>Wi-Fi</Switch>

// 3. ref como prop comum (React 19), sem forwardRef:
<Modal.Fechar ref={cancelar}>Cancelar</Modal.Fechar>`

export function PaginaInicio() {
  return (
    <article className="pagina">
      <header className="pagina-topo inicio-topo">
        <p className="sobretitulo">Biblioteca de componentes</p>
        <h1 tabIndex={-1} id="titulo-pagina">
          Componentes React acessíveis, feitos à mão
        </h1>
        <p className="pagina-resumo">
          Oito componentes sem nenhuma biblioteca de UI por baixo, seguindo o WAI-ARIA Authoring Practices. Cada página tem o exemplo
          funcionando, as props, o que cada tecla faz e o que o leitor de tela deve anunciar.
        </p>
      </header>

      <section aria-labelledby="sec-principios">
        <h2 id="sec-principios">Como foi pensada</h2>
        <ul className="principios">
          <li>
            <h3>Teclado primeiro</h3>
            <p>Toda interação tem caminho pelo teclado, com foco visível e devolvido pro lugar certo ao fechar.</p>
          </li>
          <li>
            <h3>API composta</h3>
            <p>
              <code>&lt;Modal.Titulo&gt;</code>, <code>&lt;Abas.Aba&gt;</code>: as peças se ligam por contexto, sem prop drilling nem ids na
              mão.
            </p>
          </li>
          <li>
            <h3>Tokens, não cores</h3>
            <p>Nenhum componente tem cor fixa. Claro e escuro trocam só os tokens, e um teste trava contraste abaixo de 4.5:1.</p>
          </li>
          <li>
            <h3>Testada de verdade</h3>
            <p>Cada componente tem testes de teclado e foco com Testing Library, e axe sem violações, aberto e fechado.</p>
          </li>
        </ul>
      </section>

      <section aria-labelledby="sec-componentes">
        <h2 id="sec-componentes">Componentes</h2>
        <ul className="cartoes">
          {COMPONENTES.map((c) => (
            <li key={c.id}>
              <a href={link(c.id)} className="cartao">
                <span className="cartao-nome">
                  {c.nome}
                  <Icone nome="seta" />
                </span>
                <span className="cartao-resumo">{c.resumo}</span>
                <span className="cartao-destaque">{c.destaque}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sec-api">
        <h2 id="sec-api">O padrão da API</h2>
        <Codigo codigo={API} />
      </section>
    </article>
  )
}
