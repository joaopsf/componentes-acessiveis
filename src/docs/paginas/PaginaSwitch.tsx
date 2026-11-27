import { useState } from 'react'
import { Switch } from '../../biblioteca'
import { Demo, Pagina, SEM_PADRAO, useEventos } from '../ui/Pagina'

const codigo = `// Não controlado
<Switch marcadoPadrao descricao="Pedidos novos e respostas">
  Notificações por e-mail
</Switch>

// Controlado
const [wifi, setWifi] = useState(true)
<Switch marcado={wifi} aoMudar={setWifi}>Wi-Fi</Switch>`

export function PaginaSwitch() {
  const [eventos, registrar] = useEventos()
  const [economia, setEconomia] = useState(false)

  return (
    <Pagina
      titulo="Switch"
      resumo="Liga e desliga com efeito na hora. O nome não muda com o estado; quem diz se está ligado é o aria-checked."
      apg={{ nome: 'Switch', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/' }}
      codigo={codigo}
      pecas={[
        {
          nome: 'Switch',
          props: [
            { nome: 'children', tipo: 'ReactNode', descricao: 'O nome visível. Vira o <label> do botão.' },
            { nome: 'marcado', tipo: 'boolean', padrao: SEM_PADRAO, descricao: 'Controlado.' },
            { nome: 'marcadoPadrao', tipo: 'boolean', padrao: 'false', descricao: 'Não controlado.' },
            { nome: 'aoMudar', tipo: '(marcado: boolean) => void', padrao: SEM_PADRAO, descricao: 'Chamado a cada troca.' },
            { nome: 'descricao', tipo: 'ReactNode', padrao: SEM_PADRAO, descricao: 'Texto menor, ligado por aria-describedby.' },
            { nome: 'disabled', tipo: 'boolean', padrao: 'false', descricao: 'Sai do Tab e não muda.' },
            { nome: 'ref', tipo: 'Ref<HTMLButtonElement>', padrao: SEM_PADRAO, descricao: 'Ref do botão. No React 19 é prop comum.' },
          ],
        },
      ]}
      teclado={[
        { teclas: ['Tab'], acao: 'Foca o switch.' },
        { teclas: ['Espaço', 'Enter'], acao: 'Liga ou desliga.' },
      ]}
      notas={[
        <>
          <code>&lt;button role="switch" aria-checked&gt;</code> com <code>&lt;label&gt;</code> de verdade: clicar no texto também alterna,
          e o texto vira o nome acessível.
        </>,
        <>
          Botão em vez de checkbox escondido: Enter e Espaço funcionam de graça, e não há um input nativo por baixo pra manter sincronizado.
        </>,
        <>
          O pino mostra ✓ ou ×. O estado não depende só de cor (WCAG 1.4.1), e no modo de alto contraste do Windows o desenho continua
          visível.
        </>,
        <>A área de toque passa de 44 px sem aumentar o desenho.</>,
        <>
          Switch é pra efeito imediato. Se a escolha só vale depois de “Salvar”, o certo é checkbox, que é o que a pessoa espera de um
          formulário.
        </>,
      ]}
    >
      <Demo titulo="Preferências" eventos={eventos}>
        <div className="pilha estreita">
          <Switch
            marcadoPadrao
            descricao="Pedidos novos e respostas de clientes."
            aoMudar={(v) => registrar(`Notificações: aoMudar(${v})`)}
          >
            Notificações por e-mail
          </Switch>
          <Switch
            marcado={economia}
            aoMudar={(v) => {
              setEconomia(v)
              registrar(`Economia: aoMudar(${v})`)
            }}
            descricao={economia ? 'Imagens em qualidade menor.' : 'Imagens em qualidade máxima.'}
          >
            Economia de dados
          </Switch>
          <Switch disabled descricao="Disponível no plano Equipe.">
            Login com SSO
          </Switch>
        </div>
      </Demo>
    </Pagina>
  )
}
