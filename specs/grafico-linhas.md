# Spec: Gráfico de linhas

**Status:** concluído
**Seletor:** `app-grafico-linhas`
**Local:** `projeto/src/app/shared/ui/grafico-linhas/`
**Referência no mockup:** Painel, "Faturamento por mês" (legenda + SVG de linhas)
**Base:** ECharts `echarts` (série `line`) via `ngx-echarts` (diretiva `echarts`), renderizador SVG

## Propósito

Compara duas séries mensais: a atual (linha cheia com área) e a anterior (linha tracejada).

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| categorias | `string[]` | sim | — | Rótulos do eixo X ("jan" … "dez") |
| serieAtual | `{ nome: string; valores: number[] }` | sim | — | Ex.: nome "2026" |
| serieAnterior | `{ nome: string; valores: number[] }` | sim | — | Ex.: nome "2025" |
| descricao | `string` | sim | — | Nome acessível do gráfico |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | há categorias e valores | Legenda acima (marcação própria, não a do ECharts): quadrado de 10px (raio `--raio-mini`, 4px) + nome, 12px `--cor-texto-suave`; atual em `--cor-primaria-texto`, anterior em `--cor-destaque`. Gráfico de 240px de altura: linhas de grade horizontais `--cor-borda`; rótulos dos eixos 11px `--cor-texto-suave`; eixo Y de 0 ao máximo automático do ECharts, em "mil" (ex.: "150 mil"; zero como "0"); série atual: linha de 2,5px `--cor-primaria-texto`, sem suavização, área `--cor-grafico-area`, sem pontos, exceto no último valor (círculo de 4,5px `--cor-primaria-texto` com borda de 2px `--cor-superficie`); série anterior: linha de 2px `--cor-destaque` tracejada (5 4), sem pontos nem área |
| Dica | ponteiro sobre o gráfico | Tooltip do ECharts por eixo: categoria e o valor de cada série em moeda (`R$ 184.320`), fundo `--cor-superficie`, borda `--cor-borda`, texto `--cor-texto` |
| Carregando | não se aplica (controlado pela tela) | — |
| Vazio | `categorias` vazia ou as duas séries sem valores | `app-mensagem-estado` tipo `vazio`: "Sem dados para o período" (sem legenda) |
| Erro | não se aplica (controlado pela tela) | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

- Só a dica ao passar o mouse; sem clique, zoom ou legenda clicável. Animação do ECharts desligada com `prefers-reduced-motion`.
- O contêiner do gráfico tem `role="img"` e nome = `descricao`.
- Tabela alternativa visível só para leitor de tela (classe `cdk-visually-hidden`): `caption` = `descricao`; colunas "Mês", nome da série atual e nome da anterior; uma linha por categoria, valores em moeda.
- As cores são lidas dos tokens no momento da renderização (`getComputedStyle` do elemento) e o gráfico é refeito quando `TemaService.tema` muda.

## Responsividade

Largura total do contêiner; o gráfico se redimensiona com ele (`autoResize`).

## Dependências

`ngx-echarts` (`provideEchartsCore` com `LineChart`, `GridComponent`, `TooltipComponent`, `SVGRenderer`), `TemaService`, `app-mensagem-estado`.

## Critérios de aceite

- **CA-01:** Dadas 12 categorias e duas séries, então o gráfico é renderizado em SVG com um elemento de papel `img` e nome = `descricao`.
- **CA-02:** A legenda mostra os nomes das duas séries, na ordem atual, anterior.
- **CA-03:** A tabela alternativa tem 12 linhas de dados, com os valores das duas séries em moeda (ex.: "R$ 184.320").
- **CA-04:** Dadas categorias vazias, então aparece "Sem dados para o período" e nenhum gráfico nem legenda.
- **CA-05:** Quando as entradas mudam (ex.: de 12 para 6 categorias), então a tabela alternativa e o gráfico passam a ter 6 pontos.
- **CA-06:** Quando o tema muda, então as opções do gráfico são refeitas com as cores do novo tema.
- **CA-07:** `COR:` no SVG renderizado, traço da série atual (`--cor-primaria-texto`), traço da anterior (`--cor-destaque`), linhas de grade (`--cor-borda`), rótulos dos eixos (`--cor-texto-suave`) e quadrados da legenda, nos dois temas.

## Notas de implementação e teste

- Valores em moeda neste componente não têm centavos (`currency` com `'1.0-0'`: "R$ 184.320").
- Escala do eixo de valores: a automática do ECharts, começando em 0.
- Tamanho de fonte dentro do gráfico: 11px (token de tipografia).
- Testes: dar largura e altura fixas ao elemento hospedeiro, esperar o evento `finished` do ECharts antes de ler o SVG e simular `matchMedia('(prefers-reduced-motion: reduce)')` para desligar a animação.
- `provideEchartsCore` é declarado nos `providers` deste componente, só com os módulos listados em Dependências.

## Fora de escopo

Mais de duas séries, seleção de período (feita pela tela), exportação.

## Suposições

- Vazio: basta `categorias` vazia ou as duas séries com `valores` vazio. Com apenas uma série sem valores, o gráfico é exibido.
- Valores além do número de categorias são ignorados; valor que falta deixa a célula da tabela vazia e a série não aparece na dica daquele mês. O ponto fica no último valor desenhado da série atual.
- Dica: sem linha-guia do ponteiro, sem realce nem ponto nas séries (o mockup não define, e o padrão do ECharts usaria cores fora da paleta), sem sombra, texto de 11px e mantida dentro do gráfico (`confine`).
- Eixo Y: cada marca é o valor dividido por mil seguido de "mil" (ex.: 200 aparece como "0,2 mil"). As marcas e o máximo são os automáticos do ECharts (com os dados do mockup, de 30 em 30 mil até "210 mil", e não de 50 em 50).
- Margens da área de desenho: 48px à esquerda, 10px à direita, 16px no topo e 24px embaixo. Em larguras estreitas o ECharts pode omitir rótulos de mês alternados.
- Espaçamentos da legenda como no mockup: 16px entre itens, 6px entre quadrado e nome e 10px até o gráfico.
- Cursor: padrão (seta) sobre o ponto, as linhas e a área, porque o gráfico não tem clique (o ECharts usaria o cursor de mão).
