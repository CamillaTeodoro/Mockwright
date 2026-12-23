# Spec: Tela Painel

**Status:** concluído
**Seletor:** `app-tela-painel`
**Local:** `projeto/src/app/features/painel/tela-painel/`
**Referência no mockup:** `#painel`
**Base:** composição de componentes do projeto dentro de `mat-card` (cartões com `mat-card-header`), com botões do Material

## Propósito

Resumo da operação do mês: indicadores, três gráficos e os últimos pedidos.

## Entradas

Nenhuma (componente de rota).

## Saídas (eventos)

Nenhuma.

## Comportamento

- Ao iniciar, chama `PainelService.carregar()`.
- Cabeçalho: título "Painel"; subtítulo "Resumo da operação em <mês por extenso> de <ano>" a partir de `DATA_ATUAL` ("dezembro de 2026"); ações: "Exportar relatório" (secundário; mostra o aviso "Funcionalidade em breve.") e "+ Novo pedido" (primário; link para `/pedidos/novo`).
- Grade de indicadores: 4 colunas, 16px entre elas, um `app-indicador` por item de `indicadores`.
- Linha 1 (colunas 2fr 1fr, 16px): cartão "Faturamento por mês", com `app-seletor-segmentado` no topo (opções `6` "6 meses" e `12` "12 meses"; inicial `12`; nome acessível "Período do gráfico") e `app-grafico-linhas` (descrição "Gráfico de linhas: faturamento mensal de <anoAtual> comparado a <anoAnterior>"; séries nomeadas pelos anos); com `6`, o gráfico recebe só os 6 últimos meses das duas séries. Cartão "Pedidos por situação" com `app-grafico-rosca` (descrição "Gráfico de rosca: pedidos por situação"; total com separador de milhar; `rotuloTotal="pedidos"`; rótulos e cores de `core/modelos/rotulos.ts`).
- Linha 2 (2fr 1fr): cartão "Últimos pedidos" com botão de texto "Ver todos" (link para `/pedidos`) e `app-tabela-ultimos-pedidos` sem padding lateral; cartão "Vendas por categoria" com `app-grafico-barras` (descrição "Gráfico de barras: vendas por categoria").
- Títulos de cartão são `h2`.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | dados carregados | Como descrito acima |
| Carregando | enquanto `carregar` está pendente | Cabeçalho normal. No lugar de cada indicador, cartão com `app-skeleton` (linha de 120px, bloco de 32px de altura e linha de 160px). Nos 4 cartões, título normal e `app-skeleton` em bloco de 200px no corpo. Região de conteúdo com `aria-busy="true"` |
| Erro | `carregar` rejeita | Cabeçalho normal; no lugar das grades, um cartão com `app-mensagem-estado` tipo `erro`: "Não foi possível carregar." + "Tentar de novo" (chama `carregar` de novo) |
| Vazio | dados sem itens | Tratado por cada componente (gráficos: "Sem dados para o período"; tabela: "Nenhum pedido encontrado"). Sem indicadores, a grade de indicadores não é renderizada |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Ordem de foco: ações do cabeçalho, seletor de período, "Ver todos", links da tabela. Um `h1` (título) e um `h2` por cartão.

## Responsividade

Até 1100px: indicadores em 2 colunas; linhas 1 e 2 em 1 coluna. Até 760px: igual, com o padding menor da estrutura.

## Dependências

`MatCardModule`, `MatButtonModule`, `RouterLink`, `app-cabecalho-pagina`, `app-indicador`, `app-seletor-segmentado`, `app-grafico-linhas`, `app-grafico-rosca`, `app-grafico-barras`, `app-tabela-ultimos-pedidos`, `app-skeleton`, `app-mensagem-estado`, `PainelService`, `AvisoService`, `DATA_ATUAL`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Dados os dados do mock, então aparecem o título "Painel", o subtítulo "Resumo da operação em dezembro de 2026", 4 indicadores e os cartões "Faturamento por mês", "Pedidos por situação", "Últimos pedidos" e "Vendas por categoria".
- **CA-02:** Enquanto a carga está pendente, então há skeletons, `aria-busy="true"` e nenhum indicador.
- **CA-03:** Quando a carga falha, então aparece "Não foi possível carregar."; ao clicar em "Tentar de novo", `carregar` é chamado de novo e, resolvendo, o conteúdo aparece.
- **CA-04:** Com o período em "12 meses", o gráfico de linhas recebe 12 categorias; quando o usuário escolhe "6 meses", recebe as 6 últimas ("jul" a "dez") e os 6 últimos valores de cada série.
- **CA-05:** O gráfico de rosca recebe 4 fatias com os rótulos "Entregue", "Em transporte", "Em separação", "Cancelado" e o total "1.248".
- **CA-06:** "+ Novo pedido" é um link para `/pedidos/novo` e "Ver todos" para `/pedidos`.
- **CA-07:** Quando o usuário clica em "Exportar relatório", então `AvisoService.mostrar` é chamado com "Funcionalidade em breve.".
- **CA-08:** Em largura de 1100px ou menos, os indicadores ficam em 2 colunas e os cartões em 1.
- **CA-09:** `COR:` título de cartão (`--cor-texto`), fundo e borda dos cartões (`--cor-superficie`, `--cor-borda`), borda inferior do topo do cartão (`--cor-borda`), nos dois temas.

## Fora de escopo

Exportação, filtros de período do painel, atualização automática.

## Suposições

- Carregando: como a quantidade de indicadores só é conhecida depois da carga, são exibidos 4 cartões de skeleton (as 4 colunas da grade).
- Carregando: os 4 cartões mostram só o título e o skeleton; o seletor de período e "Ver todos" aparecem com os dados. As ações do cabeçalho da página permanecem.
- "Tentar de novo" volta ao estado de carregamento até a nova resposta.
- O corpo do cartão "Últimos pedidos" não tem padding algum (nem lateral nem vertical): a tabela encosta no topo e nas bordas do cartão, como no mockup.
- A "região de conteúdo" com `aria-busy` é o bloco abaixo do cabeçalho da página; fora do carregamento o atributo vale `false`.
