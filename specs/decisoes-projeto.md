# Decisões do projeto

**Status:** aprovado em 23/12/2026

## Stack
- Framework: Angular 22.3.4 (`@angular/cli` 22.3.2), estável mais recente em 23/12/2026. Exige Node `^22.22.3 || ^24.15.0 || >=26.0.0`.
- Biblioteca base: Angular Material 22.3.4, com `@angular/cdk` 22.3.4 (resposta explícita do usuário)
- Biblioteca de tabelas: a da base (`mat-table`, `matSort`, `mat-paginator`)
- Biblioteca de gráficos: ECharts 6.1.0 com `ngx-echarts` 22.0.0
- Layout que a base não reproduz: regra padrão (agente ajusta e compõe; consulta só para componente fora da base)
- Componentes fora da base aprovados, por tipo:
  - Carregamento: `app-skeleton` (próprio)
  - Envio de arquivo: `app-area-envio` (próprio, com arrastar e soltar)
  - Todo o resto é Material ajustado ou composto, ECharts (gráficos) ou elemento nativo (`<video>`, `<img>`)
- Botão, botão de ícone, cartão, campo de busca e paginador: componentes do Material usados diretamente, sem encapsulamento. A aparência do mockup vem do tema e de estilos globais (ver "Estilos globais de peças do Material").
- Estilo do restante: SCSS puro
- Ícones: Material Symbols Outlined (`mat-icon`), fonte empacotada no projeto
- Prefixo dos seletores: `app`
- Testes: Vitest em navegador real (Playwright, Chromium sem interface)
- Cobertura mínima: 80% de linhas e ramos por componente
- Commits: Conventional Commits. O agente não faz commits sem pedido do usuário.

## Paleta e tokens

Fonte: mockup, confirmada pelo usuário. Tema claro com os valores exatos do mockup, com duas alterações aprovadas: (a) textos que não atingiam 4,5:1 foram escurecidos, em tokens `*-texto`; (b) cores usadas no mockup sem variável viraram tokens. Tema escuro proposto pelo agente com variações dos mesmos tons (autorizado pelo usuário).

| Token | Claro | Escuro | Uso |
|-------|-------|--------|-----|
| --cor-primaria | #0F5C5C | #0F5C5C | fundo de botão primário, item ativo do menu, chip ativo, página/segmento em destaque, interruptor ligado, faixa de novidade |
| --cor-primaria-escura | #0A4242 | #0A4242 | fundo do menu lateral, hover do botão primário, fundo do vídeo |
| --cor-primaria-clara | #DCEDEA | #164A48 | fundo do ícone do indicador, linha selecionada, barra de seleção, contorno de foco dos campos, fundo de imagem ausente |
| --cor-primaria-texto | #0F5C5C | #7CC9C0 | links, botão de texto, ícone do indicador, seta de ordenação, borda de campo em foco, série atual dos gráficos |
| --cor-destaque | #E8A33D | #E8A33D | contador do menu, avatar, botão destaque, botão tocar, série anterior, barra em destaque, nível baixo de estoque, ação do aviso flutuante |
| --cor-fundo | #F5F3EE | #081C1C | fundo da página, do campo de busca, do seletor segmentado, hover do botão de ícone |
| --cor-superficie | #FFFFFF | #0E2828 | cartões, barra superior, campos, modal, botão secundário, segmento ativo |
| --cor-superficie-suave | #FAF9F5 | #133131 | cabeçalho de tabela, hover de linha, área de envio |
| --cor-borda | #E2DED5 | #274746 | bordas, linhas de grade dos gráficos, trilho da barra de estoque, interruptor desligado, skeleton |
| --cor-texto | #1E2A2A | #E6EFED | texto principal, ícones |
| --cor-texto-suave | #647070 | #9FB3B1 | subtítulos, cabeçalho de tabela, rótulos de gráfico, ajuda (mockup: #6B7878, escurecido para 4,5:1) |
| --cor-texto-sobre-primaria | #FFFFFF | #FFFFFF | texto sobre primária, primária-escura, erro e aviso flutuante |
| --cor-texto-sobre-destaque | #1E2A2A | #1E2A2A | texto e ícone sobre a cor de destaque |
| --cor-sucesso | #2E8B57 | #2E8B57 | fatia, barra de estoque e ponto de atividade (uso não textual) |
| --cor-sucesso-texto | #28794C | #6FAF8B | texto da etiqueta sucesso e da variação positiva |
| --cor-sucesso-fundo | #E3F3EA | #153E32 | fundo da etiqueta sucesso |
| --cor-sucesso-clara | #7BD3A1 | #7BD3A1 | ícone de confirmação do aviso flutuante |
| --cor-alerta | #B87503 | #B87503 | valor original do mockup, mantido para uso não textual |
| --cor-alerta-texto | #976002 | #CA9842 | texto da etiqueta alerta |
| --cor-alerta-fundo | #FBF0D9 | #333920 | fundo da etiqueta alerta |
| --cor-erro | #C4432B | #C4432B | fundo do botão perigo, fatia, ponto de atividade, borda de campo com erro |
| --cor-erro-texto | #B83F28 | #D78171 | texto da etiqueta erro, variação negativa, asterisco, mensagem de erro, ícone do modal |
| --cor-erro-fundo | #FBE6E1 | #362E29 | fundo da etiqueta erro, ícone de "Produtos em falta", círculo do ícone do modal |
| --cor-info | #2F6FB0 | #2F6FB0 | fatia e ponto de atividade (uso não textual) |
| --cor-info-texto | #2E6CAB | #78A1CC | texto da etiqueta info e do aviso informativo |
| --cor-info-fundo | #E3EEF9 | #153846 | fundo da etiqueta info e do aviso informativo |
| --cor-inversa-fundo | #1E2A2A | #274746 | fundo do aviso flutuante |
| --cor-menu-texto | rgba(255,255,255,.78) | igual | itens inativos do menu lateral |
| --cor-menu-texto-suave | rgba(255,255,255,.55) | igual | título de grupo do menu |
| --cor-menu-rodape | rgba(255,255,255,.7) | igual | rodapé do menu |
| --cor-menu-hover | rgba(255,255,255,.08) | igual | hover de item do menu |
| --cor-menu-borda | rgba(255,255,255,.12) | igual | borda do rodapé do menu |
| --cor-faixa-texto-suave | rgba(255,255,255,.85) | igual | subtítulo da faixa de novidade |
| --cor-sobreposicao | rgba(30,42,42,.45) | rgba(0,0,0,.6) | fundo escurecido atrás do modal |
| --cor-video-duracao-fundo | rgba(0,0,0,.6) | igual | fundo da duração do vídeo |
| --cor-grafico-area | rgba(15,92,92,.08) | rgba(124,201,192,.12) | área sob a linha da série atual |
| --cor-foco | #0F5C5C | #7CC9C0 | contorno de foco (derivada; ver abaixo) |
| --cor-foco-sobre-escuro | #E8A33D | #E8A33D | contorno de foco sobre menu lateral, faixa e aviso flutuante |
| --sombra-cartao | 0 1px 2px rgba(30,42,42,.06), 0 4px 12px rgba(30,42,42,.05) | 0 1px 2px rgba(0,0,0,.3), 0 4px 12px rgba(0,0,0,.25) | cartões |
| --sombra-segmento | 0 1px 2px rgba(0,0,0,.08) | 0 1px 2px rgba(0,0,0,.3) | segmento ativo |
| --sombra-modal | 0 20px 60px rgba(0,0,0,.25) | 0 20px 60px rgba(0,0,0,.5) | modal |

Cores das ilustrações de produto e da capa do vídeo (#EADFCB, #D6C7A8, #6B3F22, #4A2A15, #BFDAD5, #EFDDB4, #C5D9EE e as da paleta) são conteúdo dos arquivos SVG em `assets`, não tokens.

Contraste: todos os pares de texto atingem 4,5:1 nos dois temas (conferido por cálculo); sobre `--cor-primaria-clara` o texto é sempre `--cor-texto`, nunca `--cor-texto-suave`. No tema escuro, as fatias sucesso, erro e info do gráfico de rosca ficam entre 3,0:1 e 3,7:1 contra a superfície (uso não textual, com legenda textual).

Foco: contorno de 2px em `--cor-foco` com afastamento de 2px em todo elemento interativo; sobre fundos escuros usa `--cor-foco-sobre-escuro`. Campos de formulário: borda `--cor-primaria-texto` e contorno de 2px `--cor-primaria-clara`, como no mockup.

Tema escuro: sim. Segue `prefers-color-scheme` na primeira visita; botão de ícone na barra superior alterna; a escolha fica em `localStorage` (chave `lume-tema`, valores `claro` | `escuro`). O tema é aplicado pelo atributo `data-tema` no elemento `html`. `TemaService` (`core/tema`, `providedIn: 'root'`) expõe `tema` (signal somente leitura) e `alternar()`; criado e testado na fase 3 e injetado no componente raiz `App`, para valer também na tela de login. Regras: ao ser criado, usa o valor salvo se for `claro` ou `escuro` (qualquer outro valor é ignorado); sem valor salvo, usa `prefers-color-scheme` naquele momento e não acompanha mudanças posteriores do sistema; grava em `localStorage` só em `alternar()`; aplica `data-tema` no `html` de forma síncrona antes de atualizar o signal (quem reage ao signal já lê os tokens do novo tema).

Tipografia: "Segoe UI", system-ui, -apple-system, Roboto, sans-serif. Base 14px. Tamanhos: 11, 12, 13, 14, 15, 16, 17, 18, 22 e 26px. Pesos 400, 600 e 700. Tokens `--fonte-familia`, `--fonte-tamanho-*`, `--fonte-peso-*`.

Raios: `--raio` 10px, `--raio-pequeno` 6px, `--raio-medio` 8px, `--raio-mini` 4px, `--raio-pilula` 99px.
Espaçamentos: tokens `--espaco-*` para 2, 3, 4, 6, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32 e 40px. Largura do menu lateral: 232px.

Podem ser valores literais no SCSS do componente: dimensões de elementos (largura, altura, proporção), espessura de borda e de contorno, tamanho de ícone e opacidade. Cor, espaçamento (margem, padding, gap), fonte e raio usam sempre tokens.

### Estilos globais de peças do Material (fase 3)

Configurados no tema, pelos meios oficiais (`mat.theme`, mixins `*-overrides`, variáveis `--mat-sys-*`), sem `::ng-deep`:

- Botões: primário = `mat-flat-button` (fundo primária, texto branco, hover primária-escura); secundário = `mat-stroked-button` (fundo superfície, borda `--cor-borda`, hover com borda e texto `--cor-primaria-texto`); texto = `mat-button` (texto `--cor-primaria-texto`); perigo = `mat-flat-button` com classe `botao-perigo` (fundo `--cor-erro`, texto branco); destaque = `mat-flat-button` com classe `botao-destaque` (fundo `--cor-destaque`, texto `--cor-texto-sobre-destaque`). Raio 6px, peso 600, desabilitado com opacidade .45.
- Botão de ícone: `mat-icon-button` de 32px, raio 6px, hover com fundo `--cor-fundo` e borda `--cor-borda`.
- Cartão: `mat-card` com `appearance="outlined"`, fundo superfície, borda `--cor-borda`, raio 10px, `--sombra-cartao`. Topo do cartão: `mat-card-header` com título de 15px/700 e ações à direita, borda inferior; corpo com 18px.
- Campos: `mat-form-field` `appearance="outline"`, sem `mat-label` flutuante: o rótulo fica acima do campo, em `<label>` próprio associado ao controle (13px/600). Borda `--cor-borda`, raio 6px, `subscriptSizing="dynamic"`, ajuda em `mat-hint` e erro em `mat-error`.
- Campo de busca: `mat-form-field` com `matPrefix` de ícone `search`, classe `campo-busca` (raio de pílula, fundo `--cor-fundo`).
- Tabela: `mat-table` com cabeçalho em `--cor-superficie-suave`, 12px/600 `--cor-texto-suave`; células 12px 18px; hover de linha `--cor-superficie-suave`; linha selecionada `--cor-primaria-clara`; classe `num` alinha à direita com algarismos tabulares; classe `celula-truncada` (uma linha, reticências).
- Paginador: `mat-paginator` com a classe `PaginadorIntl` (`core/i18n/paginador-intl.ts`, criada e testada na fase 3, registrada como `MatPaginatorIntl` em `app.config.ts`): "Itens por página", intervalo "Mostrando 1 a 7 de 1.248" ("Mostrando 0 de 0" sem registros), botões "Primeira página", "Página anterior", "Próxima página" e "Última página".
- Diálogo: `mat-dialog` com largura máxima de 440px, raio 10px, `--sombra-modal`, fundo `--cor-sobreposicao`.
- Aviso flutuante: `mat-snackbar` com fundo `--cor-inversa-fundo`, texto branco, ação em `--cor-destaque`.
- Superfícies sobrepostas (`mat-menu`, painel do `mat-select`, calendário do `mat-datepicker`): fundo `--cor-superficie`, texto `--cor-texto`, borda `--cor-borda`, hover de item `--cor-superficie-suave`, item ou dia selecionado com fundo `--cor-primaria` e texto branco.
- `matTooltip`: fundo `--cor-inversa-fundo`, texto branco.
- `mat-checkbox`, `mat-radio-button` e `mat-slide-toggle`: marcado em `--cor-primaria` no tema claro e `--cor-primaria-texto` no escuro (contraste não textual de 3:1); desmarcado com contorno ou trilho `--cor-borda`. Rádio marcado: anel e ponto na cor de marcado (`--cor-primaria` no claro, `--cor-primaria-texto` no escuro), sobre a superfície. Sinal da caixa e marcador do interruptor ligado: branco no tema claro e `--cor-texto-sobre-destaque` no escuro (3:1 sobre `--cor-primaria-texto`); marcador do interruptor desligado: branco nos dois temas.
- `mat-progress-bar`: trilho `--cor-borda`; a cor do preenchimento é definida por quem usa.
- Seta de ordenação do `matSort`: `--cor-primaria-texto`.
- Camadas de estado (hover, foco, pressionado) do Material com opacidade 0 e ripple desligado globalmente: os estados visuais são só os definidos neste documento. Indicador de foco: regra global `:focus-visible { outline: 2px solid var(--cor-foco); outline-offset: 2px; }`; dentro do menu lateral, da faixa de destaque, do player de vídeo e do aviso flutuante, a variável `--cor-foco` é redefinida para o valor de `--cor-foco-sobre-escuro`. A regra global não se aplica a `input`, `textarea` e `mat-select` dentro de `mat-form-field`, que usam só o foco de campo (borda `--cor-primaria-texto` e contorno de 2px `--cor-primaria-clara` no `mat-form-field`). Em `mat-checkbox`, `mat-radio-button` e `mat-slide-toggle`, cujo `input` nativo é invisível, o contorno é desenhado no elemento do componente com `:has(:focus-visible)`. O mixin `mat.strong-focus-indicators` não é usado.
- Desabilitado: mesmas cores do estado normal com opacidade .45 (botões, campos, caixas, paginador).
- Densidade dos campos: altura de 36px (escala de densidade do `mat-form-field` ajustada pelos meios oficiais).
- Item selecionado de `mat-button-toggle-group` e `mat-chip-listbox`: estilizado por atributo ARIA do elemento do Material (`[aria-pressed="true"]`, `[aria-checked="true"]`, `[aria-selected="true"]`), nunca por classe interna; `hideSingleSelectionIndicator` ligado nos dois.
- `body`: fundo `--cor-fundo`, texto `--cor-texto`, fonte e tamanho base do projeto.

### Ativos (fase 3)

O projeto Angular 22 serve arquivos estáticos de `public/`. Onde as specs dizem `assets/...`, o arquivo fica em `projeto/public/assets/...` e a URL usada é `assets/...`. Criados na fase 3 a partir dos SVGs do mockup: `assets/marca.svg`, `assets/produtos/cafe.svg`, `assets/produtos/leite.svg`, `assets/produtos/suco.svg`, `assets/produtos/detergente.svg`, `assets/ajuda/capa-separar-pedido.svg`. As miniaturas da tabela de reposição usam as mesmas imagens dos produtos; o açúcar não tem imagem (`null`), diferente do mockup, que desenha uma miniatura para ele.

### Convenções de código

- Um componente por pasta, arquivos `<nome>/<nome>.ts`, `.html`, `.scss`, `.spec.ts` (ex.: `shared/ui/etiqueta/etiqueta.ts`). Classe em PascalCase sem sufixo (`Etiqueta`, `TelaPedidos`); serviços com sufixo `Service`. Sem arquivos de exportação (barrel) nas pastas de componentes: importa-se pelo caminho do arquivo. Exceções com `index.ts`: `core/modelos` e `core/dados`.
- Interfaces e funções auxiliares que uma spec manda exportar ficam em arquivo próprio na pasta do componente.

### Base de testes (fase 3)

- `src/testing/paleta.ts`: lista única da paleta para testes, com os valores dos temas claro e escuro copiados da tabela acima (não lidos dos tokens).
- `src/testing/cores.ts`: `definirTema('claro' | 'escuro')` (troca `data-tema`), `corDe(elemento, propriedade)` (cor computada normalizada para `rgb`/`rgba`) e `corDaPaleta(token, tema)`.
- `src/testing/texto.ts`: `normalizarTexto` (troca espaços não separáveis por espaço comum, para comparar "R$ 3.214,90").
- `src/testing/provedores.ts`: `provedoresDeTeste()` com `LOCALE_ID` `pt-BR` (e `registerLocaleData`), adaptador date-fns `ptBR`, `MatPaginatorIntl` do projeto, fonte padrão do `mat-icon`, animações desligadas e `CONFIG_MOCK` com atraso 0. O `provideEchartsCore` não entra aqui nem em `app.config.ts`: cada componente de gráfico o declara nos próprios `providers`, registrando só os módulos do ECharts que usa, para que o ECharts seja carregado sob demanda com a tela do Painel.
- Janela padrão dos testes: 1280×800 (configurada na fase 3). Testes de responsividade mudam o tamanho com `page.viewport` e restauram 1280×800 ao terminar.
- Orçamento de tamanho do build (`budgets` em `angular.json`): se o pacote inicial com o Angular Material passar do limite padrão do CLI, a fase 3 ajusta o limite para o tamanho medido mais 10% e registra o valor aqui.
- Estilos globais (tokens, tema, fontes) e `@angular/localize/init` carregados em todos os testes; o teste de cor de exemplo da fase 3 comprova isso nos dois temas.
- Hover, foco, teclado e tamanho da janela nos testes: `userEvent` e `page.viewport` de `vitest/browser`.
- Nos arquivos `.spec.ts` (e só neles) é permitido localizar partes internas do Material por seletor para ler a cor computada, quando o harness não a expõe. No código do componente continuam proibidos `::ng-deep` e seletores de classes internas.
- Script `npm run teste:componente -- <pasta>`: roda `ng test` só com os testes da pasta (`--include`), com diretório de cobertura próprio (`coverage/<nome>`) e sem checar tipos de arquivos de outras pastas em edição, para até 4 execuções simultâneas. Validado na fase 3 com duas execuções em paralelo.

## Dependências aprovadas

| Biblioteca | Para quê | Licença |
|------------|----------|---------|
| @angular/material 22.3.4, @angular/cdk 22.3.4 | biblioteca base | MIT |
| echarts 6.1.0 | gráficos | Apache-2.0 |
| ngx-echarts 22.0.0 | integração do ECharts com Angular | MIT |
| date-fns 4.4.0 | datas | MIT |
| @angular/material-date-fns-adapter 22.3.4 | adaptador do seletor de data (locale `ptBR`) | MIT |
| @angular/localize 22.3.4 | marcação de textos para tradução | MIT |
| material-symbols (pacote npm da fonte Material Symbols Outlined) | ícones, empacotados localmente | Apache-2.0 |
| Desenvolvimento: vitest, @vitest/browser-playwright e @vitest/coverage-v8 na mesma versão (5.1.2), playwright (com o Chromium baixado por `playwright install chromium`), angular-eslint, eslint, prettier | testes, lint e formatação (pré-aprovadas em `docs/padroes-angular.md`) | MIT / Apache-2.0 |

Vetadas: bibliotecas de máscara (ngx-mask), Tailwind, AG Grid, Chart.js, Karma, jsdom para testes de componente, qualquer outra biblioteca de componentes.

## Dados
- Origem: mock. Serviços em memória em `core/dados`, atrás de classes abstratas injetáveis, devolvendo `Promise`. Ver `specs/servicos-dados.md`.
- Contrato: os modelos de `specs/modelos.md` (`core/modelos`).
- Formato de erro: os serviços rejeitam com `ErroDados { mensagem: string }`. As telas mostram a mensagem padrão do projeto, não a do erro.
- Atraso e falha simulados: token de injeção `CONFIG_MOCK` (`{ atrasoMs: number; falhar: boolean }`, padrão `{ atrasoMs: 400, falhar: false }`; `atrasoMs: 0` nos testes das telas).

## Padrões globais
- Breakpoints: desktop acima de 1100px; tablet de 761px a 1100px (grades de 4 colunas viram 2; grades de 2 viram 1); celular até 760px (menu lateral vira barra horizontal no topo, formulário em 1 coluna, conteúdo com 16px de margem, tabelas rolam na horizontal dentro do próprio contêiner). Tokens SCSS `$bp-tablet: 1100px` e `$bp-celular: 760px`.
- Navegadores: duas últimas versões de Chrome, Edge, Firefox e Safari (desktop e celular). Testes automatizados em Chromium.
- Acessibilidade: WCAG 2.2 AA.
- Idiomas e formatos: só pt-BR, preparado para tradução. Todo texto visível e todo rótulo acessível é marcado com `i18n` (template) ou `$localize` (código). `LOCALE_ID` `pt-BR`. Data `dd/MM/yyyy`; data e hora `dd/MM/yyyy HH:mm`; número com separador de milhar `1.248`; moeda `R$ 3.214,90` (pipe `currency` com `BRL`); percentual com vírgula `12,4%`.
- Erro: falha ao carregar aparece no próprio componente, com `app-mensagem-estado` (tipo `erro`): "Não foi possível carregar." e botão "Tentar de novo"; cabeçalhos e filtros permanecem. Falha em ação do usuário aparece no aviso flutuante.
- Carregamento: `app-skeleton` no formato do conteúdo; a região tem `aria-busy="true"`.
- Vazio: `app-mensagem-estado` (tipo `vazio`) com ícone e frase; com filtro ativo, botão "Limpar filtros".
- Conteúdo longo: célula de tabela trunca em uma linha com reticências e mostra o texto completo em `matTooltip`; cartões, títulos e avisos quebram linha (título do cartão de produto: até 2 linhas, com reticências).
- Ações sem comportamento no mockup: o componente emite o evento e a tela chama `AvisoService.mostrar('Funcionalidade em breve.')`.
- Desabilitado: botões têm estado desabilitado próprio (ex.: "Repor"); campos, tabela de itens e área de envio só ficam desabilitados durante um envio. Não há estado "somente leitura" no projeto.
- Animações: respeitam `prefers-reduced-motion` (transições desligadas).

## Rotas

| Rota | Tela | Observação |
|------|------|------------|
| /login | Login | sem estrutura (menu e barra) |
| /painel | Painel | rota inicial após login; `/` redireciona para cá |
| /pedidos | Pedidos | aceita `?busca=<termo>` |
| /pedidos/novo | Novo pedido | |
| /pedidos/:numero | Detalhe do pedido (provisória) | |
| /produtos | Produtos | |
| /ajuda | Ajuda e treinamento | |
| ** | redireciona para /painel | |

Todas, exceto `/login`, são protegidas: sem sessão, redirecionam para `/login?retorno=<rota>`. Rotas carregadas sob demanda.

## Perguntas e respostas

Registro do que foi perguntado e respondido na fase 2 (23/12/2026).

1. Biblioteca base? **Angular Material.**
2. Regra quando a base não reproduz o layout? **Regra padrão.**
3. Tabelas? **A da biblioteca base.**
4. Gráficos? **ECharts com ngx-echarts.**
5. Paleta extraída (17 cores)? **Confirmada.**
6. Sete pares abaixo de 4,5:1? **Escurecer só os textos afetados.**
7. Cores fora das variáveis? **Criar tokens com os valores exatos.**
8. Tema escuro? **Sim.**
9. Paleta escura? **"pode propor e implementar, desde que não fuja dos tons oficiais. pode usar variações das cores do mockup para garantir uma boa ui".**
10. Ativação do tema escuro? **Sistema + botão na barra superior.**
11. Tipografia? **A do mockup.**
12. Estilo? **SCSS puro.**
13. Ícones? **Material Symbols Outlined.**
14. Datas, máscaras e formulários? **Material + date-fns.**
15. Dados? **Mock.**
16. Idiomas? **pt-BR preparado para tradução.**
17. Breakpoints? **Os do mockup.**
18. Navegadores? **Padrão do Angular.**
19. Acessibilidade? **WCAG 2.2 AA.**
20. Cobertura e commits? **80% e Conventional Commits.**
21. Erro global? **Mensagem no componente.**
22. Carregamento? **Skeleton** (mantido como exceção fora da base, pergunta 46).
23. Botão, botão de ícone, cartão, busca e paginação? **Material direto, com tema.**
24. Prefixo? **app.**
25. Links de número de pedido? **Rota /pedidos/:numero provisória.**
26. Busca global? **Leva à lista de pedidos filtrada.**
27. Notificações e contador? **Sino só emite evento; contador por entrada (pedidos "Em separação"), some em zero.**
28. Usuário logado? **Incluir tela de login.**
29. Layout do login? **Cartão centralizado.**
30. Validação do login? **Qualquer e-mail válido e senha não vazia.**
31. Extras do login? **Proteger as rotas, Sair, manter sessão ao recarregar (sessionStorage), mostrar/ocultar senha.**
32. Ações sem comportamento? **Evento + aviso "Em breve".**
33. Seletor 6/12 meses? **Recorta o gráfico na tela.**
34. Interatividade dos gráficos? **Só dica ao passar o mouse.**
35. Alternativa acessível e sem dados? **Tabela oculta + mensagem "Sem dados para o período".**
36. Regras de destaque? **Confirmadas: maior barra em destaque (empate: a primeira), ponto no último mês da série atual, cor do indicador por "bom ou ruim" independente da seta.**
37. Tabela de pedidos, onde ordenar/filtrar/paginar? **No serviço, uma página por vez.**
38. Ordenação e paginação? **Confirmadas, com o paginador do Material (sem páginas numeradas).**
39. Filtros, Colunas e Mais ações? **Proposta padrão.**
40. Seleção e cancelamento em lote? **Proposta padrão.**
41. Visão Lista e paginação de produtos? **Lista em tabela + paginador (8 nos cartões, 25 na lista).**
42. Chips de categoria? **Seleção única.**
43. Regras de estoque? **Situação vem do serviço.**
44. Imagens de produto? **Ilustrações do mockup como arquivos; sem imagem, fundo #DCEDEA com ícone.**
45. Validações do formulário? **Regras confirmadas; validar ao sair do campo e ao enviar.**
46. Cliente e adicionar item? **Seleção simples + item por modal.**
47. Anexo? **Um arquivo, arrastar funcional** (mantido como exceção fora da base, pergunta 55).
48. Envio e rodapé? **Proposta padrão ("Remover item?" com modal próprio; Cancelar sem confirmação).**
49. Modal e aviso flutuante? **Proposta padrão.**
50. Desfazer? **Cancela o pedido recém-criado.**
51. Vídeo? **URL por entrada, sem arquivo real.**
52. Atividade recente e faixa? **Proposta padrão.**
53. Peças sem equivalente no Material (avatar, aviso informativo, faixa, cabeçalho de página)? **Aproximar com peças do Material.**
54. Estados vazio e erro? **Proposta padrão.**
55. Conflito skeleton / área de envio com a resposta 53? **Manter skeleton e arrastar como exceções próprias.**
56. Conteúdo longo? **Tabela trunca, cartão quebra.**
57. Foco? **Contorno derivado da paleta.**

Respostas inferidas do mockup (para confirmação no resumo):

- Framework Angular (definido pelo fluxo).
- Tabelas em tela pequena rolam na horizontal, sem colunas fixas (CSS do mockup).
- Hover de botões, itens de menu e linhas como no CSS do mockup.
- O aviso flutuante dura 4 s (script do mockup).
- Estado desabilitado próprio só existe em botões; campos só são desabilitados durante um envio; não há somente leitura.

## Registro da fase 3

### Versões instaladas (exatas, travadas em `projeto/package-lock.json`)

Angular (`common`, `compiler`, `compiler-cli`, `core`, `forms`, `platform-browser`, `router`, `localize`), `material`, `cdk` e `material-date-fns-adapter` 22.3.4; `@angular/build` e `@angular/cli` 22.3.2; `typescript` 6.0.3; `rxjs` 7.8.2; `tslib` 2.8.1; `echarts` 6.1.0; `ngx-echarts` 22.0.0; `date-fns` 4.4.0; `material-symbols` 0.51.0; `vitest`, `@vitest/browser-playwright` e `@vitest/coverage-v8` 5.1.2; `playwright` 1.66.1 (Chromium 1260, no cache do usuário `ms-playwright`); `eslint` 10.17.0; `@eslint/js` 10.0.1; `angular-eslint` 22.9.0; `typescript-eslint` 8.77.0; `prettier` 3.10.3; `node` 24.24.0.

### Node local

`node@24` é devDependency; dentro de `npm run` e `npm exec`, o `node_modules/.bin` vem antes no PATH e tudo roda em Node 24 (`npm run node:versao`). Instalação (o npm 8 sob Node 20 pula binários opcionais), com `node_modules` ausente, a partir de `projeto/`: `npx -y -p node@24 -p npm@11 -- npm ci`, depois `npm exec playwright install chromium`. O npm 11 não é dependência do projeto. Nada foi instalado no sistema.

### Scripts

| Script | Comando |
|--------|---------|
| `npm run node:versao` | `node -v` |
| `npm start` | `ng serve` |
| `npm run build` | `ng build` |
| `npm test` | `ng test --watch=false` |
| `npm run teste:componente -- <pasta>` | `node scripts/teste-componente.mjs <pasta>` |
| `npm run lint` | `ng lint` |
| `npm run formatar` | `prettier --write .` |
| `npm run formatar:verificar` | `prettier --check .` |

### Orçamento do build

Não alterado (inicial: aviso 500 kB, erro 1 MB). Pacote inicial medido no projeto vazio: 303,21 kB. Se passar do limite ao entrarem os componentes, vale a regra de "Base de testes".

### Suposições adotadas

- Dependências de desenvolvimento exigidas pelas pré-aprovadas e incluídas: `node` (autorizada), `typescript`, `@angular/build`, `@angular/cli`, `@angular/compiler-cli`, `@eslint/js`, `typescript-eslint`. `jsdom`, gerado pelo CLI, não foi instalado.
- `core/dados/config.ts` (`CONFIG_MOCK` e `DATA_ATUAL`) criado na fase 3, porque `src/testing/provedores.ts` depende dele. `servicos-dados` usa esse arquivo e cria o restante.
- `core/provedores-ui.ts` reúne os provedores de interface usados por `app.config.ts` e `provedoresDeTeste()`. Além do listado nas decisões, define os padrões: `mat-form-field` outline com `subscriptSizing` dinâmico, segmentado sem indicador, interruptor sem ícone, diálogo com 440px e classe `fundo-modal`, painéis de menu e select com classe `superficie-sobreposta`.
- Os módulos `MatChipsModule` redefinem as opções padrão dos chips: o listbox precisa de `hideSingleSelectionIndicator` no template.
- Animações: nenhum provider (o Material 22 usa CSS e respeita `prefers-reduced-motion`); há regra global que reduz transições e animações. Nos testes, `MATERIAL_ANIMATIONS` desligado.
- Campos são transparentes (assentam sobre `--cor-superficie` de cartões e diálogos); só o `campo-busca` tem fundo próprio (`--cor-fundo`). O Material não expõe token de fundo para o campo outline.
- O contorno de foco do campo envolve o `mat-form-field` inteiro (inclui ajuda ou erro, quando houver), como descrito nas decisões.
- Alturas não especificadas: botões 36px, cabeçalho de tabela 40px, linha 48px, segmento 28px. Raio do menu 8px, do tooltip 4px, do aviso flutuante 6px.
- `--cor-marcado` e `--cor-marcado-sinal`: aliases em `tokens.scss` para as cores de caixa, rádio e interruptor de cada tema.
- O favicon gerado pelo CLI foi mantido.

## Registro do fechamento das ondas 1 e 2 (orquestrador)

Mudanças aplicadas em arquivos compartilhados, pelos meios oficiais do Material, a partir do que os desenvolvedores e o auditor encontraram:

- Cartão: a sombra `--sombra-cartao` entra pelo token de elevação do cartão outlined (a regra direta de `box-shadow` perdia para o Material).
- Seletor segmentado: raio de 6px, sem borda e sem espaço entre segmentos. Chip selecionado: borda de 1px.
- Botões: a variante elevada (usada por dentro do Material no botão "Fechar calendário") usa fundo `--cor-superficie` e texto `--cor-primaria-texto`. Botão de ícone: borda de 1px transparente (hover `--cor-borda`), conteúdo centralizado e ícone de 18px.
- Campos: campo com `mat-select` com 36px de altura; `mat-hint` em `--cor-texto-suave`; camada de estado do rádio transparente.
- Campo de busca (`campo-busca`): o contorno do Material fica transparente, com raio pequeno, e a borda em pílula é desenhada no próprio `mat-form-field` por sombra interna de 1px (`--cor-borda`; `--cor-primaria-texto` com foco). O recuo lateral do texto é de 16px, mínimo do Material (o mockup usa 12px).
- Tabela: título de coluna com a classe `num` alinhado à direita.
- `provideDadosMock()` registrado em `app.config.ts`.
- Teste global do tema: passou a conferir a sombra do cartão nos dois temas.

## Registro do fechamento da onda 3 (orquestrador)

- Arquivos compartilhados alterados: `src/testing/foco.ts` (novo) e `angular.json` (`setupFiles` do alvo de teste), para focar o documento no início de cada teste. Causa e evidência: o Tab simulado do executor não devolve o foco ao documento; a falha era intermitente e só aparecia na suíte completa (etiqueta, aviso-informativo, seletor-segmentado e tela-pedidos).
- Verificação: build ok (316,17 kB iniciais), lint ok, Prettier ok, `npm test` 5 vezes seguidas com 56 arquivos e 1.507 testes passando (linhas 100%, ramos 96,86%).

## Registro do fechamento das ondas 4 e 5 (orquestrador)

- Rotas ligadas: `app.routes.ts` exporta `ROTAS` de `core/navegacao/rotas`; `app.config.ts` registra `EstrategiaTitulo` como `TitleStrategy`.
- Orçamento do build: com as rotas ligadas, o pacote inicial mede 874,05 kB (190,38 kB estimados em transferência). Pela regra de "Base de testes", o limite de aviso passou de 500 kB para 962 kB (medido mais 10%); o limite de erro continua em 1 MB. Causa: os provedores globais de aparência (`core/provedores-ui.ts`) importam tokens de paginador, diálogo, menu, seleção, campo e interruptor do Material, o que traz esses módulos para o pacote inicial. As telas saem em pedaços separados, carregados sob demanda.
- Verificação final: build sem avisos, lint ok, Prettier ok, `npm test` 3 vezes seguidas com 58 arquivos e 1.595 testes passando (linhas 100%, ramos 96,77%).
- Conferência no navegador (Chromium, `npm start`): login, Painel, Pedidos, Produtos, Novo pedido, Ajuda e detalhe do pedido abrem com dados do mock nos temas claro e escuro, sem erros no console. Não conferidos manualmente: larguras de celular, outros navegadores e leitor de tela.
