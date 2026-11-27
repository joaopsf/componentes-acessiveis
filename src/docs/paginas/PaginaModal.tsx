import { useRef, useState } from 'react'
import { Modal, SeletorData, useToast } from '../../biblioteca'
import { Icone } from '../ui/Icone'
import { Demo, Pagina, SEM_PADRAO, useEventos } from '../ui/Pagina'

const codigo = `<Modal>
  <Modal.Gatilho className="tr-botao">Excluir projeto</Modal.Gatilho>
  <Modal.Conteudo papel="alertdialog" focoInicial={cancelar}>
    <Modal.Titulo>Excluir “Site novo”?</Modal.Titulo>
    <Modal.Descricao>Os 14 arquivos vão junto. Não dá pra desfazer.</Modal.Descricao>
    <Modal.Fechar ref={cancelar}>Cancelar</Modal.Fechar>
    <Modal.Fechar onClick={excluir}>Excluir</Modal.Fechar>
  </Modal.Conteudo>
</Modal>

// Controlado: o estado mora em quem usa.
const [aberto, setAberto] = useState(false)
<Modal aberto={aberto} aoMudarAberto={setAberto}>...</Modal>`

export function PaginaModal() {
  const { mostrar } = useToast()
  const cancelar = useRef<HTMLButtonElement>(null)
  const [aberto, setAberto] = useState(false)
  const [eventos, registrar] = useEventos()

  return (
    <Pagina
      titulo="Modal"
      resumo="Caixa de diálogo que bloqueia o resto da página até ser respondida. Prende o foco, fecha no Esc, devolve o foco pra quem abriu, deixa o fundo inerte e trava a rolagem."
      apg={{ nome: 'Dialog (Modal)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/' }}
      codigo={codigo}
      pecas={[
        {
          nome: 'Modal',
          props: [
            { nome: 'aberto', tipo: 'boolean', padrao: SEM_PADRAO, descricao: 'Controlado: se o modal está aberto.' },
            { nome: 'abertoPadrao', tipo: 'boolean', padrao: 'false', descricao: 'Não controlado: estado inicial.' },
            {
              nome: 'aoMudarAberto',
              tipo: '(aberto: boolean) => void',
              padrao: SEM_PADRAO,
              descricao: 'Chamado ao abrir e ao fechar (Esc, fundo, botão).',
            },
          ],
        },
        {
          nome: 'Modal.Conteudo',
          props: [
            {
              nome: 'papel',
              tipo: "'dialog' | 'alertdialog'",
              padrao: "'dialog'",
              descricao: 'alertdialog pra confirmação que exige resposta.',
            },
            {
              nome: 'focoInicial',
              tipo: 'RefObject<HTMLElement>',
              padrao: 'primeiro focável',
              descricao: 'Quem recebe o foco ao abrir. Em ação destrutiva, aponte pro Cancelar.',
            },
            {
              nome: 'fecharAoClicarFora',
              tipo: 'boolean',
              padrao: 'true',
              descricao: 'Desligue em formulário longo, onde um clique sem querer perde o que foi digitado.',
            },
            {
              nome: 'ref',
              tipo: 'Ref<HTMLDivElement>',
              padrao: SEM_PADRAO,
              descricao: 'Ref da caixa (role="dialog"). No React 19 é prop comum.',
            },
          ],
        },
        {
          nome: 'Modal.Gatilho / Fechar',
          props: [
            {
              nome: '...button',
              tipo: 'ComponentProps<"button">',
              padrao: SEM_PADRAO,
              descricao: 'Props de botão. Um onClick que chama preventDefault() cancela o abrir/fechar.',
            },
          ],
        },
      ]}
      teclado={[
        { teclas: ['Tab'], acao: 'Próximo elemento dentro do modal. Do último volta pro primeiro.' },
        { teclas: ['Shift + Tab'], acao: 'Elemento anterior. Do primeiro vai pro último.' },
        { teclas: ['Esc'], acao: 'Fecha. Com modal dentro de modal, fecha só o de cima.' },
      ]}
      notas={[
        <>
          <code>role="dialog"</code> com <code>aria-modal="true"</code>, nome vindo do <code>Modal.Titulo</code> (aria-labelledby) e
          descrição do <code>Modal.Descricao</code> (aria-describedby, só quando existe).
        </>,
        <>
          O resto da página ganha <code>inert</code> e <code>aria-hidden</code>: o leitor de tela não “escapa” pro fundo e o clique não
          chega lá. A região de toasts fica de fora disso, pra um aviso disparado de dentro do modal ainda ser lido.
        </>,
        <>
          Ao fechar, o fundo deixa de ser inerte antes de o foco voltar pro botão. Na ordem contrária o foco se perde, porque elemento
          inerte não recebe foco.
        </>,
        <>A rolagem trava no &lt;html&gt; e a largura da barra de rolagem é compensada, pra página não pular pro lado.</>,
        <>No celular o modal vira uma folha presa embaixo, ao alcance do polegar.</>,
        <>
          Por que não o <code>&lt;dialog&gt;</code> nativo? Em produto eu começaria por ele. Aqui o pedido é mostrar o mecanismo, e ainda
          ganho a pilha de modais e a trava de rolagem, que o nativo não resolve sozinho.
        </>,
      ]}
    >
      <Demo titulo="Confirmação destrutiva" descricao="alertdialog com o foco começando no Cancelar, não no Excluir." eventos={eventos}>
        <Modal aoMudarAberto={(a) => registrar(`aoMudarAberto(${a})`)}>
          <Modal.Gatilho className="tr-botao" data-variante="perigo">
            <Icone nome="lixeira" />
            Excluir projeto
          </Modal.Gatilho>
          <Modal.Conteudo papel="alertdialog" focoInicial={cancelar}>
            <Modal.Titulo>Excluir “Site novo”?</Modal.Titulo>
            <Modal.Descricao>Os 14 arquivos do projeto vão junto. Não dá pra desfazer.</Modal.Descricao>
            <div className="acoes">
              <Modal.Fechar ref={cancelar} className="tr-botao">
                Cancelar
              </Modal.Fechar>
              <Modal.Fechar
                className="tr-botao"
                data-variante="perigo"
                onClick={() =>
                  mostrar({
                    titulo: 'Projeto excluído',
                    tipo: 'sucesso',
                    acao: { rotulo: 'Desfazer', aoClicar: () => mostrar({ titulo: 'Projeto restaurado' }) },
                  })
                }
              >
                <Icone nome="lixeira" />
                Excluir
              </Modal.Fechar>
            </div>
          </Modal.Conteudo>
        </Modal>
      </Demo>

      <Demo
        titulo="Formulário, controlado"
        descricao="O estado mora fora. Clicar no fundo não fecha, pra não perder o que foi digitado. Tem um seletor de data dentro: o calendário abre por cima do modal."
      >
        <button type="button" className="tr-botao" onClick={() => setAberto(true)}>
          <Icone nome="mais" />
          Nova tarefa
        </button>
        <span className="estado">
          estado: <code>{aberto ? 'aberto' : 'fechado'}</code>
        </span>
        <Modal aberto={aberto} aoMudarAberto={setAberto}>
          <Modal.Conteudo fecharAoClicarFora={false}>
            <Modal.Titulo>Nova tarefa</Modal.Titulo>
            <form
              className="formulario"
              onSubmit={(e) => {
                e.preventDefault()
                setAberto(false)
                mostrar({ titulo: 'Tarefa criada', tipo: 'sucesso' })
              }}
            >
              <label className="campo">
                <span>Título</span>
                <input required className="entrada" name="titulo" />
              </label>
              <SeletorData rotulo="Prazo" ajuda="Formato dd/mm/aaaa." />
              <Modal>
                <Modal.Gatilho className="tr-botao" data-variante="fantasma">
                  <Icone nome="ajuda" />O que é prazo?
                </Modal.Gatilho>
                <Modal.Conteudo>
                  <Modal.Titulo>Prazo</Modal.Titulo>
                  <Modal.Descricao>Modal dentro de modal: o Esc fecha só este, e o foco volta pro botão que o abriu.</Modal.Descricao>
                  <Modal.Fechar className="tr-botao" data-variante="primario">
                    Entendi
                  </Modal.Fechar>
                </Modal.Conteudo>
              </Modal>
              <div className="acoes">
                <Modal.Fechar className="tr-botao">Cancelar</Modal.Fechar>
                <button type="submit" className="tr-botao" data-variante="primario">
                  <Icone nome="concluir" />
                  Criar
                </button>
              </div>
            </form>
          </Modal.Conteudo>
        </Modal>
      </Demo>
    </Pagina>
  )
}
