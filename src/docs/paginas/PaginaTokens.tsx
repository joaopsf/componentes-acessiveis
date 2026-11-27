import { useMemo, useSyncExternalStore } from 'react'
import { contraste, PARES } from '../contraste'
import type { Tema } from '../tema'

interface Linha {
  uso: string
  frente: string
  fundo: string
  cores: [string, string]
  razao: number
  minimo: number
}

// Lê as cores do tema que está na tela agora (getComputedStyle), e não do arquivo:
// assim a página mostra exatamente o que a pessoa está vendo.
function medir(): Linha[] {
  const estilo = getComputedStyle(document.documentElement)
  const ler = (nome: string) => estilo.getPropertyValue(nome).trim()
  return PARES.map((p) => {
    const a = ler(p.frente)
    const b = ler(p.fundo)
    let razao = 0
    try {
      razao = contraste(a, b)
    } catch {
      razao = 0
    }
    return { uso: p.uso, frente: p.frente, fundo: p.fundo, cores: [a, b], razao, minimo: p.minimo }
  })
}

const ESPACOS = ['--tr-espaco-1', '--tr-espaco-2', '--tr-espaco-3', '--tr-espaco-4', '--tr-espaco-5', '--tr-espaco-6']
const RAIOS = ['--tr-raio-1', '--tr-raio-2', '--tr-raio-3']

const CONSULTA_ESCURO = '(prefers-color-scheme: dark)'

function assinarSistema(avisar: () => void) {
  if (typeof matchMedia !== 'function') return () => {}
  const midia = matchMedia(CONSULTA_ESCURO)
  midia.addEventListener('change', avisar)
  return () => midia.removeEventListener('change', avisar)
}

const sistemaEscuro = () => typeof matchMedia === 'function' && matchMedia(CONSULTA_ESCURO).matches

export function PaginaTokens({ tema }: { tema: Tema }) {
  // Remede quando o tema muda, inclusive o do sistema (pra quem está em "sistema").
  // O atributo data-tema já foi aplicado antes deste render, então medir aqui lê as cores novas.
  const escuroNoSistema = useSyncExternalStore(assinarSistema, sistemaEscuro)
  // tema e escuroNoSistema não entram na conta, mas são eles que mudam as cores que medir() lê.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const linhas = useMemo(() => medir(), [tema, escuroNoSistema])

  return (
    <article className="pagina">
      <header className="pagina-topo">
        <h1 tabIndex={-1} id="titulo-pagina">
          Tokens e tema
        </h1>
        <p className="pagina-resumo">
          Tudo que os componentes desenham sai de variáveis CSS com prefixo <code>--tr-</code>. O tema escuro troca os valores, não os
          componentes. Pra mudar a marca, basta sobrescrever <code>--tr-marca</code> e companhia no seu CSS.
        </p>
      </header>

      <section aria-labelledby="sec-cores">
        <h2 id="sec-cores">Pares de cor e contraste</h2>
        <p className="texto-apoio">
          Calculado agora, no tema que está na tela. O mesmo cálculo roda no CI pros dois temas: um token novo abaixo do mínimo quebra o
          build.
        </p>
        <div className="tabela-rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Amostra</th>
                <th scope="col">Uso</th>
                <th scope="col">Tokens</th>
                <th scope="col">Contraste</th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((l) => {
                const passa = l.razao >= l.minimo
                return (
                  <tr key={l.frente + l.fundo}>
                    <td>
                      <span className="amostra" style={{ color: `var(${l.frente})`, background: `var(${l.fundo})` }} aria-hidden="true">
                        Aa
                      </span>
                    </td>
                    <td>{l.uso}</td>
                    <td>
                      <code>{l.frente}</code> sobre <code>{l.fundo}</code>
                    </td>
                    <td className="contraste">
                      <b>{l.razao.toFixed(2)}:1</b>{' '}
                      <span className="selo" data-ok={passa}>
                        {passa ? `passa (mín. ${l.minimo})` : `abaixo de ${l.minimo}`}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="sec-medidas">
        <h2 id="sec-medidas">Espaço e raio</h2>
        <div className="medidas">
          <ul className="regua">
            {ESPACOS.map((e) => (
              <li key={e}>
                <span className="barra" style={{ width: `calc(var(${e}) * 4)` }} aria-hidden="true" />
                <code>{e}</code>
              </li>
            ))}
          </ul>
          <ul className="raios">
            {RAIOS.map((r) => (
              <li key={r}>
                <span className="caixa-raio" style={{ borderRadius: `var(${r})` }} aria-hidden="true" />
                <code>{r}</code>
              </li>
            ))}
          </ul>
        </div>
        <p className="texto-apoio">
          Alvo de toque: <code>--tr-alvo</code> (44 px). Movimento: <code>--tr-duracao</code>, que vira 0 com “reduzir movimento” ligado no
          sistema.
        </p>
      </section>
    </article>
  )
}
