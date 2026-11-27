import { Tooltip, type Lado } from '../../biblioteca'
import { Icone, type NomeIcone } from '../ui/Icone'
import { Demo, Pagina, SEM_PADRAO } from '../ui/Pagina'

const codigo = `<Tooltip lado="cima" atraso={400}>
  <Tooltip.Gatilho aria-label="Copiar link" className="tr-botao">
    <IconeCopiar />
  </Tooltip.Gatilho>
  <Tooltip.Conteudo>Copia o endereço pra área de transferência</Tooltip.Conteudo>
</Tooltip>`

const BARRA: { icone: NomeIcone; nome: string; dica: string }[] = [
  { icone: 'copiar', nome: 'Copiar link', dica: 'Copia o endereço pra área de transferência' },
  { icone: 'baixar', nome: 'Baixar', dica: 'PDF com 3 páginas, 240 KB' },
  { icone: 'editar', nome: 'Editar', dica: 'Atalho: E' },
  { icone: 'lixeira', nome: 'Excluir', dica: 'Vai pra lixeira por 30 dias' },
]

const LADOS: Lado[] = ['cima', 'direita', 'baixo', 'esquerda']

export function PaginaTooltip() {
  return (
    <Pagina
      titulo="Tooltip"
      resumo="Dica curta que aparece no hover ou no foco do teclado. Escolhe o lado que cabe e se empurra pra dentro da tela, então nunca fica cortada na borda."
      apg={{ nome: 'Tooltip', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/' }}
      codigo={codigo}
      pecas={[
        {
          nome: 'Tooltip',
          props: [
            {
              nome: 'lado',
              tipo: "'cima' | 'baixo' | 'esquerda' | 'direita'",
              padrao: "'cima'",
              descricao: 'Lado preferido. Se não couber, vai pro oposto.',
            },
            { nome: 'atraso', tipo: 'number (ms)', padrao: '400', descricao: 'Espera antes de abrir com o mouse. No foco abre na hora.' },
            {
              nome: 'aberto / abertoPadrao / aoMudarAberto',
              tipo: 'boolean',
              padrao: SEM_PADRAO,
              descricao: 'Controlado ou não, como os outros.',
            },
          ],
        },
        {
          nome: 'Tooltip.Gatilho',
          props: [
            {
              nome: '...button',
              tipo: 'ComponentProps<"button">',
              padrao: SEM_PADRAO,
              descricao: 'Ganha aria-describedby apontando pro tooltip.',
            },
          ],
        },
      ]}
      teclado={[
        { teclas: ['Tab'], acao: 'Foco no botão mostra o tooltip; sair esconde.' },
        { teclas: ['Esc'], acao: 'Esconde sem tirar o foco nem o mouse do lugar. Dentro de modal, o primeiro Esc fecha só o tooltip.' },
      ]}
      notas={[
        <>
          <code>role="tooltip"</code> ligado ao botão por <code>aria-describedby</code>. O tooltip fica sempre no DOM (escondido), pra a
          descrição já existir no momento do foco.
        </>,
        <>
          Tooltip <b>descreve</b>, não nomeia. Botão só com ícone continua precisando de <code>aria-label</code>: “Copiar link” é o nome,
          “Copia o endereço...” é a descrição.
        </>,
        <>
          WCAG 1.4.13: dá pra levar o mouse até o tooltip sem ele sumir (há uma tolerância na saída), ele fica enquanto o mouse estiver em
          cima, e o Esc fecha.
        </>,
        <>Clicar no botão esconde: quem clicou já sabe o que ele faz. No toque não existe hover, então quem abre é o foco.</>,
        <>
          Posição: lado pedido, depois o oposto, depois empurra pra dentro com 8 px de margem. A seta continua apontando pro botão mesmo com
          a caixa empurrada. A conta é uma função pura com testes (<code>util/posicionar.ts</code>).
        </>,
        <>Nada interativo dentro de tooltip. Pra isso existe popover ou modal.</>,
      ]}
    >
      <Demo titulo="Barra de ferramentas" descricao="Passe o mouse ou ande com Tab.">
        <div className="linha">
          {BARRA.map((b) => (
            <Tooltip key={b.nome}>
              <Tooltip.Gatilho aria-label={b.nome} className="tr-botao botao-icone">
                <Icone nome={b.icone} />
              </Tooltip.Gatilho>
              <Tooltip.Conteudo>{b.dica}</Tooltip.Conteudo>
            </Tooltip>
          ))}
        </div>
      </Demo>
      <Demo titulo="Nas bordas" descricao="Os quatro lados, colados nas pontas. No celular, o da direita vira pra caber.">
        <div className="bordas">
          {LADOS.map((lado) => (
            <Tooltip key={lado} lado={lado} atraso={150}>
              <Tooltip.Gatilho className="tr-botao">{lado}</Tooltip.Gatilho>
              <Tooltip.Conteudo>Pedi “{lado}”. Se não couber, troco de lado e me empurro pra dentro da tela.</Tooltip.Conteudo>
            </Tooltip>
          ))}
        </div>
      </Demo>
    </Pagina>
  )
}
