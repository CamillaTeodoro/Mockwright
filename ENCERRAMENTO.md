# Encerramento do fluxo — Lume Estoque

Mockup: `mockups/mockup.html`. Projeto Angular: `projeto/`. Data: 23/12/2026.

## Resultado

- 43 de 43 componentes concluídos e aprovados em auditoria. Nenhuma pendência: `auditorias/pendencias.md` não existe porque nenhum componente chegou à terceira reprovação nem houve impasse.
- Verificação final: build de produção sem avisos, lint e Prettier sem erros, suíte completa 3 vezes seguidas com 58 arquivos e 1.595 testes passando (linhas 100%, ramos 96,77%).
- A aplicação foi aberta no navegador com as rotas ligadas: login, Painel, Pedidos, Produtos, Novo pedido, Ajuda e detalhe do pedido carregam nos temas claro e escuro, sem erros no console.
- Não conferido manualmente: larguras de celular, navegadores além do Chromium e leitor de tela. Esses pontos têm cobertura só pelos testes automatizados (larguras e papéis acessíveis).
- Nenhum commit foi feito.

## Como rodar

A máquina tem Node 20, e o Angular 22 exige Node 22 ou 24. O projeto traz o Node 24 como dependência local, usado automaticamente pelos scripts do npm. Rode sempre pelos scripts, dentro de `projeto/`:

| O que | Comando |
|-------|---------|
| Instalar (primeira vez ou máquina nova) | `npx -y -p node@24 -p npm@11 -- npm ci` e depois `npm exec playwright install chromium` |
| Abrir a aplicação em http://localhost:4200 | `npm start` |
| Suíte completa com cobertura | `npm test` |
| Testes de um componente | `npm run teste:componente -- shared/ui/etiqueta` (pasta relativa a `src/app`) |
| Build de produção | `npm run build` |
| Lint | `npm run lint` |
| Formatação | `npm run formatar:verificar` |

Login: qualquer e-mail válido e qualquer senha (dados de mock). A data "de hoje" do mock é fixa em 23/12/2026.

## Componentes concluídos

| Onda | Componentes |
|------|-------------|
| 1 | etiqueta, seletor-segmentado, chips-filtro, barra-estoque, menu-usuario, aviso-informativo, mensagem-estado, skeleton, cabecalho-pagina, menu-lateral, imagem-produto, area-envio, player-video, aviso-flutuante, modal-confirmacao, indicador, faixa-destaque, servicos-dados, barra-selecao, barra-filtros-pedidos, dialogo-adicionar-item |
| 2 | lista-atividades, grafico-linhas, grafico-rosca, grafico-barras, tabela-pedidos, tabela-ultimos-pedidos, celula-produto, cartao-produto, barra-superior, formulario-pedido, tabela-itens-pedido, tela-login, tela-detalhe-pedido |
| 3 | tabela-reposicao, tabela-produtos, estrutura-app, tela-painel, tela-pedidos, tela-novo-pedido, tela-ajuda |
| 4 | tela-produtos |
| 5 | navegacao |

Rodadas de auditoria: 31 componentes aprovados na primeira rodada e 12 na segunda (barra-estoque, area-envio, servicos-dados, cartao-produto, tabela-pedidos, formulario-pedido, barra-superior, tela-detalhe-pedido, estrutura-app, tela-pedidos, tela-novo-pedido, tela-produtos). Os relatórios estão em `auditorias/`.

## Pontos para sua decisão

São escolhas feitas durante o desenvolvimento, sempre pela opção mais conservadora, que mudam o que o usuário final vê ou faz. Confirme ou corrija.

### Diferenças em relação ao mockup

1. **Eixo dos gráficos:** as marcas do eixo Y são as automáticas do ECharts (no gráfico de linhas, de 30 em 30 mil até 210 mil; o mockup desenha de 50 em 50). O mesmo vale para a grade do gráfico de barras.
2. **Barra de estoque:** abaixo de 100%, a ponta direita do preenchimento é reta; o Material não oferece meio oficial de arredondá-la.
3. **Busca da barra superior:** recuo direito de 16px (mínimo do Material) em vez de 12px; no celular o texto de exemplo pode ser cortado.
4. **Açúcar sem ilustração:** o produto aparece com a miniatura genérica (registrado em "Ativos").
5. **Vídeo da Ajuda:** mostra "Vídeo indisponível", porque não há arquivo de vídeo real (decisão da fase 2).
6. **Linha de total dos itens:** sem destaque no hover.
7. **Rosca:** o trilho cinza sob as fatias não é desenhado.

### Comportamento

8. **Pedidos em separação:** o contador do menu (12, como no mockup) é a contagem real de pedidos nessa situação no mock; por isso muda quando um pedido é criado ou cancelado.
9. **Subtítulo de Produtos:** com um filtro ativo, conta só os produtos filtrados, e a página vazia mostra "0 produtos cadastrados".
10. **Cancelamento em andamento (Pedidos):** um segundo pedido de cancelamento é ignorado enquanto o primeiro não responde, mas os botões continuam com aparência ativa.
11. **Novo pedido, falha ao navegar depois de criar:** a tela é reabilitada com os dados mantidos; confirmar de novo criaria um segundo pedido.
12. **Novo pedido, sair durante o envio:** o sucesso leva a `/pedidos` mesmo que o usuário já esteja em outra tela.
13. **Voltar do navegador:** a tela anterior abre no topo, sem recuperar a posição de rolagem.
14. **Login com `?retorno=`:** `/` e caminhos desconhecidos, sem sessão, terminam em `/login?retorno=%2Fpainel`.
15. **Quantidade com vírgula ou ponto:** "2,0" é recusado como inválido (o campo numérico do navegador transformaria "1,5" em 15).
16. **Área de envio:** com um arquivo já escolhido, a troca só acontece arrastando outro; a mensagem de erro pode se repetir; tamanhos perto de 1 MB aparecem como "1.024 KB".
17. **Seletor segmentado e chips:** um valor que não corresponde a nenhuma opção deixa nada marcado.
18. **Tela ao cruzar 760px:** a estrutura troca de marcação e a tela é recriada (o que foi digitado em um formulário se perde ao redimensionar a janela por esse limite).
19. **Grade de produtos no celular:** 2 colunas, como no mockup.

### Acessibilidade

20. **Foco depois de "Tentar de novo" e "Limpar filtros":** o botão some quando a carga recomeça e quem usa teclado perde a posição. Vale para Painel, Ajuda, Produtos e demais telas com a mesma mensagem de estado. Sugestão: levar o foco ao título do cartão ou à região recarregada.
21. **Texto truncado só no hover:** nomes de cliente, fornecedor, categoria e produto truncados mostram o texto completo em dica só com o mouse; o texto completo continua disponível para leitores de tela, mas não para quem usa só teclado e enxerga a tela.
22. **Menu do usuário:** o nome acessível do botão não inclui o cargo, que aparece no texto visível (WCAG 2.5.3).
23. **Aviso flutuante:** some em 4 segundos (WCAG 2.2.1); não há como estender.
24. **Rótulos "Produto" e "Cliente":** clicar no rótulo não foca a seleção.
25. **Total da rosca:** não é lido por leitor de tela, a menos que a descrição do gráfico o inclua.
26. **Linhas selecionáveis da tabela de pedidos:** usam `aria-selected` em linhas de `table`.
27. **Opção desabilitada de seleção:** usa a opacidade .38 do Material, não a .45 do projeto.

### Técnicos

28. **Tamanho do pacote inicial:** 874 kB (190 kB em transferência). O limite de aviso foi ajustado para 962 kB, pela regra aprovada. Reduzir exigiria tirar do início os padrões globais do Material.
29. **Regex de e-mail duplicada** no login e no formulário de pedido.
30. **Data fixa do mock** (23/12/2026) e valores iniciais do formulário vêm de `core/dados/config.ts`.

## Achados de severidade baixa em aberto

Todos opcionais pela rubrica; nenhum altera o comportamento.

| Componente | Achado |
|------------|--------|
| tela-painel (rodada 1) | A-01: teste não confere o padding vertical do corpo da tabela. A-02: laços de cor sem conferir a quantidade de elementos. A-03: distância vertical entre as grades não medida. |
| estrutura-app (rodada 2) | A-03: sem teste para mudança só de fragmento mantendo a rolagem. |
| tela-novo-pedido (rodada 2) | A-01: o teste da falha de navegação não confere os valores do formulário mantidos. |
| navegacao (rodada 1) | A-01: contagem fixa de 8 importações dinâmicas no teste. A-02: ramo defensivo de `numeroDePedidoValido` sem teste. |
| tabela-pedidos (rodada 2) | A-05: painel do seletor "Itens por página" sem teste de cor. |
| tabela-reposicao, tabela-produtos | A spec não cita `MatTooltipModule` em "Dependências" (o código usa). |
| indicador | Comentário desatualizado em `indicador.scss` sobre a sombra do cartão. |
| formulario-pedido | Placeholder de seleção desabilitada e hover do botão do calendário resolvidos localmente, não no tema global. |

Os relatórios das ondas 1 e 2 em `auditorias/` podem conter outros achados baixos que não foram corrigidos; esta tabela lista os que acompanhei até o fim.

## Ocorrências do processo

- **Node:** única parada depois da aprovação; resolvida com o Node 24 local.
- **Limite de 4 desenvolvedores:** foi ultrapassado em alguns momentos (até 8 ciclos simultâneos nas ondas 1 e 2; 5 na onda 3, com correções curtas). Não houve conflito de arquivos, porque cada agente só mexeu na pasta do próprio componente.
- **Instabilidade da suíte:** no fechamento da onda 3, a suíte completa falhou em 2 de 4 execuções, em testes de teclado diferentes. Causa: o Tab simulado do executor não devolve o foco ao documento do teste. Correção: `src/testing/foco.ts`, registrado em `angular.json`. Depois dela, 16 execuções completas seguidas sem falha (8 do desenvolvedor, 5 no fechamento da onda 3 e 3 no fechamento final). O motivo de o Chromium não entrar no documento seguinte não foi descoberto.
- **Arquivos compartilhados alterados por mim:** `_pecas.scss`, `_botoes.scss`, `_campos.scss`, `app.config.ts`, `app.routes.ts`, `angular.json`, `src/testing/foco.ts`, `tema-global.spec.ts` e `core/dados/config.spec.ts`. Os registros estão ao final de `specs/decisoes-projeto.md`.

## Suposições registradas nas specs

Lista completa, por componente, como está na seção "Suposições" de cada spec.

### area-envio

1. O link "selecione um arquivo" é um `mat-button` com aparência de link (14px, peso 400, sublinhado, sem padding). No estado "Arrastando" ele também usa `--cor-texto`, como os demais textos.
2. No estado "Com arquivo", o ícone `description` usa a cor do texto da área (`--cor-texto-suave`; `--cor-texto` ao arrastar).
3. Desabilitado: a opacidade .45 é aplicada uma única vez, na área; os botões dentro dela não recebem a opacidade de novo.
4. O tipo é validado antes do tamanho, e a mensagem de tipo é sempre o texto fixo desta spec, mesmo com outro `tiposAceitos`. A mensagem de tamanho usa vírgula decimal ("1,5 MB").
5. A mensagem de erro só some ao aceitar um arquivo ou ao remover; trocar `arquivo` por fora não a apaga.
6. Arrastar algo que não é arquivo (texto, link) é ignorado: não muda o visual nem o comportamento do navegador.
7. Quando um arquivo escolhido pelo seletor é aceito e o foco estava em "selecione um arquivo" (que deixa de existir), o foco vai para "Remover arquivo" (WCAG 2.2 AA). Arquivo que chega por soltar, ou recusado, não move o foco.
### aviso-flutuante

- Sombra, largura mínima (344px) e recuo lateral padrão do `MatSnackBar` foram removidos (o mockup não os tem e a sombra usa cor da biblioteca): o aviso tem a largura do conteúdo, mantendo a largura máxima de 672px do Material no desktop. Como `mat.snack-bar-overrides` não cobre essas propriedades, o ajuste usa o seletor `mat-snack-bar-container` com a classe própria `aviso-flutuante-painel` e o filho direto dele (a superfície), sem `::ng-deep` nem classes internas; por isso o componente usa `ViewEncapsulation.None`, com todos os seletores presos a essa classe.
- `MatSnackBarLabel` é aplicado ao próprio componente (`hostDirectives`), o caminho oficial para o conteúdo personalizado receber o rótulo e a tipografia do snackbar.
- Tamanho do ícone: 16px, como o desenho do mockup.
- `rotuloAcao` vazio equivale a não informado (sem botão). Com `rotuloAcao` e sem `aoAcionar`, o clique apenas fecha o aviso. `aoAcionar` sem `rotuloAcao` é ignorado.
- Os 4 s contam a partir do fim da abertura (comportamento do `duration` do `MatSnackBar`).
- Mensagem longa quebra linha, sem truncar.
### aviso-informativo

- Entrada `texto` vazia: a faixa é exibida só com o ícone (o valor é mostrado como recebido, sem ocultar o componente).
- Palavra maior que a largura disponível é quebrada em qualquer ponto, para não transbordar.
- Fonte da mensagem: a base do projeto, herdada (14px, peso 400), como `.aviso` no mockup, que não define tamanho.
- A margem inferior de 16px de `.aviso` no mockup é espaçamento de layout e fica com a tela que usa o componente.
### barra-estoque

- O raio de 99px recorta o elemento `mat-progress-bar` inteiro, o que arredonda o trilho e o início do preenchimento (e a ponta direita quando ele chega a 100%). Abaixo de 100%, a ponta direita do preenchimento é reta, diferente do mockup: o Material não oferece meio oficial de arredondá-la.
- A quantidade não define cor nem fonte próprias: herda as do contêiner (`--cor-texto` por padrão).
- Em `em-falta`, o preenchimento fica transparente mesmo que `percentual` seja maior que zero; o valor do `progressbar` continua sendo o percentual recebido.
### barra-filtros-pedidos

- "Só se mudou": o texto sem espaços nas pontas é comparado com a última busca emitida ou recebida em `filtros` (a recebida também é aparada antes da comparação).
- Se a `busca` recebida é igual ao texto do campo sem espaços nas pontas, o campo não é reescrito (preserva os espaços de quem ainda digita). Se é diferente, substitui o texto e cancela a espera pendente.
- Escolher a opção já selecionada em "Situação" ou "Período" não emite (o `mat-select` não considera mudança).
- "Limpar filtros" restaura os campos na hora, mesmo que a tela não devolva a entrada `filtros`.
- `colunasAlteradas` sai na ordem fixa itens, pagamento, situação, ignora valores desconhecidos de `colunasVisiveis` e a marcação se acumula até a entrada mudar.
- Teclado no menu de colunas: ao abrir, o foco vai para a primeira caixa; Tab e Shift+Tab andam entre as caixas (o `mat-menu` fecharia no primeiro Tab); além da última ou antes da primeira, o menu fecha, como no `mat-menu`; espaço marca; Esc fecha e devolve o foco ao botão.
- A espera pendente da busca é descartada quando o componente é destruído.
- O texto "Colunas" e o botão ficam num mesmo grupo à direita, para não se separarem na quebra de linha.
- As seleções usam a largura padrão do `mat-form-field`; a busca tem 240px (100% até 760px).

### barra-selecao

- Os três botões ficam fora do `mat-toolbar` (que contém só o texto de contagem), ao lado dele dentro da faixa: dentro da barra o Material recolore o rótulo dos botões secundários e o hover deixaria de usar `--cor-primaria-texto`.
- `quantidade` negativa ou não numérica é tratada como vazio: nada é renderizado.
- A contagem usa o separador de milhar do projeto ("1.248 pedidos selecionados").
### barra-superior

- Enter com o campo só com espaços não emite e mantém o que foi digitado (a limpeza descrita em `buscar` vale só após emitir).
- Os botões de ícone e o `app-menu-usuario` ficam fora do `mat-toolbar` (que envolve só a busca), porque dentro dele o Material recolore os botões; fundo, borda e padding da barra ficam no `header`.
- O ícone da busca tem 15px, como no mockup, com 12px antes e 8px até o texto; usa `matIconPrefix` (variante de ícone do `matPrefix`).
- O recuo à direita do texto da busca é de 16px (mínimo fixo do `mat-form-field` outline), e não os 12px do mockup.
- No celular não há largura mínima para a busca: ela encolhe até o espaço restante (ainda utilizável em 320px) e o placeholder pode ser cortado.
### cabecalho-pagina
- A `mat-toolbar` contém só a trilha, o título e o subtítulo; as ações ficam ao lado dela, dentro do componente. Dentro da barra, o Material recolore os botões projetados de texto e de contorno (verificado nos estilos do `MatToolbar`), o que quebraria as cores do tema.
- Subtítulo vazio (`''`) é tratado como `null`: nenhum elemento é renderizado.
- Espaço de 16px entre o bloco de textos e as ações, inclusive quando elas quebram para a linha de baixo (`gap` de `.cabecalho` no mockup). As ações também quebram entre si quando não cabem numa linha.
### cartao-produto

- Nome com trecho sem espaços maior que o cartão quebra no meio da palavra, dentro do limite de 2 linhas, sem alargar o cartão.
- O `article` envolve o `mat-card`, com o nome do produto em `aria-label`.
- As duas metades do rodapé são iguais descontado o intervalo de 8px (grade de 2 colunas em `mat-card-actions`).
### celula-produto

- A dica (`matTooltip`) aparece sempre que o mouse passa sobre o nome, mesmo quando o nome não está truncado. Como a célula não é interativa, a dica não é alcançável pelo teclado; o nome completo continua no texto da célula para leitores de tela.
- O SKU não quebra linha.
### chips-filtro

- Se `valor` não corresponder a nenhuma opção, nenhum chip fica selecionado; o componente não escolhe outro nem emite evento (manter `valor` válido é de quem usa).
- O espaço de 8px vale também entre as linhas quando os chips quebram.
- Altura do chip de 32px, a padrão do Material (6px + linha de 20px + 6px).
- O contorno de foco (`--cor-foco`) é desenhado em volta do chip inteiro, porque o botão interno do Material recorta o próprio contorno.
- A borda de 1px do chip ativo é ligada no componente (`flat-selected-outline-width`), pois o Material não a desenha no selecionado.
- Hover não altera as cores do chip (o mockup não define).
### dialogo-adicionar-item

- Medidas não definidas na spec seguem o modal do mockup: 22px no corpo e nas laterais do título, rodapé com 14px 22px. Entre os campos, 16px; entre rótulo e campo, 6px; rótulo em 13px/600.
- O asterisco usa `--cor-erro-texto`, fica fora do nome acessível (`aria-hidden`) e a obrigatoriedade é anunciada por `aria-required` / `required` nos controles.
- Clicar no rótulo "Produto" não foca o campo (o `mat-select` não é um controle nativo e a spec não pede o comportamento); o rótulo está associado por `aria-labelledby`.
- Pressionar o mouse em "Voltar" não tira o foco do campo atual: sem isso, o erro que aparece ao sair do campo aumentaria o diálogo e deslocaria o botão durante o clique.
- A opção desabilitada "Nenhum produto disponível" usa texto `--cor-texto` com a opacidade padrão do Material: as decisões não definem a opacidade de uma opção de seleção desabilitada.
### estrutura-app

- O mockup não define o link "Pular para o conteúdo": fora de foco fica acima da área visível; em foco aparece no canto superior esquerdo, sobre o menu, com fundo `--cor-superficie`, texto `--cor-primaria-texto`, borda `--cor-borda` e contorno `--cor-foco-sobre-escuro` (fundo escuro atrás).
- Ativar o link leva o foco ao `main` sem alterar o endereço (o `href` seria resolvido pelo `base href` e sairia da rota atual).
- Acima de 760px a rolagem acontece dentro do `mat-sidenav-content` (o `mat-sidenav-container` tem a altura da janela); a barra superior rola junto com o conteúdo, como no mockup.
- O menu lateral não fecha com a tecla Esc (`disableClose`), por ser sempre aberto.
- (Comportamento vindo do mockup, `irPara` chama `window.scrollTo(0, 0)`.) A cada navegação concluída para outro caminho, a área que rola volta ao topo: o `mat-sidenav-content` acima de 760px e a janela até 760px. Mudança só de parâmetros de consulta ou de fragmento (como a retirada de `?busca=`) mantém a posição.
- O `main` não exibe contorno ao receber o foco programático do link de pular: não é interativo e o contorno ficaria cortado.
### etiqueta

- Usada a variante básica do `mat-chip` (atributo `mat-basic-chip`): o chip padrão tem padding interno fixo de 12px, que só se muda por classes internas; a básica deixa padding, raio, fonte e cores no próprio elemento.
- O `mat-chip-set` recua o conteúdo em 8px; o componente compensa com margem de `--espaco-8` no chip, para a pílula começar na borda do componente.
- O host é `inline-block`: a etiqueta ocupa só a largura do texto. A altura de linha é a herdada da página.
### faixa-destaque

- Até 760px, "alinhado à esquerda" é a borda interna do cartão (sob o círculo), não a coluna dos textos; o espaço entre as duas linhas é o mesmo de 18px.
- Os elementos são centralizados na vertical, como no mockup.
- Título e descrição longos quebram linha (regra de "Conteúdo longo" das decisões), sem encolher o círculo.
- Título é um parágrafo, não um cabeçalho (`h2`/`h3`): a spec não pede nível de cabeçalho.
- A margem abaixo da faixa (16px no mockup) fica a cargo da tela que a usa.
### formulario-pedido

- A entrada `dataMinima` também vai para o `min` do seletor de data: o calendário desabilita os dias anteriores, e texto digitado anterior à data mínima mostra a mesma mensagem da tabela. A tela deve passar a `criarFormularioPedido` e ao componente a mesma data.
- Os rótulos acessíveis do calendário (que o Material traz em inglês) são fornecidos em português por um `MatDatepickerIntl` próprio da pasta: "Abrir calendário", "Fechar calendário", "Mês anterior", "Próximo mês", "Escolher mês e ano", "Escolher o dia", "De <ano> a <ano>" etc.
- Clicar no rótulo "Cliente" não foca nem abre a seleção (o `mat-select` não é um controle nativo), como no diálogo de adicionar item. Clicar no título "Pedido urgente" alterna o interruptor.
- `focarPrimeiroInvalido()` considera os campos que têm validação (Cliente, E-mail, Data de entrega, Desconto); com o formulário válido o foco não se move.
- Escolher ou remover o anexo marca o controle `anexo` como alterado (`dirty`), como os demais campos.
- Ajustes visuais locais, por falta de cobertura no tema global: respiro vertical de 6px no campo Cliente (a seta do select o deixaria com 40px em vez de 36px); ajuda do desconto em `--cor-texto-suave`; camada de estado do rádio sem cor; hover do botão do calendário (fundo `--cor-fundo`, borda `--cor-borda`) desenhado no `mat-datepicker-toggle`, com o ícone em `--cor-texto-suave` também quando desabilitado, e afastado 8px da borda do campo; placeholder do Cliente desabilitado em `--cor-texto-suave`.
- Com o campo em erro e em foco ao mesmo tempo, a borda fica em `--cor-erro` (tema global).
- O ícone do botão do calendário é o `calendar_today` do Material Symbols (`mat-icon` com `matDatepickerToggleIcon`), no lugar do SVG padrão do Material.
### grafico-barras

- Margens da área de desenho: 30px à esquerda, 10px à direita, 20px no topo e 30px embaixo, como no SVG do mockup.
- Largura das barras: 65% do espaço de cada categoria (34 de 52px no mockup).
- Todas as categorias são escritas (`interval: 0`), mesmo que em contêiner estreito ou com nomes longos os textos se sobreponham; não há quebra nem corte.
- "Ponteiro sobre uma barra": a dica é por barra; passar o mouse no espaço vazio da categoria ou no rótulo de valor não a abre.
- Sem clique, o cursor continua o padrão sobre as barras e os rótulos.
- Arredondamento do rótulo: meio para cima (41.500 vira "42 mil"); acima de 999 mil continua em "mil" com separador de milhar ("1.248 mil"). Abaixo de 1.000, valor sem casas decimais.
- O eixo de valores usa a escala automática, então as linhas de grade não coincidem com as posições desenhadas no mockup.
### grafico-linhas

- Vazio: basta `categorias` vazia ou as duas séries com `valores` vazio. Com apenas uma série sem valores, o gráfico é exibido.
- Valores além do número de categorias são ignorados; valor que falta deixa a célula da tabela vazia e a série não aparece na dica daquele mês. O ponto fica no último valor desenhado da série atual.
- Dica: sem linha-guia do ponteiro, sem realce nem ponto nas séries (o mockup não define, e o padrão do ECharts usaria cores fora da paleta), sem sombra, texto de 11px e mantida dentro do gráfico (`confine`).
- Eixo Y: cada marca é o valor dividido por mil seguido de "mil" (ex.: 200 aparece como "0,2 mil"). As marcas e o máximo são os automáticos do ECharts (com os dados do mockup, de 30 em 30 mil até "210 mil", e não de 50 em 50).
- Margens da área de desenho: 48px à esquerda, 10px à direita, 16px no topo e 24px embaixo. Em larguras estreitas o ECharts pode omitir rótulos de mês alternados.
- Espaçamentos da legenda como no mockup: 16px entre itens, 6px entre quadrado e nome e 10px até o gráfico.
- Cursor: padrão (seta) sobre o ponto, as linhas e a área, porque o gráfico não tem clique (o ECharts usaria o cursor de mão).
### grafico-rosca

- A dica e a legenda escrevem o percentual no formato pt-BR, com no máximo 1 casa decimal ("58%", "12,5%").
- As fatias dividem a volta inteira na proporção dos percentuais: se a soma não for 100 (arredondamento), não sobra vão no anel. O trilho cinza que o mockup desenha por baixo das fatias não é desenhado, pois a spec não o cita.
- Com `fatias` preenchida e todos os percentuais zerados, o anel fica sem fatias; total, rótulo e legenda ("0%") continuam. A mensagem de vazio é só para `fatias` vazia.
- No centro, `total` e `rotuloTotal` são centrados na horizontal, com o meio em 67px e 88px do topo do desenho de 150px; `rotuloTotal` tem peso 400.
- Texto da dica com 11px, como no gráfico de linhas.
- Legenda com o texto em `--cor-texto` e 14px (tamanho do corpo do mockup), 8px entre o quadrado e o rótulo (mockup); rótulo longo quebra linha.
- Abaixo de 360px, a rosca fica centrada na horizontal e a legenda ocupa a largura toda, 20px abaixo.
- O texto central faz parte do desenho com `role="img"` e não é lido à parte por leitor de tela: o nome é só `descricao`, e quem usa o componente inclui nela o total se quiser que ele seja anunciado.
### imagem-produto

- `url` vazia (`''`) é tratada como `null` (estado vazio).
- Após uma falha, uma nova `url` é tentada novamente.
- O fundo `--cor-primaria-clara` permanece atrás da imagem já carregada (só aparece em áreas transparentes dela).
### indicador

- O espaçamento entre letras do valor (-0,5px) é um valor literal no SCSS: não há token para ele.
- A sombra `--sombra-cartao` é declarada no SCSS do componente: a elevação do cartão `outlined` do Material vence, por especificidade, a regra global `mat-card` (conferido no navegador: sem a declaração, `box-shadow` é `none`).
- Para o leitor de tela, a linha visível da variação inteira fica com `aria-hidden` e é substituída pelo texto "aumento de …" ou "queda de …", evitando leitura duplicada.
- "Ocupa a célula da grade" inclui esticar o cartão na altura da célula, como na grade do mockup; "textos quebram linha" inclui quebrar palavra sem espaços que não caiba na largura.
### lista-atividades

- Tamanho do `detalhe`: 12px (`--fonte-tamanho-12`); o mockup usa `small` (cerca de 11,7px), fora da escala do projeto. O `titulo` usa o tamanho base (14px) e peso 700.
- Altura de linha e espaçamento entre letras são os normais da fonte, como no mockup (não os do tema do Material para itens de lista). Os itens têm a altura do conteúdo, sem os 48px nem o recuo lateral padrão do `mat-list-item`.
- Texto longo sem espaços também quebra (`overflow-wrap: anywhere`).
- `tom` fora do tipo `Tom`: o item aparece normalmente e o ponto fica sem cor.
- O texto de vazio não tem botão de ação.
### mensagem-estado

- Espaço entre ícone, mensagem e botão: 8px (`--espaco-8`); a spec não define.
- A mensagem usa o tamanho base (14px), herdado.
- "Centralizado" é o alinhamento horizontal: o bloco tem a altura do conteúdo (com o padding) e não se centraliza na altura de um contêiner maior.
- O botão fica dentro do elemento com `role="alert"` ou `role="status"` (o contêiner do estado).
- `rotuloAcao` vazio (`''`) equivale a `null`: não há botão.
- Mensagem longa, mesmo sem espaços, quebra linha (regra de conteúdo longo do projeto).
### menu-lateral

- O número do contador segue o formato do projeto (`1.248`), na pílula e no nome acessível. O texto é "<rotulo>, <n> pendentes" também com 1. Contador negativo, `NaN` ou ausente equivale a 0.
- Rótulo maior que o espaço é truncado em uma linha com reticências, sem tooltip; o contador continua visível.
- Medidas não definidas: item de 38px de altura (padding do mockup com a linha do projeto); contador de 17px de altura com padding lateral de 6px (o mockup usa 1px 7px, sem token de espaçamento); espaçamento entre letras do mockup na marca (0,2px) e no título (1px).
- Até 760px, a barra inteira (marca e itens) rola na horizontal, como no mockup.
- A largura da coluna (232px) é definida por quem posiciona o menu; o componente ocupa ao menos toda a altura disponível.
### menu-usuario

- Espaço entre o círculo e o nome/cargo: 12px (`--espaco-12`), o intervalo que o mockup usa em `.topo-acoes`. O recuo horizontal do botão é o padrão global do `mat-button`.
- Nome em 14px (tamanho base) e peso 700 ("em negrito"); cargo em peso 400; entrelinha 1,25, como em `.usuario` no mockup.
- Nome e cargo não quebram linha (o botão tem altura fixa de 36px) e não são truncados.
- Até 760px, nome e cargo usam `display: none`; o nome acessível vem do `aria-label` do botão.
- Posição do menu: a padrão do projeto, sem ajuste próprio (o CDK reposiciona quando falta espaço).
- `nome` vazio ou só com espaços: o círculo aparece sem iniciais, sem texto substituto.
### modal-confirmacao

- `rotuloVoltar` vazio (`''`) é tratado como ausente: o botão secundário mostra "Voltar", para não existir botão sem nome.
- Medidas que a spec não cita, copiadas do mockup: ícone de 20px, 6px entre título e mensagem e 8px entre os botões.
- Título e mensagem longos quebram linha, inclusive palavras sem espaço (padrão global "Conteúdo longo"), sem rolagem horizontal.
- `role="alertdialog"`, o rótulo, a descrição, a largura e o foco são configurados por `abrirModalConfirmacao`, a única forma prevista de abrir o diálogo.
### navegacao

- `EstrategiaTitulo` fica em `rotas.ts` (não há arquivo próprio para ela no campo "Local").
- Rota sem título (nenhuma das atuais) não altera o título do documento: fica o anterior.
- `guardaSessao` guarda em `retorno` a URL já resolvida pelos redirecionamentos, com os parâmetros de consulta: `/` e caminhos desconhecidos, sem sessão, terminam em `/login?retorno=%2Fpainel`.
- As guardas só agem na navegação: a perda da sessão sem navegar não muda de tela (hoje a sessão só é encerrada por "Sair", que navega para `/login`).
- Sem testes `COR:`: não há interface própria.
### player-video

- Se o navegador recusar `play()`, o vídeo permanece com os controles nativos, sem mensagem; falha de mídia chega pelo evento `error` (estado Erro).
- `<video>` tem `playsinline`, para tocar dentro da caixa também no celular (iOS).
- A faixa de legendas não vem ativada (sem `default`); o usuário a liga pelos controles nativos. `urlLegenda` vazia equivale a `null`.
- `urlVideo` vazio ou inválido mostra o botão tocar e passa ao estado Erro quando o vídeo dispara `error`.
- Trocar `urlVideo` depois de tocar ou de falhar volta à capa (ou ao estado Vazio, se `null`).
- No estado Erro o foco não é movido (o `<video>` focado deixa de existir).
- O contorno de foco do `<video>` é desenhado por dentro (`outline-offset: -2px`), porque o recorte da caixa esconderia o contorno externo.
- Ícone `play_arrow` preenchido (`FILL` 1), 24px, como o triângulo cheio do mockup; botão sem sombra.
- Faixa "Vídeo indisponível": largura total, centralizada na vertical, texto no tamanho base (14px), padding 8px 12px. Padding da duração 2px 6px, como no mockup.
### seletor-segmentado

- `valor` sem opção correspondente: nenhuma opção fica marcada; o componente não escolhe outra nem emite evento.
- `valorChange` só é emitido por ação do usuário (clique ou teclado), usando o `change` do grupo do Material; mudança de `valor` vinda de fora não emite.
- Ajustes sobre o estilo global, no SCSS do componente: raio de 6px e sem borda no grupo (a classe do Material sobrepõe o global), `overflow: visible` para o contorno de foco não ser recortado e sem espaço entre os segmentos, como no `.abas` do mockup.
### servicos-dados

- `criar` com `clienteId` inexistente rejeita com `ErroDados` ("Cliente não encontrado.") e não grava nada.
- Empate na ordenação mantém o pedido mais recente primeiro, nas duas direções.
- Os dados devolvidos pelos métodos de consulta e por `criar` são cópias: alterá-los não altera os dados do mock.
- E-mail em formato válido é a regra do formulário de pedido e da tela de login: `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`.
- Valor gravado em `lume-sessao` que não tenha `nome`, `cargo` e `email` textuais é tratado como sem sessão, como o JSON inválido.
- `recentes` com limite negativo devolve lista vazia, como o limite zero.
- Distribuição dos pedidos gerados (determinística): os 11 mais recentes `em-separacao`, os 20 seguintes `em-transporte` e, no restante, `cancelado` nos índices múltiplos de 25 e `entregue` nos demais.
- A busca apara os espaços do início e do fim do termo antes de ignorar o "#" inicial.
### skeleton

- `quantidade` zero, negativa ou `NaN` não renderiza bloco; fracionária é truncada.
- "Pulso (1 a .5, 1,2 s)": o ciclo completo (1, .5, 1) dura 1,2 s e se repete sem parar, com aceleração `ease-in-out`.
- `largura` é aplicada ao elemento do componente e os blocos a preenchem, para que valores percentuais sigam o contêiner também dentro de linhas flexíveis.
- `altura` informada vale em qualquer forma; no círculo sem `altura`, a altura acompanha a largura (proporção 1:1).
- O círculo não encolhe em linhas flexíveis, para manter a largura informada.
### tabela-itens-pedido

- Vírgula ou ponto digitados (ou colados) na quantidade tornam o valor inválido, mesmo em "2,0". Motivo, verificado no Chromium em `en-US`: o campo numérico descarta a vírgula sem avisar e "1,5" viraria 15. O erro sai ao apagar, ao usar as setas ou ao sair do campo.
- `desconto` é aplicado como recebido, sem limitar a 0–30 (a validação é do formulário).
- O total é calculado em centavos, com meio centavo arredondado para cima.
- O nome do produto trunca em uma linha (largura máxima de 280px) e mostra o texto completo em `matTooltip` (`MatTooltipModule`), conforme o padrão global de conteúdo longo.
- A coluna de ação não tem título visível nem rótulo, como no mockup.
- Os 70px são a largura do `mat-form-field`; o `input` avança sobre o recuo do Material até 8px de cada borda, como o respiro do mockup, para caberem três dígitos ao lado das setas nativas. A mensagem de erro quebra linha dentro dos 70px.
- A linha de total não tem borda inferior (última linha da tabela no mockup) nem destaque no hover.
- A tela deve devolver `itens` como uma nova lista após `quantidadeAlterada`; as linhas são identificadas pelo `sku` (um item por produto), para não perder o foco.
### tabela-pedidos

- "Selecionar todos" fica desabilitada quando não há linhas exibidas (carregando, vazio e erro), com a opacidade .45 do projeto.
- Nos estados carregando e erro, os pedidos recebidos não são exibidos. Na carga, cada linha do corpo tem um skeleton que ocupa todas as colunas; `tamanho` zero, negativo ou inválido não gera linha.
- "Selecionar todos" substitui a seleção pelos números da página (números de fora dela são descartados); desmarcar esvazia a seleção.
- As mensagens de vazio e erro ficam abaixo da tabela, fora do contêiner de rolagem horizontal, para aparecerem inteiras no celular.
- A coluna de ações não tem título.
- Os cabeçalhos ordenáveis continuam ativos sem linhas. O `matSort` mostra a coluna clicada de imediato; a tela deve devolver a nova `ordenacao`.
- As células não forçam uma linha só (exceto o cliente): como no mockup, o texto pode quebrar antes de a tabela rolar.
- A camada da caixa de seleção foi reduzida para 20px (o alvo de toque continua com 48px), para o cabeçalho ficar com 41px e a linha com 57px, como no mockup.
- O sublinhado que o `matSort` acrescenta no foco por teclado foi desligado (`--mat-focus-indicator-fallback-border-style: none`); vale só o contorno global. A seta que o Material mostra, esmaecida, no hover ou foco de coluna não ordenada foi mantida (mesma cor `--cor-primaria-texto`).
- "Cancelar pedido" desabilitado usa a opacidade .45 do projeto, no lugar da .38 do Material.
- O seletor "Itens por página" do paginador é um campo: no foco de teclado vale o foco de campo das decisões do projeto (borda `--cor-primaria-texto` e contorno de 2px `--cor-primaria-clara`), e não o contorno `--cor-foco`; os botões do paginador usam `--cor-foco`.
### tabela-produtos

- Categoria longa segue a regra global de conteúdo longo: uma linha com reticências (largura máxima de 220px, a mesma do cliente em "Últimos pedidos") e `matTooltip` com o texto completo. O nome do produto já é tratado pelo `app-celula-produto`.
- Com `produtos` vazio (estado que a tela não deve entregar), a tabela mostra só o cabeçalho, sem mensagem própria.
- Os botões de ação ficam alinhados à direita da célula.
### tabela-reposicao

- Fornecedor é truncado em uma linha, com largura máxima de 220px, e tem `matTooltip` com o texto completo (também quando cabe), conforme a regra global de "Conteúdo longo". O nome do produto segue o truncamento de `app-celula-produto`.
- Nenhuma célula quebra linha: em largura estreita a tabela rola na horizontal dentro do contêiner.
- A última linha não tem borda inferior (padrão do Material, igual ao mockup); a borda `--cor-borda` de CA-04 vale para as demais linhas e para o cabeçalho.
- As linhas são exibidas na ordem recebida.
### tabela-ultimos-pedidos

- O `matTooltip` do cliente existe em todas as linhas, mesmo quando o nome cabe nos 220px. As células não recebem foco; o nome completo continua no texto da página para leitores de tela.
- Os 220px valem para o texto do cliente, sem contar o preenchimento da célula.
- A rolagem horizontal fica no contêiner em qualquer largura (só aparece quando a tabela não cabe).
- O título "Total" é alinhado à direita no SCSS do componente, como no mockup, porque o `text-align: left` global do cabeçalho vence a classe `num`.
### tela-ajuda

- Em 2 colunas, os dois cartões têm a mesma altura (a do mais alto), como na grade do mockup.
- Fora do estado "Carregando", o corpo do cartão "Atividade recente" fica com `aria-busy="false"`, como na tela do Painel.
### tela-detalhe-pedido

- O componente exibe `numero` como recebido, sem validar nem formatar (a restrição a dígitos é da rota).
- Espaço entre o cabeçalho e o aviso: só a margem inferior de 20px do `app-cabecalho-pagina`; o componente não acrescenta espaçamento próprio (margens do conteúdo ficam com a estrutura da aplicação).
### tela-login

- Durante o carregamento o botão de mostrar/ocultar senha também é desabilitado (faz parte do campo). Ele não recebe opacidade própria, para não somar com a do campo.
- O botão "Entrar" cancela o `mousedown` padrão. Sem isso, o campo perde o foco antes do clique, a mensagem de erro dele desloca o botão e um clique perto da borda se perde (verificado no navegador).
- O asterisco dos rótulos segue o formulário de pedido: `--cor-erro-texto`, oculto de leitores de tela.
- A mensagem "E-mail ou senha inválidos." permanece enquanto o usuário edita os campos e some ao reenviar.
- Depois do sucesso a tela continua em carregamento até ser trocada pela navegação. Um novo envio durante o carregamento é ignorado.
- Senha só com espaços conta como preenchida.
- Em janelas mais baixas que o cartão há 16px de respiro acima e abaixo dele, e a página rola.
- O ícone do botão de senha usa a cor padrão do botão de ícone do projeto (`--cor-texto`) e o tamanho de 18px do tema.
### tela-novo-pedido

- No estado de erro, o cartão mostra só `app-mensagem-estado`, sem o topo "Dados do pedido"; cabeçalho da página e aviso informativo permanecem.
- O aviso de sucesso aparece logo após a criação, sem esperar a navegação para `/pedidos`. Se ela falhar ou for recusada, não é falha do envio: o aviso com "Desfazer" permanece e a tela é reabilitada, com os dados mantidos (uma nova confirmação criaria outro pedido).
- Se o usuário sair da tela por "Cancelar" (ou outro link) durante o envio, o resultado continua sendo tratado: sucesso leva a `/pedidos` com o aviso, e falha mostra o aviso de erro.
- A mensagem "Adicione pelo menos um item." só volta a aparecer numa nova tentativa de confirmar (remover o último item não a exibe).
- A mensagem de itens usa 12px, como as mensagens de erro do mockup, com padding 8px 18px 12px.

### tela-painel

- Carregando: como a quantidade de indicadores só é conhecida depois da carga, são exibidos 4 cartões de skeleton (as 4 colunas da grade).
- Carregando: os 4 cartões mostram só o título e o skeleton; o seletor de período e "Ver todos" aparecem com os dados. As ações do cabeçalho da página permanecem.
- "Tentar de novo" volta ao estado de carregamento até a nova resposta.
- O corpo do cartão "Últimos pedidos" não tem padding algum (nem lateral nem vertical): a tabela encosta no topo e nas bordas do cartão, como no mockup.
- A "região de conteúdo" com `aria-busy` é o bloco abaixo do cabeçalho da página; fora do carregamento o atributo vale `false`.
### tela-pedidos

- O texto de busca recebido pela URL é uma mudança de filtros como as outras: além de voltar à página 0, limpa a seleção.
- A volta à última página válida vale só para a recarga feita após um cancelamento; em qualquer outra consulta, uma página sem linhas é exibida como estado vazio.
- No cancelamento pela linha, o modal é aberto na tarefa seguinte, depois que o menu fecha e devolve o foco ao botão "Mais ações"; sem isso, o foco se perderia ao fechar o modal (verificado em teste no navegador).
- O cartão recorta o conteúdo nos cantos (`overflow: hidden`), para o fundo do paginador não cobrir a borda arredondada.
- Enquanto uma chamada a `cancelar` está pendente, um novo pedido de cancelamento (em lote ou pela linha) é ignorado, sem abrir o modal; as demais ações continuam disponíveis.
- O texto de `busca` é aparado antes de virar filtro; só com espaços, é tratado como vazio (não altera os filtros nem a URL).
### tela-produtos

- O total do subtítulo é o `total` da última resposta de `listar`, o mesmo do paginador: com um chip ativo, conta só os produtos do filtro, e na página vazia mostra "0 produtos cadastrados".
- Na falha ou no vazio dos produtos o paginador sai da tela. Enquanto carrega, fica visível e desabilitado, com o último total conhecido ("Mostrando 0 de 0" na primeira carga).
- O paginador fica solto na tela, fora de cartão, com o fundo de superfície do tema e 16px acima.
- "Tentar de novo" (produtos ou reposição) é ignorado enquanto a chamada correspondente está pendente.
- "Sem padding lateral" nas tabelas: o corpo do cartão fica sem padding nos quatro lados (como no mockup), também no vazio e no erro da reposição; no carregamento vale o padding padrão. O corpo da reposição tem `aria-busy="true"` enquanto carrega.
- Trocar de visão mantém o filtro escolhido. Sem categorias ainda carregadas, os chips são só "Todos" e "Em falta".
