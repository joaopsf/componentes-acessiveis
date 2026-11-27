# Trama · componentes acessíveis

Resolve o teste técnico “construa uma biblioteca de componentes reutilizáveis e acessíveis”, comum em vaga sênior e de design system. O avaliador deve reparar no comportamento de teclado e foco de cada componente (seguindo o WAI-ARIA APG), na API composta controlada e não controlada, e nos testes que travam regressão de acessibilidade, inclusive de contraste.

**[Ver funcionando](https://joaopsf.github.io/componentes-acessiveis/)** · a documentação é o próprio app: cada componente tem exemplo ao vivo, props, tabela de teclado e notas de acessibilidade.

## O que tem

Oito componentes em **React 19 + TypeScript**, sem nenhuma biblioteca de UI por baixo:

| Componente | Padrão APG | O que ele resolve |
| --- | --- | --- |
| Modal | Dialog (Modal) | focus trap, devolve o foco, Esc, `inert` no resto da página, trava a rolagem, modal dentro de modal |
| Abas | Tabs | tabindex móvel, ativação automática e manual, horizontal e vertical |
| Menu suspenso | Menu Button | setas, Home/End, typeahead sem acento e caixa, item desabilitado focável, `menuitemradio` |
| Toast | (região ao vivo) | fila com limite, pausa no hover, no foco e com a aba oculta, `aria-live` polite e assertive, F8 |
| Seletor de data | Date Picker Dialog | grade com setas, PageUp/PageDown (Shift = ano), min/max, digitação em pt-BR |
| Tooltip | Tooltip | posição que vira de lado e se empurra pra dentro da tela, WCAG 1.4.13 |
| Accordion | Accordion | botão dentro de heading, único ou múltiplo, setas entre cabeçalhos |
| Switch | Switch | `role="switch"` com label de verdade, estado que não depende de cor |

## Decisões técnicas

**Documentação feita no próprio app, sem Storybook.**
O Storybook builda estático no Pages, mas traz centenas de dependências, um build separado e uma interface que esconde o que importa aqui (teclado e foco). A página de cada componente é um molde ([`docs/ui/Pagina.tsx`](src/docs/ui/Pagina.tsx)): exemplos vivos com um registro dos eventos (`aoMudar(...)`), código, props por peça, teclado e notas. O bundle inteiro tem 95 KB com gzip.

**API composta, controlada e não controlada.**
`<Abas><Abas.Lista><Abas.Aba>` com as peças ligadas por contexto (`use(Contexto)` do React 19). Todo estado passa por [`useControlavel`](src/biblioteca/util/controlavel.ts): com `valor` o componente é controlado, com `valorPadrao` guarda o estado sozinho, e o componente não sabe a diferença. O modo é fixado na primeira renderização, como no `<input>` do React, e trocar avisa em desenvolvimento.

**`ref` como prop (React 19), sem `forwardRef`.**
Quando o componente também precisa do elemento (focar, medir), [`juntarRefs`](src/biblioteca/util/dom.ts) junta o ref de quem usa com o interno, já com a limpeza de ref callback do React 19.

**Modal: a ordem das coisas importa.**
- O resto da página fica `inert` e `aria-hidden` ([`util/camadas.ts`](src/biblioteca/util/camadas.ts)). Por isso todo portal é um filho direto do `<body>`: “deixar o resto inerte” vira “todo filho do body que não é o meu”.
- Pilha de camadas: com modal dentro de modal, só o de cima fica vivo; o Esc fecha só ele e o de baixo volta a ser o vivo.
- Ao fechar, o fundo deixa de ser inerte **antes** de o foco voltar pro botão. Na ordem contrária o foco se perde, porque elemento inerte não recebe foco.
- A região de toasts fica fora do `inert`, senão um “Salvo” disparado de dentro do modal não seria lido nem fechável.
- O Tab é preso com ouvinte nativo no próprio elemento, não com `onKeyDown` do React: no React o evento atravessa portais pela árvore de componentes e o Tab do modal de cima chegaria no de baixo.
- Por que não o `<dialog>` nativo? Em produto eu começaria por ele. Aqui o pedido é mostrar o mecanismo, e a pilha e a trava de rolagem eu teria que fazer de qualquer jeito.

**Posicionamento numa função pura** ([`util/posicionar.ts`](src/biblioteca/util/posicionar.ts)).
Lado pedido, depois o oposto, depois o que tem mais espaço; no outro eixo, empurra pra dentro com margem; a seta continua apontando pra âncora. Tooltip, menu e calendário usam a mesma função. O gancho que aplica escreve `left/top` direto no DOM, sem estado: rolar a página dispara isso dezenas de vezes por segundo e não precisa renderizar o componente.

**Toast: fila pura e relógio que pausa de verdade** ([`toast/fila.ts`](src/biblioteca/toast/fila.ts)).
Limite de visíveis com espera em ordem, e `chave` que substitui no lugar (“Salvando...” vira “Salvo”). Ao pausar, guarda quanto faltava e continua dali, não do zero. Erro não some sozinho (WCAG 2.2.1). As regiões `aria-live` existem desde o carregamento, porque região criada junto com o aviso não é anunciada.

**Datas sem biblioteca** ([`seletor-data/datas.ts`](src/biblioteca/seletor-data/datas.ts)).
Datas à meia-noite local (escolhe-se um dia, não um instante). 31/01 + 1 mês = 28/02, não 03/03. Grade sempre com 6 semanas, pra não mudar de altura. Nomes vêm do `Intl` em pt-BR. O campo de texto é o caminho principal e aceita 26/11/2026, 26-11-26 e 26112026; o calendário é a ajuda.

**Tokens em CSS custom properties.**
Nenhum componente tem cor fixa ([`tokens.css`](src/biblioteca/tokens.css)). Claro por padrão, escuro pelo sistema, e `data-tema` força um dos dois. O tema salvo é aplicado num script no `index.html` antes da primeira pintura, pra não piscar. `--tr-duracao` vira 0 com “reduzir movimento”.

**Lint com regras de acessibilidade.**
oxlint com `jsx-a11y` e as regras de hooks do React. Onde o padrão APG contraria a regra genérica (`<table role="grid">`, tablist sem foco próprio), a exceção está na linha com o motivo escrito.

## Testes

Vitest + Testing Library + `vitest-axe`. **130 testes.**

- **Teclado e foco de cada componente**: Tab preso no modal e no calendário, foco devolvido ao fechar, Esc em camadas (tooltip dentro de modal fecha primeiro o tooltip; menu dentro de modal fecha só o menu), setas, Home/End, PageUp/PageDown com Shift, typeahead, tabindex móvel, ativação manual.
- **Regras puras**: posicionamento nas quatro bordas, typeahead, fila de toasts, contas de calendário e leitura do que foi digitado.
- **Toast com relógio falso**: pausa no hover, no foco e com a aba oculta, e retoma de onde parou.
- **axe sem violações** em cada componente (aberto e fechado) e em cada página da documentação inteira, com a regra de landmarks ligada.
- **Contraste**: o axe no jsdom não mede cor, então [`contraste.test.ts`](src/docs/contraste.test.ts) lê o `tokens.css` e falha se algum par usado pela biblioteca ficar abaixo de 4.5:1 (ou 3:1 pra borda e foco) em qualquer tema.

O CI (GitHub Actions) roda lint, tipos, testes e build a cada push e publica no GitHub Pages quando passa na `main`.

## Estrutura

```
src/
  biblioteca/              a biblioteca (o que um projeto importaria)
    index.ts               ponto de entrada
    tokens.css             tokens e tema claro/escuro
    modal/ abas/ menu/ toast/ seletor-data/ tooltip/ accordion/ switch/
    util/
      controlavel.ts       controlado x não controlado
      camadas.ts           inert e trava de rolagem, com pilha
      useArmadilhaFoco.ts  Tab preso, Esc, foco devolvido
      posicionar.ts        flip + shift + seta (puro)
      useFlutuante.ts      aplica a posição no DOM
      typeahead.ts         busca por digitação (puro)
      Portal.tsx, dom.ts, useCliqueFora.ts
  docs/                    a documentação (o app publicado)
    paginas/               uma página por componente
    ui/                    molde da página, guia, ícones
    contraste.ts           cálculo WCAG e pares de tokens
  testes/                  preparo do Vitest e do axe
```

## Como rodar

```bash
npm install
npm run dev        # http://localhost:5195
npm test           # testes
npm run typecheck  # tipos
npm run lint       # oxlint com jsx-a11y, falha com qualquer aviso
npm run build      # produção
```

Node 24 ou mais novo.

## O que muda num produto real

- Publicar como pacote (`exports`, CSS separado por componente, `sideEffects` pro tree shaking) e versionar com changesets.
- Teste em navegador de verdade (Playwright) pro que o jsdom não faz: layout do posicionamento, `:focus-visible`, contraste renderizado.
- Rodada com leitor de tela real (NVDA + Firefox, VoiceOver + Safari, TalkBack) documentada por componente.
- Combobox e listbox, que é o que falta pra formulário (menu é pra ações).
- Popover API e CSS anchor positioning quando o suporte permitir, no lugar do posicionamento em JavaScript.

## Autor

João Paulo da Silva Ferreira · [joaopaulo.omniahub.com.br](https://joaopaulo.omniahub.com.br) · [LinkedIn](https://www.linkedin.com/in/jo%C3%A3o-paulo-da-silva-ferreira-682aa423/)

Licença MIT.
