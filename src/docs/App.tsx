import { useEffect, useRef, useState } from 'react'
import { Menu, ProvedorToast } from '../biblioteca'
import { PaginaAbas } from './paginas/PaginaAbas'
import { PaginaAccordion } from './paginas/PaginaAccordion'
import { PaginaInicio } from './paginas/PaginaInicio'
import { PaginaMenu } from './paginas/PaginaMenu'
import { PaginaModal } from './paginas/PaginaModal'
import { PaginaSeletorData } from './paginas/PaginaSeletorData'
import { PaginaSwitch } from './paginas/PaginaSwitch'
import { PaginaToast } from './paginas/PaginaToast'
import { PaginaTokens } from './paginas/PaginaTokens'
import { PaginaTooltip } from './paginas/PaginaTooltip'
import { link, PAGINAS, useRota, type IdPagina } from './rota'
import { useTema, type Tema } from './tema'
import { GuiaRapido } from './ui/GuiaRapido'
import { Icone, type NomeIcone } from './ui/Icone'

// O guia aparece na primeira visita; depois de fechado, só volta pelo botão "Como testar".
const CHAVE_GUIA = 'componentes-acessiveis:guia-fechado'

const TEMAS: { id: Tema; nome: string; icone: NomeIcone }[] = [
  { id: 'sistema', nome: 'Igual ao sistema', icone: 'monitor' },
  { id: 'claro', nome: 'Claro', icone: 'sol' },
  { id: 'escuro', nome: 'Escuro', icone: 'lua' },
]

function lerGuiaFechado() {
  try {
    return localStorage.getItem(CHAVE_GUIA) === '1'
  } catch {
    return false
  }
}

function Conteudo({ rota, tema }: { rota: IdPagina; tema: Tema }) {
  switch (rota) {
    case 'tokens':
      return <PaginaTokens tema={tema} />
    case 'modal':
      return <PaginaModal />
    case 'abas':
      return <PaginaAbas />
    case 'menu':
      return <PaginaMenu />
    case 'toast':
      return <PaginaToast />
    case 'seletor-data':
      return <PaginaSeletorData />
    case 'tooltip':
      return <PaginaTooltip />
    case 'accordion':
      return <PaginaAccordion />
    case 'switch':
      return <PaginaSwitch />
    default:
      return <PaginaInicio />
  }
}

export function App() {
  const rota = useRota()
  const [tema, trocarTema] = useTema()
  const [guiaAberto, setGuiaAberto] = useState(() => !lerGuiaFechado())
  const rotaAnterior = useRef(rota)

  function mostrarGuia(aberto: boolean) {
    try {
      localStorage.setItem(CHAVE_GUIA, aberto ? '0' : '1')
    } catch {
      // Sem localStorage o guia só não fica lembrado.
    }
    setGuiaAberto(aberto)
  }

  // Navegação de SPA não avisa o leitor de tela que a página mudou. Então, a cada troca de rota,
  // o título da aba muda e o foco vai pro <h1> da página nova (como numa navegação de verdade).
  const nomePagina = PAGINAS.find((p) => p.id === rota)?.nome ?? 'Início'
  useEffect(() => {
    document.title = rota ? `${nomePagina} | Trama` : 'Trama | componentes React acessíveis'
    // Comparar com a rota anterior (e não "é a primeira vez?") aguenta o efeito rodando duas vezes no StrictMode.
    if (rotaAnterior.current === rota) return
    rotaAnterior.current = rota
    document.getElementById('titulo-pagina')?.focus()
    window.scrollTo({ top: 0 })
  }, [rota, nomePagina])

  const temaAtual = TEMAS.find((t) => t.id === tema) ?? TEMAS[0]!
  const grupos = ['Guia', 'Componentes'] as const

  return (
    <ProvedorToast>
      {/* A rota mora no hash, então o link de pular não pode mexer nele: foca o <main> na mão. */}
      <a
        className="pular"
        href="#conteudo"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('conteudo')?.focus()
        }}
      >
        Pular para o conteúdo
      </a>
      <header className="topo">
        <div className="topo-dentro">
          <a href={link('')} className="logo">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="28" height="28" />
            Trama
          </a>
          <span className="descricao">componentes React acessíveis</span>
          <div className="topo-acoes">
            {!guiaAberto && (
              <button type="button" className="como-testar" onClick={() => mostrarGuia(true)}>
                <Icone nome="ajuda" />
                Como testar
              </button>
            )}
            <Menu>
              <Menu.Gatilho className="tr-botao botao-tema" aria-label={`Tema: ${temaAtual.nome}`}>
                <Icone nome={temaAtual.icone} />
                <span className="rotulo-tema">Tema</span>
              </Menu.Gatilho>
              <Menu.Lista alinhamento="fim">
                {TEMAS.map((t) => (
                  <Menu.Item key={t.id} marcado={tema === t.id} aoSelecionar={() => trocarTema(t.id)}>
                    {t.nome}
                  </Menu.Item>
                ))}
              </Menu.Lista>
            </Menu>
            <a className="autor" href="https://joaopaulo.omniahub.com.br" target="_blank" rel="noopener">
              por João Paulo
              <Icone nome="externo" />
              <span className="tr-sr"> (abre em nova aba)</span>
            </a>
          </div>
        </div>
      </header>

      <div className="corpo">
        <nav className="navegacao" aria-label="Documentação">
          {grupos.map((g) => (
            <div key={g} className="nav-grupo">
              <h2 className="nav-titulo" id={`nav-${g}`}>
                {g}
              </h2>
              <ul aria-labelledby={`nav-${g}`}>
                {PAGINAS.filter((p) => p.grupo === g).map((p) => (
                  <li key={p.id}>
                    <a href={link(p.id)} aria-current={rota === p.id ? 'page' : undefined}>
                      {p.nome}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <main id="conteudo" tabIndex={-1} className="principal">
          {guiaAberto && <GuiaRapido aoFechar={() => mostrarGuia(false)} />}
          <Conteudo key={rota} rota={rota} tema={tema} />
        </main>
      </div>

      <footer className="rodape">
        <p>
          Feito por{' '}
          <a href="https://joaopaulo.omniahub.com.br" target="_blank" rel="noopener">
            João Paulo da Silva Ferreira
          </a>
          . React 19 + TypeScript, sem biblioteca de UI. Código no{' '}
          <a href="https://github.com/joaopsf/componentes-acessiveis" target="_blank" rel="noopener">
            GitHub
          </a>
          .
        </p>
      </footer>
    </ProvedorToast>
  )
}
