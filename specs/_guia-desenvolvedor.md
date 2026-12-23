# Guia do desenvolvedor para as ondas (fases 4 e 6)

Instruções comuns a todo componente. O orquestrador informa a spec e a rodada; o resto está aqui.

Raiz do fluxo: `C:\Teste_agente_Mockwright\Mockwright`. Projeto: `C:\Teste_agente_Mockwright\Mockwright\projeto`.

## Leitura obrigatória antes de escrever código

`specs/decisoes-projeto.md` (inclusive "Convenções de código", "Base de testes" e "Registro da fase 3" no fim), a spec do componente, `specs/modelos.md`, `docs/padroes-angular.md`, `docs/politica-dependencias.md`, `docs/definicao-de-pronto.md` e `docs/rubrica-auditoria.md` (é por ela que os testes são auditados). Veja também `projeto/README.md`, `projeto/src/app/tema-global.spec.ts` (exemplo de testes `COR:` nos dois temas) e, como referência de componentes aprovados, `projeto/src/app/shared/ui/etiqueta/` e `projeto/src/app/shared/ui/aviso-informativo/`. Componentes de que a spec depende já estão prontos nas pastas indicadas no campo "Local" das respectivas specs: use-os, não os altere.

## Regras de trabalho em paralelo

- Crie e altere arquivos SOMENTE na pasta indicada no campo "Local" da spec. Não toque em tokens, tema, styles, `src/testing`, `package.json`, `angular.json`, `app.config.ts`, `app.routes.ts` nem em pastas de outros componentes. Se precisar de mudança em arquivo compartilhado ou em outro componente, não a faça: descreva-a no retorno, em "Mudanças necessárias em arquivos compartilhados".
- Comandos só por script npm, a partir de `projeto/` (o Node 24 é local): testes do componente com `npm run teste:componente -- <pasta relativa a src/app>` (ex.: `npm run teste:componente -- shared/ui/etiqueta`); nunca `ng` ou `node` direto, nem a suíte completa. Lint: `npm run lint`. Formatação só da própria pasta: `npm exec prettier -- --write src/app/<pasta>`. Erros de lint ou de tipos em pastas de outros componentes não são seus: ignore-os e cite-os no retorno.
- Arquivos `<nome>/<nome>.ts|.html|.scss|.spec.ts`, classe PascalCase sem sufixo, sem barrel.
- Lacuna na spec: opção mais conservadora, registrada na seção "Suposições" da própria spec (único arquivo fora de `projeto/` que você pode editar, e só essa seção). Não pare para perguntar.
- Textos visíveis e rótulos acessíveis marcados para tradução (`i18n` / `$localize`). `aria-label` com interpolação junto de `i18n-aria-label` não gera o atributo em botões do Material: use `[attr.aria-label]` com um `computed` que monta o texto com `$localize`.

## Testes

- Cobertura por arquivo, mínimo de 80% de linhas e ramos. Instancie componentes e serviços pelo `TestBed`.
- Um teste por critério de aceite, com o identificador (CA-01...) no nome. Todo teste cita no nome o critério ou a seção da spec que verifica.
- Testes de cor com nome iniciado por `COR:`, nos temas claro e escuro, com valores esperados de `src/testing/paleta.ts`.

Lições das auditorias já feitas (motivos de achado médio ou alto):

1. Teste cada estado, medida e forma descritos em "Estados" e "Responsividade", não só os critérios de aceite.
2. Leia cor e fonte no elemento que de fato as exibe. Em peças do Material, confira a parte interna que pinta (preenchimento, contorno, camada de estado), não só o elemento externo.
3. Testes de hover e de foco devem observar também a camada de estado do Material (ela precisa continuar sem cor).
4. Toda suposição registrada que descreve comportamento precisa de teste, inclusive valores inválidos ou fora do esperado nas entradas.
5. Não registre como suposição algo que você não verificou no navegador. Formas arredondadas e recortes se verificam pelos pixels pintados, não só pelo `border-radius` computado.
6. Estados de cor, inclusive a ausência de cor, vão nos dois temas e com o prefixo `COR:`.
7. Não exija nos testes detalhes de estrutura que o critério não pede (nome de tag, por exemplo).

## O que devolver

Arquivos criados ou alterados, resultado de lint, tipos e testes do componente (com cobertura), suposições registradas e mudanças necessárias em arquivos compartilhados (ou "nenhuma"). Em rodada de correção: o que foi feito para cada achado; se discordar de um achado, não o ignore, devolva a discordância com o motivo.

## Avisos de quem já passou por aqui

- Botões `mat-button` e `mat-stroked-button` colocados dentro de um `mat-toolbar` perdem as cores do tema (a regra do Material para a barra é mais específica que os estilos globais de botão). Mantenha os botões fora do `mat-toolbar`, ao lado dele dentro do componente, ou confira por teste `COR:` que as cores são as do tema, e registre a escolha em "Suposições".
- A camada de estado de um botão do Material é o `::before` de `.mat-mdc-button-persistent-ripple`; a de um `mat-button-toggle` é `.mat-button-toggle-focus-overlay`.
- Em testes, não devolva a promessa de `abrirModalConfirmacao` (ou de `abrirDialogoAdicionarItem`) de dentro de uma função `async` de apoio que você vá aguardar: o `await` só termina quando o diálogo fecha e o teste estoura o tempo. Guarde a promessa numa variável, interaja com o diálogo e só então aguarde o resultado.
- Fechamento da onda 1: a sombra do `mat-card` outlined agora vem do tema global (não redeclare `box-shadow` no componente); `provideDadosMock()` já está em `app.config.ts`; nos testes, substitua os serviços de `core/dados` por dublês (`{ provide: PedidosService, useValue: ... }`), sem usar o mock real.
- Suíte completa da onda 1: 36 arquivos, 693 testes. Componentes prontos para uso estão em `shared/ui/`, `core/aviso`, `core/dados`, `features/pedidos/barra-selecao`, `features/pedidos/barra-filtros-pedidos` e `features/novo-pedido/dialogo-adicionar-item`. Leia o `.ts` de cada componente que for usar para ver entradas e saídas.
- Tabelas (onda 2): no estilo global, o título de coluna `th` com a classe `num` fica alinhado à esquerda (a regra global de `th[mat-header-cell]` vence a de `.num`). Será corrigido no tema no fechamento da onda 2; até lá, alinhe o `th.num` à direita no SCSS do próprio componente e cubra com teste. Em templates de `mat-table`, o valor de `matCellDef` é `any`: use um método ou `computed` tipado para indexar rótulos.
- Instabilidade por ponteiro: um teste que clica ou passa o mouse deixa o ponteiro sobre o elemento, e o teste seguinte pode ler a cor de hover. Mova o ponteiro para um ponto neutro (por exemplo `userEvent.unhover` ou hover no `body` em 0,0) num `beforeEach` de nível superior do arquivo, não só no `afterEach` dos testes de cor. Antes de entregar, rode os testes do componente ao menos 5 vezes seguidas.

## Fechamento da onda 2 (o que as ondas 3 a 5 precisam saber)

- Tema global corrigido: `th.num` já alinha à direita; campo com `mat-select` já tem 36px; `mat-hint` já sai em `--cor-texto-suave`; o rádio já não mostra camada de estado; o `mat-icon` dentro de `[mat-icon-button]` já mede 18px e fica centralizado, e a borda de hover do botão de ícone já é pintada. Não redeclare nada disso no componente. O `campo-busca` desenha a borda por `box-shadow` interno no `mat-form-field` (o contorno do Material é transparente).
- Telas são componentes de rota: leem serviços de `core/dados` (substitua-os por dublês nos testes) e usam `AvisoService` de `core/aviso/aviso.service`. Não altere `app.routes.ts` nem `app.config.ts`.
- Cartões das telas: `mat-card appearance="outlined"` com `mat-card-header` (ações com a classe `cartao-acoes`) e `mat-card-content`; título de cartão é `h2`.
- `app-tabela-pedidos` não inclui o cartão em volta: a tela fornece o `mat-card`. As tabelas rolam na horizontal dentro do próprio contêiner.
- `app-grafico-rosca`: a `descricao` deve incluir o total (ex.: "Gráfico de rosca: pedidos por situação, 1.248 pedidos"), porque o total do centro não é lido por leitor de tela; o componente usa `container-type: inline-size` e precisa receber largura do pai (bloco ou célula de grade), nunca um flex em linha sem largura.
- `app-formulario-pedido`: os campos são transparentes; o formulário precisa ficar sobre `--cor-superficie` (dentro do cartão). Passe a mesma data a `criarFormularioPedido` e à entrada `dataMinima`. `focarPrimeiroInvalido()` é método público do componente.
- `app-tabela-itens-pedido`: usa Enter para confirmar a quantidade; não a coloque dentro de um `<form>` que envie com Enter. Depois de `quantidadeAlterada`, devolva `itens` como lista nova.
- `app-faixa-destaque` e `app-aviso-informativo` não têm margem inferior: os 16px abaixo deles ficam por conta da tela.
- `app-menu-lateral`: quem o posiciona define a largura (`--largura-menu-lateral`, 232px) e dá a altura total, para o rodapé ficar no fim.
- Suíte completa da onda 2: 49 arquivos, 1.253 testes.

## Fechamento da onda 3 (o que as ondas 4 e 5 precisam saber)

- Suíte completa no fechamento: 56 arquivos, 1.507 testes, 5 execuções seguidas sem falha.
- **Foco no início de cada teste:** `src/testing/foco.ts` (registrado em `setupFiles` do `angular.json`) executa `window.focus()` antes de cada teste. Motivo: o `userEvent.tab()` do Vitest não devolve o foco ao documento do teste; quando um arquivo anterior saía do documento com Tab, o primeiro Tab do arquivo seguinte se perdia e o teste falhava (ou passava sem provar nada) só na suíte completa. Não é preciso chamar nada nos specs. Dentro de um mesmo teste, depois de sair do documento com Tab, foque um elemento antes de voltar a usar Tab.
- Componentes disponíveis para as telas: `core/estrutura` (estrutura da aplicação), `features/painel/tela-painel`, `features/pedidos/tela-pedidos`, `features/novo-pedido/tela-novo-pedido`, `features/ajuda/tela-ajuda`, `features/produtos/tabela-produtos` e `features/produtos/tabela-reposicao`.
- Padrões que as auditorias da onda 3 cobraram nos testes: conferir o texto exato de cada célula na coluna certa (não `toContain` sobre a linha inteira); conferir a quantidade de elementos antes de percorrer em laço; localizar cartões pelo título, não pela posição; limpar elementos criados no teste em `finally`; nos casos de largura, deixar a largura vir da janela; testar `COR:` do foco por teclado (cor, 2px, sólido) e a camada de estado sem cor nos botões da própria tela.
- Chamada pendente: ação que dispara chamada ao serviço não pode ser repetida enquanto a primeira não responde (guarda testada com dois acionamentos seguidos).
- `app.routes.ts` continua vazio; as rotas são ligadas na onda 5.
