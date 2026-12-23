# Spec: Gráfico de barras

**Status:** concluído
**Seletor:** `app-grafico-barras`
**Local:** `projeto/src/app/shared/ui/grafico-barras/`
**Referência no mockup:** Painel, "Vendas por categoria"
**Base:** ECharts `echarts` (série `bar`) via `ngx-echarts`, renderizador SVG

## Propósito

Compara valores por categoria em barras verticais, destacando a de maior valor.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| dados | `{ categoria: string; valor: number }[]` | sim | — | Barras, na ordem de exibição |
| descricao | `string` | sim | — | Nome acessível do gráfico |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | há dados | Gráfico de 210px de altura: linhas de grade horizontais `--cor-borda`, sem rótulos no eixo Y; barras com cantos superiores e inferiores arredondados (4px) em `--cor-primaria`; a barra de maior valor em `--cor-destaque` (em empate, só a primeira); acima de cada barra, o valor em "mil" arredondado ("42 mil"; abaixo de 1.000, o número inteiro), 11px/700 `--cor-texto`; abaixo, a categoria, 11px `--cor-texto-suave` |
| Dica | ponteiro sobre uma barra | Tooltip do ECharts: categoria e valor em moeda sem centavos (`R$ 42.000`), fundo `--cor-superficie`, borda `--cor-borda`, texto `--cor-texto` |
| Carregando | não se aplica (controlado pela tela) | — |
| Vazio | `dados` vazia | `app-mensagem-estado` tipo `vazio`: "Sem dados para o período" |
| Erro | não se aplica (controlado pela tela) | — |
| Desabilitado | não se aplica | — |

No tema escuro as barras comuns continuam em `--cor-primaria` (#0F5C5C); o valor escrito acima de cada barra garante a leitura.

## Interação e acessibilidade

- Só a dica ao passar o mouse. Animação desligada com `prefers-reduced-motion`.
- Contêiner com `role="img"` e nome = `descricao`.
- Tabela alternativa visível só para leitor de tela (`cdk-visually-hidden`): `caption` = `descricao`; colunas "Categoria" e "Valor" (moeda); uma linha por barra.
- Cores lidas dos tokens na renderização; o gráfico é refeito quando `TemaService.tema` muda.

## Responsividade

Largura total do contêiner, com redimensionamento automático.

## Dependências

`ngx-echarts` (`BarChart`, `GridComponent`, `TooltipComponent`, `SVGRenderer`), `TemaService`, `app-mensagem-estado`.

## Critérios de aceite

- **CA-01:** Dadas 5 categorias, então o gráfico é renderizado em SVG, com papel `img` e nome = `descricao`.
- **CA-02:** A tabela alternativa tem 5 linhas, com categoria e valor em moeda.
- **CA-03:** Dados os valores 42.000, 31.000, 24.000, 48.000 e 11.000, então só a quarta barra usa a cor de destaque.
- **CA-04:** Dado empate no maior valor, então só a primeira das empatadas usa a cor de destaque.
- **CA-05:** Os rótulos de valor aparecem como "42 mil", "31 mil" etc.
- **CA-06:** Dados vazios, então aparece "Sem dados para o período" e nenhum gráfico.
- **CA-07:** Quando o tema muda, então as opções do gráfico são refeitas com as cores do novo tema.
- **CA-08:** `COR:` no SVG, barra comum (`--cor-primaria`), barra em destaque (`--cor-destaque`), grade (`--cor-borda`), rótulo de valor (`--cor-texto`) e de categoria (`--cor-texto-suave`), nos dois temas.

## Notas de implementação e teste

- Valores em moeda neste componente não têm centavos (`currency` com `'1.0-0'`: "R$ 42.000").
- Escala do eixo de valores: a automática do ECharts, começando em 0.
- Tamanho de fonte dentro do gráfico: 11px (token de tipografia).
- Testes: dar largura e altura fixas ao elemento hospedeiro, esperar o evento `finished` do ECharts antes de ler o SVG e simular `matchMedia('(prefers-reduced-motion: reduce)')` para desligar a animação.
- `provideEchartsCore` é declarado nos `providers` deste componente, só com os módulos listados em Dependências.

## Fora de escopo

Barras horizontais, empilhadas, várias séries.

## Suposições

- Margens da área de desenho: 30px à esquerda, 10px à direita, 20px no topo e 30px embaixo, como no SVG do mockup.
- Largura das barras: 65% do espaço de cada categoria (34 de 52px no mockup).
- Todas as categorias são escritas (`interval: 0`), mesmo que em contêiner estreito ou com nomes longos os textos se sobreponham; não há quebra nem corte.
- "Ponteiro sobre uma barra": a dica é por barra; passar o mouse no espaço vazio da categoria ou no rótulo de valor não a abre.
- Sem clique, o cursor continua o padrão sobre as barras e os rótulos.
- Arredondamento do rótulo: meio para cima (41.500 vira "42 mil"); acima de 999 mil continua em "mil" com separador de milhar ("1.248 mil"). Abaixo de 1.000, valor sem casas decimais.
- O eixo de valores usa a escala automática, então as linhas de grade não coincidem com as posições desenhadas no mockup.
