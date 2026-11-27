import { useState } from 'react'
import { Menu } from '../../biblioteca'
import { Icone } from '../ui/Icone'
import { Demo, Pagina, SEM_PADRAO, useEventos } from '../ui/Pagina'

const codigo = `<Menu>
  <Menu.Gatilho className="tr-botao">Ações</Menu.Gatilho>
  <Menu.Lista>
    <Menu.Item aoSelecionar={editar}>Editar</Menu.Item>
    <Menu.Item aoSelecionar={exportar} textoBusca="Exportar">
      <IconeBaixar /> Exportar <kbd>Ctrl+E</kbd>
    </Menu.Item>
    <Menu.Item desabilitado>Arquivar</Menu.Item>
    <Menu.Separador />
    <Menu.Item aoSelecionar={excluir}>Excluir</Menu.Item>
  </Menu.Lista>
</Menu>

// Opção marcada (vira menuitemradio)
<Menu.Item marcado={ordem === 'nome'} aoSelecionar={() => setOrdem('nome')}>Nome</Menu.Item>`

const ORDENS = [
  { id: 'recentes', nome: 'Mais recentes' },
  { id: 'nome', nome: 'Nome' },
  { id: 'tamanho', nome: 'Tamanho' },
]

export function PaginaMenu() {
  const [eventos, registrar] = useEventos()
  const [ordem, setOrdem] = useState('recentes')

  return (
    <Pagina
      titulo="Menu suspenso"
      resumo="Botão que abre uma lista de ações. Setas andam entre os itens, digitar as primeiras letras pula pro item (typeahead), Esc fecha e devolve o foco."
      apg={{ nome: 'Menu Button', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/' }}
      codigo={codigo}
      pecas={[
        {
          nome: 'Menu',
          props: [
            { nome: 'aberto', tipo: 'boolean', padrao: SEM_PADRAO, descricao: 'Controlado.' },
            { nome: 'abertoPadrao', tipo: 'boolean', padrao: 'false', descricao: 'Não controlado.' },
            { nome: 'aoMudarAberto', tipo: '(aberto: boolean) => void', padrao: SEM_PADRAO, descricao: 'Abriu ou fechou.' },
          ],
        },
        {
          nome: 'Menu.Lista',
          props: [
            { nome: 'lado', tipo: "'baixo' | 'cima' | ...", padrao: "'baixo'", descricao: 'Lado preferido. Vira sozinho se não couber.' },
            { nome: 'alinhamento', tipo: "'inicio' | 'centro' | 'fim'", padrao: "'inicio'", descricao: 'Alinhamento com o botão.' },
          ],
        },
        {
          nome: 'Menu.Item',
          props: [
            { nome: 'aoSelecionar', tipo: '() => void', padrao: SEM_PADRAO, descricao: 'A ação. O menu fecha e o foco volta pro botão.' },
            {
              nome: 'desabilitado',
              tipo: 'boolean',
              padrao: 'false',
              descricao: 'Continua focável (a pessoa descobre que a opção existe), mas não executa.',
            },
            { nome: 'marcado', tipo: 'boolean', padrao: SEM_PADRAO, descricao: 'Com valor, vira menuitemradio com aria-checked.' },
            {
              nome: 'textoBusca',
              tipo: 'string',
              padrao: 'o texto do item',
              descricao: 'Texto do typeahead quando o item tem ícone ou atalho.',
            },
          ],
        },
      ]}
      teclado={[
        { teclas: ['Enter', 'Espaço', '↓'], acao: 'No botão: abre e foca o primeiro item.' },
        { teclas: ['↑'], acao: 'No botão: abre e foca o último item.' },
        { teclas: ['↓', '↑'], acao: 'Próximo ou anterior, dando a volta.' },
        { teclas: ['Home', 'End'], acao: 'Primeiro ou último item.' },
        { teclas: ['Letras'], acao: 'Pula pro item que começa com o que foi digitado. A mesma letra repetida passa pelos itens com ela.' },
        { teclas: ['Enter', 'Espaço'], acao: 'Executa o item e fecha.' },
        { teclas: ['Esc', 'Tab'], acao: 'Fecha e devolve o foco pro botão.' },
      ]}
      notas={[
        <>
          Botão com <code>aria-haspopup="menu"</code> e <code>aria-expanded</code>; lista com <code>role="menu"</code> nomeada pelo botão;
          itens <code>menuitem</code> (ou <code>menuitemradio</code> com <code>aria-checked</code>).
        </>,
        <>
          O foco vai de verdade pro item (não aria-activedescendant). Passar o mouse também move o foco, então nunca há dois itens “ativos”.
        </>,
        <>Typeahead ignora acento e caixa: “exp” acha “Exportar” e “edic” acha “Edição”. A busca zera depois de meio segundo parado.</>,
        <>
          Menu é pra <b>ações</b>. Pra escolher um valor de formulário o certo é listbox ou combobox, que o leitor de tela anuncia como
          campo.
        </>,
        <>
          A lista vai pra um portal no fim do &lt;body&gt;, então não é cortada por overflow do pai. Por isso o Tab fecha e volta pro botão,
          em vez de seguir pro fim da página.
        </>,
        <>Dentro de um modal, o Esc fecha só o menu.</>,
      ]}
    >
      <Demo titulo="Ações de um arquivo" descricao="Abra e digite “e”, “e” de novo, depois “ex”." eventos={eventos}>
        <Menu aoMudarAberto={(a) => registrar(`aoMudarAberto(${a})`)}>
          <Menu.Gatilho className="tr-botao">
            <Icone nome="pontos" />
            Ações
          </Menu.Gatilho>
          <Menu.Lista>
            <Menu.Item aoSelecionar={() => registrar('aoSelecionar: editar')}>
              <Icone nome="editar" />
              Editar
            </Menu.Item>
            <Menu.Item aoSelecionar={() => registrar('aoSelecionar: duplicar')}>
              <Icone nome="duplicar" />
              Duplicar
            </Menu.Item>
            <Menu.Item textoBusca="Exportar" aoSelecionar={() => registrar('aoSelecionar: exportar')}>
              <Icone nome="baixar" />
              Exportar <kbd>Ctrl+E</kbd>
            </Menu.Item>
            <Menu.Item desabilitado aoSelecionar={() => registrar('não deveria aparecer')}>
              <Icone nome="arquivo" />
              Arquivar (sem permissão)
            </Menu.Item>
            <Menu.Separador />
            <Menu.Item aoSelecionar={() => registrar('aoSelecionar: excluir')}>
              <Icone nome="lixeira" />
              Excluir
            </Menu.Item>
          </Menu.Lista>
        </Menu>
      </Demo>

      <Demo titulo="Opção marcada" descricao="menuitemradio: o leitor de tela anuncia qual está marcada.">
        <div className="linha">
          <Menu>
            <Menu.Gatilho className="tr-botao">Ordenar: {ORDENS.find((o) => o.id === ordem)?.nome}</Menu.Gatilho>
            <Menu.Lista>
              {ORDENS.map((o) => (
                <Menu.Item key={o.id} marcado={ordem === o.id} aoSelecionar={() => setOrdem(o.id)}>
                  {o.nome}
                </Menu.Item>
              ))}
            </Menu.Lista>
          </Menu>
          <p className="nota-lado">Este fica na borda direita no celular: a lista vira pra caber.</p>
        </div>
      </Demo>
    </Pagina>
  )
}
