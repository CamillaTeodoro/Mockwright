# Spec: Gráfico de rosca

**Status:** concluído
**Seletor:** `app-grafico-rosca`
**Local:** `projeto/src/app/shared/ui/grafico-rosca/`
**Referência no mockup:** Painel, "Pedidos por situação" (`.rosca`)
**Base:** ECharts `echarts` (série `pie` com raio interno) via `ngx-echarts`, renderizador SVG

## Propósito

Mostra a distribuição percentual de um total, com o total no centro e a legenda ao lado.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| fatias | `{ rotulo: string; percentual: number; cor: 'sucesso' \| 'info' \| 'destaque' \| 'erro' }[]` | sim | — | Fatias, na ordem de exibição (sentido horário a partir do topo) |
| total | `string` | sim | — | Texto central já formatado, ex.: "1.248" |
| rotuloTotal | `string` | sim | — | Texto abaixo do total, ex.: "pedidos" |
| descricao | `string` | sim | — | Nome acessível do gráfico |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | há fatias | À esquerda, rosca de 150px (espessura proporcional à do mockup: raio interno 64%, externo 88%), fatias nas cores `--cor-sucesso`, `--cor-info`, `--cor-destaque` e `--cor-erro` conforme `cor`, sem rótulos nas fatias; no centro, `total` (22px/700, `--cor-texto`) e `rotuloTotal` abaixo (11px, `--cor-texto-suave`). À direita (20px), legenda em marcação própria: lista com quadrado de 10px (raio `--raio-mini`, 4px) na cor da fatia, rótulo e percentual em negrito alinhado à direita ("58%"), 10px entre linhas |
| Dica | ponteiro sobre uma fatia | Tooltip do ECharts: rótulo e percentual ("Entregue: 58%"), fundo `--cor-superficie`, borda `--cor-borda`, texto `--cor-texto` |
| Carregando | não se aplica (controlado pela tela) | — |
| Vazio | `fatias` vazia | `app-mensagem-estado` tipo `vazio`: "Sem dados para o período" |
| Erro | não se aplica (controlado pela tela) | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

- Só a dica ao passar o mouse; sem destaque por clique nem legenda clicável. Animação desligada com `prefers-reduced-motion`.
- Rosca com `role="img"` e nome = `descricao`. A legenda é uma lista real, lida por leitor de tela (é a alternativa textual; não há tabela oculta adicional além dela, pois contém todos os dados).
- Cores lidas dos tokens na renderização; o gráfico é refeito quando `TemaService.tema` muda.

## Responsividade

Rosca com tamanho fixo de 150px; a legenda ocupa o restante. Abaixo de 360px de largura do contêiner, a legenda vai para baixo da rosca.

## Dependências

`ngx-echarts` (`PieChart`, `TooltipComponent`, `GraphicComponent`, `SVGRenderer`), `TemaService`, `app-mensagem-estado`.

## Critérios de aceite

- **CA-01:** Dadas 4 fatias, então o gráfico é renderizado em SVG, com papel `img` e nome = `descricao`.
- **CA-02:** A legenda tem 4 itens, na ordem das fatias, cada um com rótulo e percentual ("Entregue", "58%").
- **CA-03:** `total` e `rotuloTotal` aparecem no centro da rosca.
- **CA-04:** Dadas fatias vazias, então aparece "Sem dados para o período", sem rosca nem legenda.
- **CA-05:** Quando o tema muda, então as opções do gráfico são refeitas com as cores do novo tema.
- **CA-06:** `COR:` cada fatia no SVG e o quadrado correspondente na legenda (`--cor-sucesso`, `--cor-info`, `--cor-destaque`, `--cor-erro`), total (`--cor-texto`) e rótulo do total (`--cor-texto-suave`), nos dois temas.

## Notas de implementação e teste

- Tamanhos de fonte dentro do gráfico: total 22px e rótulo do total 11px (tokens de tipografia).
- Testes: dar largura e altura fixas ao elemento hospedeiro, esperar o evento `finished` do ECharts antes de ler o SVG e simular `matchMedia('(prefers-reduced-motion: reduce)')` para desligar a animação.
- `provideEchartsCore` é declarado nos `providers` deste componente, só com os módulos listados em Dependências.

## Fora de escopo

Cálculo dos percentuais, mais de 4 cores, seleção de fatia.

## Suposições

- A dica e a legenda escrevem o percentual no formato pt-BR, com no máximo 1 casa decimal ("58%", "12,5%").
- As fatias dividem a volta inteira na proporção dos percentuais: se a soma não for 100 (arredondamento), não sobra vão no anel. O trilho cinza que o mockup desenha por baixo das fatias não é desenhado, pois a spec não o cita.
- Com `fatias` preenchida e todos os percentuais zerados, o anel fica sem fatias; total, rótulo e legenda ("0%") continuam. A mensagem de vazio é só para `fatias` vazia.
- No centro, `total` e `rotuloTotal` são centrados na horizontal, com o meio em 67px e 88px do topo do desenho de 150px; `rotuloTotal` tem peso 400.
- Texto da dica com 11px, como no gráfico de linhas.
- Legenda com o texto em `--cor-texto` e 14px (tamanho do corpo do mockup), 8px entre o quadrado e o rótulo (mockup); rótulo longo quebra linha.
- Abaixo de 360px, a rosca fica centrada na horizontal e a legenda ocupa a largura toda, 20px abaixo.
- O texto central faz parte do desenho com `role="img"` e não é lido à parte por leitor de tela: o nome é só `descricao`, e quem usa o componente inclui nela o total se quiser que ele seja anunciado.
