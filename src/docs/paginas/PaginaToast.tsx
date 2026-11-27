import { useRef } from 'react'
import { useToast } from '../../biblioteca'
import { Icone } from '../ui/Icone'
import { Demo, Pagina, SEM_PADRAO } from '../ui/Pagina'

const codigo = `// Uma vez, perto da raiz:
<ProvedorToast limite={3} duracao={6000}>
  <App />
</ProvedorToast>

// Em qualquer lugar:
const { mostrar, fechar } = useToast()

mostrar({ titulo: 'Arquivo enviado', tipo: 'sucesso' })
mostrar({ titulo: 'Sem conexão', descricao: 'Tentando de novo.', tipo: 'erro' })
mostrar({ titulo: 'Item excluído', acao: { rotulo: 'Desfazer', aoClicar: restaurar } })

// Mesma chave substitui no lugar, em vez de empilhar:
mostrar({ titulo: 'Salvando...', chave: 'salvar' })
mostrar({ titulo: 'Salvo', tipo: 'sucesso', chave: 'salvar' })`

export function PaginaToast() {
  const { mostrar } = useToast()
  const contador = useRef(0)

  return (
    <Pagina
      titulo="Toast"
      resumo="Aviso curto que aparece no canto e some sozinho. Tem fila, pausa quando o mouse ou o foco estão em cima e é anunciado pelo leitor de tela sem tirar o foco do lugar."
      codigo={codigo}
      pecas={[
        {
          nome: 'ProvedorToast',
          props: [
            { nome: 'limite', tipo: 'number', padrao: '3', descricao: 'Quantos aparecem ao mesmo tempo. O resto espera na fila.' },
            {
              nome: 'duracao',
              tipo: 'number (ms)',
              padrao: '6000',
              descricao: 'Tempo padrão. Com ação, no mínimo 10 s. Erro não some sozinho.',
            },
            { nome: 'atalho', tipo: 'string', padrao: "'F8'", descricao: 'Tecla que leva o foco até os avisos.' },
          ],
        },
        {
          nome: 'mostrar()',
          props: [
            { nome: 'titulo', tipo: 'string', descricao: 'O aviso em si. Curto.' },
            { nome: 'descricao', tipo: 'string', padrao: SEM_PADRAO, descricao: 'Uma linha de detalhe.' },
            {
              nome: 'tipo',
              tipo: "'info' | 'sucesso' | 'erro'",
              padrao: "'info'",
              descricao: 'Erro vai pra região assertiva (interrompe a leitura).',
            },
            { nome: 'duracao', tipo: 'number | Infinity', padrao: 'do provedor', descricao: 'Sobrescreve o tempo deste aviso.' },
            {
              nome: 'chave',
              tipo: 'string',
              padrao: SEM_PADRAO,
              descricao: 'Aviso com a mesma chave substitui o anterior e reinicia o tempo.',
            },
            { nome: 'acao', tipo: '{ rotulo, aoClicar }', padrao: SEM_PADRAO, descricao: 'Um botão (Desfazer, Tentar de novo).' },
          ],
        },
      ]}
      teclado={[
        { teclas: ['F8'], acao: 'Leva o foco pro aviso mais antigo na tela.' },
        { teclas: ['Tab'], acao: 'Anda entre os botões dos avisos.' },
        { teclas: ['Esc'], acao: 'Fecha o aviso que está com o foco. O foco vai pro próximo aviso ou volta pra onde estava antes do F8.' },
      ]}
      notas={[
        <>
          As regiões ao vivo (<code>aria-live</code>) existem desde o carregamento da página. Região criada junto com o aviso não é
          anunciada pela maioria dos leitores de tela.
        </>,
        <>
          Duas regiões: erro em <code>assertive</code>, o resto em <code>polite</code>. O tipo vai escrito (“Erro:”), porque cor e ícone não
          chegam no leitor de tela.
        </>,
        <>
          O tempo pausa com o mouse em cima, com foco dentro e com a aba em segundo plano, e continua de onde parou (WCAG 2.2.1). A barra de
          tempo pausa junto.
        </>,
        <>Erro não some sozinho: a pessoa pode estar olhando outra coisa e perder a informação.</>,
        <>
          A região de avisos fica fora do <code>inert</code> do modal. Um “Salvo” disparado de dentro de um modal ainda é lido e pode ser
          fechado.
        </>,
        <>Toast não serve pra nada que a pessoa precise fazer. Pergunta ou confirmação vai num modal.</>,
      ]}
    >
      <Demo titulo="Tipos" descricao="Clique em vários seguidos: passam de 3, os outros esperam na fila.">
        <div className="linha">
          <button
            type="button"
            className="tr-botao"
            onClick={() => mostrar({ titulo: `Mensagem ${++contador.current} enviada`, tipo: 'sucesso' })}
          >
            <Icone nome="enviar" />
            Sucesso
          </button>
          <button
            type="button"
            className="tr-botao"
            onClick={() => mostrar({ titulo: 'Nova versão disponível', descricao: 'Atualize quando terminar o que está fazendo.' })}
          >
            <Icone nome="sino" />
            Aviso
          </button>
          <button
            type="button"
            className="tr-botao"
            onClick={() =>
              mostrar({ titulo: 'Não deu pra salvar', descricao: 'Sem conexão. Esse aviso só fecha quando você fechar.', tipo: 'erro' })
            }
          >
            <Icone nome="limpar" />
            Erro
          </button>
        </div>
      </Demo>

      <Demo titulo="Com ação e substituição" descricao="“Salvar” troca o aviso no lugar: Salvando... vira Salvo.">
        <div className="linha">
          <button
            type="button"
            className="tr-botao"
            onClick={() =>
              mostrar({
                titulo: 'Conversa arquivada',
                acao: { rotulo: 'Desfazer', aoClicar: () => mostrar({ titulo: 'Conversa de volta na caixa de entrada', tipo: 'sucesso' }) },
              })
            }
          >
            <Icone nome="arquivo" />
            Arquivar
          </button>
          <button
            type="button"
            className="tr-botao"
            onClick={() => {
              mostrar({ titulo: 'Salvando...', chave: 'salvar', duracao: Infinity })
              window.setTimeout(() => mostrar({ titulo: 'Salvo', tipo: 'sucesso', chave: 'salvar' }), 1200)
            }}
          >
            <Icone nome="concluir" />
            Salvar
          </button>
        </div>
      </Demo>
    </Pagina>
  )
}
