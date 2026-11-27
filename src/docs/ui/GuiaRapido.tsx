import { link } from '../rota'
import { Icone } from './Icone'

// Caixa "Teste em 1 minuto": diz pra quem chega pelo link o que o app faz e o que testar.
// Quem decide se ela aparece é o App (lembra no aparelho e reabre pelo "Como testar").
export function GuiaRapido({ aoFechar }: { aoFechar: () => void }) {
  return (
    <section className="guia" aria-labelledby="guia-titulo">
      <div className="guia-cabeca">
        <h2 id="guia-titulo">Teste em 1 minuto</h2>
        <button type="button" className="guia-fechar" aria-label="Fechar o guia" onClick={aoFechar}>
          ×
        </button>
      </div>
      <p className="guia-oque">
        Biblioteca de 8 componentes React feitos sem biblioteca de UI, seguindo o WAI-ARIA APG. Cada página tem exemplo ao vivo, props e o
        que o teclado faz.
      </p>
      <ol>
        <li>
          Em <a href={link('modal')}>Modal</a>, abra “Excluir projeto” e use só o teclado: o <kbd>Tab</kbd> não sai da caixa e o{' '}
          <kbd>Esc</kbd> fecha devolvendo o foco pro botão.
        </li>
        <li>
          Em <a href={link('menu')}>Menu suspenso</a>, abra “Ações” e digite <kbd>e</kbd> <kbd>x</kbd>: o foco pula pro item que começa
          assim.
        </li>
        <li>
          Em <a href={link('seletor-data')}>Seletor de data</a>, abra o calendário e ande com as setas e com <kbd>PageUp</kbd>/
          <kbd>PageDown</kbd> (com <kbd>Shift</kbd>, muda o ano).
        </li>
        <li>
          Em <a href={link('toast')}>Toast</a>, dispare vários avisos e pare o mouse em cima deles: o tempo pausa.
        </li>
      </ol>
      <p className="guia-reparar">
        <b>Repare:</b> troque o tema no topo e todos os componentes mudam juntos, porque só leem tokens. Com leitor de tela (NVDA,
        VoiceOver), a seção “Acessibilidade” de cada página diz o que deve ser anunciado.
      </p>
      <button type="button" className="tr-botao" data-variante="primario" onClick={aoFechar}>
        <Icone nome="concluir" />
        Entendi
      </button>
    </section>
  )
}
