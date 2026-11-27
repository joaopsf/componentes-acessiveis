import { useCallback, useState, type ReactNode } from 'react'
import { Abas, useToast } from '../../biblioteca'
import { Icone } from './Icone'

/** Prop opcional sem valor padrão. Sem `padrao` nenhum, a tabela mostra "obrigatória". */
export const SEM_PADRAO = 'sem padrão'

export interface Prop {
  nome: string
  tipo: string
  padrao?: string
  descricao: string
}

export interface Peca {
  nome: string
  props: Prop[]
}

export interface Tecla {
  teclas: string[]
  acao: string
}

interface PropsPagina {
  titulo: string
  resumo: ReactNode
  apg?: { nome: string; url: string }
  children: ReactNode
  codigo: string
  pecas: Peca[]
  teclado: Tecla[]
  notas: ReactNode[]
}

// Molde de toda página de componente: o que é, exemplos vivos, como usar, props, teclado e notas.
export function Pagina({ titulo, resumo, apg, children, codigo, pecas, teclado, notas }: PropsPagina) {
  return (
    <article className="pagina">
      <header className="pagina-topo">
        <h1 tabIndex={-1} id="titulo-pagina">
          {titulo}
        </h1>
        <p className="pagina-resumo">{resumo}</p>
        {apg && (
          <a className="selo-apg" href={apg.url} target="_blank" rel="noopener">
            WAI-ARIA APG: {apg.nome}
            <Icone nome="externo" />
            <span className="tr-sr"> (abre em nova aba)</span>
          </a>
        )}
      </header>

      <section aria-labelledby="sec-exemplos">
        <h2 id="sec-exemplos">Exemplos</h2>
        <div className="demos">{children}</div>
      </section>

      <section aria-labelledby="sec-uso">
        <h2 id="sec-uso">Como usar</h2>
        <Codigo codigo={codigo} />
      </section>

      <section aria-labelledby="sec-props">
        <h2 id="sec-props">Props</h2>
        {pecas.length === 1 ? (
          <TabelaProps peca={pecas[0]!} />
        ) : (
          <Abas valorPadrao={pecas[0]?.nome}>
            <Abas.Lista aria-label="Peças do componente">
              {pecas.map((p) => (
                <Abas.Aba key={p.nome} valor={p.nome}>
                  <code>{p.nome}</code>
                </Abas.Aba>
              ))}
            </Abas.Lista>
            {pecas.map((p) => (
              <Abas.Painel key={p.nome} valor={p.nome}>
                <TabelaProps peca={p} />
              </Abas.Painel>
            ))}
          </Abas>
        )}
      </section>

      <section aria-labelledby="sec-teclado">
        <h2 id="sec-teclado">Teclado</h2>
        <div className="tabela-rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Tecla</th>
                <th scope="col">O que faz</th>
              </tr>
            </thead>
            <tbody>
              {teclado.map((t) => (
                <tr key={t.teclas.join('+') + t.acao}>
                  <td className="tabela-teclas">
                    {t.teclas.map((k, i) => (
                      <span key={k}>
                        {i > 0 && ' ou '}
                        <kbd>{k}</kbd>
                      </span>
                    ))}
                  </td>
                  <td>{t.acao}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="sec-a11y">
        <h2 id="sec-a11y">Acessibilidade</h2>
        <ul className="notas">
          {notas.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      </section>
    </article>
  )
}

function TabelaProps({ peca }: { peca: Peca }) {
  return (
    <div className="tabela-rolagem">
      <table className="tabela">
        <caption className="tr-sr">Props de {peca.nome}</caption>
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">Tipo</th>
            <th scope="col">Padrão</th>
            <th scope="col">Pra que serve</th>
          </tr>
        </thead>
        <tbody>
          {peca.props.map((p) => (
            <tr key={p.nome}>
              <th scope="row">
                <code>{p.nome}</code>
              </th>
              <td>
                <code className="tipo">{p.tipo}</code>
              </td>
              <td>
                {p.padrao === SEM_PADRAO ? (
                  <span className="vazio">{SEM_PADRAO}</span>
                ) : p.padrao ? (
                  <code>{p.padrao}</code>
                ) : (
                  <span className="vazio">obrigatória</span>
                )}
              </td>
              <td>{p.descricao}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Codigo({ codigo }: { codigo: string }) {
  const { mostrar } = useToast()
  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo)
      mostrar({ titulo: 'Código copiado', tipo: 'sucesso', chave: 'copiar' })
    } catch {
      mostrar({ titulo: 'Não deu pra copiar', descricao: 'O navegador bloqueou a área de transferência.', tipo: 'erro', chave: 'copiar' })
    }
  }
  return (
    <div className="codigo">
      <button type="button" className="tr-botao codigo-copiar" data-variante="fantasma" onClick={copiar}>
        <Icone nome="copiar" />
        Copiar
      </button>
      {/* tabIndex: bloco de código com rolagem horizontal precisa ser alcançável pelo teclado pra rolar. */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <pre tabIndex={0} aria-label="Exemplo de código">
        <code>{codigo}</code>
      </pre>
    </div>
  )
}

export function Demo({
  titulo,
  descricao,
  children,
  eventos,
}: {
  titulo: string
  descricao?: ReactNode
  children: ReactNode
  eventos?: string[]
}) {
  return (
    <div className="demo">
      <div className="demo-cabeca">
        <h3>{titulo}</h3>
        {descricao && <p>{descricao}</p>}
      </div>
      <div className="demo-palco">{children}</div>
      {eventos && (
        <div className="demo-eventos">
          <span className="demo-eventos-titulo">Eventos</span>
          {eventos.length === 0 ? (
            <p className="vazio">Nada ainda. Interaja com o exemplo.</p>
          ) : (
            <ol aria-label={`Eventos de ${titulo}`}>
              {eventos.map((e, i) => (
                <li key={`${i}-${e}`}>
                  <code>{e}</code>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  )
}

// Registro dos callbacks de um exemplo: mostra que o componente avisa o que mudou (aoMudar, aoSelecionar...).
export function useEventos(limite = 4) {
  const [eventos, setEventos] = useState<string[]>([])
  const registrar = useCallback((texto: string) => setEventos((e) => [texto, ...e].slice(0, limite)), [limite])
  return [eventos, registrar] as const
}
