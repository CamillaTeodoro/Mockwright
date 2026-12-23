# Auditoria: Gráfico de rosca — rodada 1

**Spec:** `specs/grafico-rosca.md`
**Veredito:** aprovado

## Execução

- Testes: 31/31, ignorados: 0. Três execuções seguidas com o mesmo resultado, em Chromium real.
- Cobertura: linhas 100% (30/30), ramos 88,88% (8/9) (mínimo: 80%)
- Lint e tipos: ok. ESLint no projeto inteiro, Prettier na pasta do componente, checagem de tipos com `tsconfig.app.json` e `tsconfig.spec.json`.
- Build completo e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: renderiza 4 fatias em SVG, com papel img e nome igual à descrição" (inclui ausência de canvas); "CA-01: o nome acessível acompanha a entrada descricao" | coberto |
| CA-02 | "CA-02: a legenda é uma lista com 4 itens, na ordem das fatias, com rótulo e percentual"; "CA-02: a legenda e o gráfico acompanham a entrada fatias" | coberto |
| CA-03 | "CA-03: total e rotuloTotal aparecem no centro da rosca, um abaixo do outro"; "CA-03: o centro acompanha as entradas total e rotuloTotal" | coberto |
| CA-04 | "CA-04: com fatias vazias mostra "Sem dados para o período", sem rosca nem legenda" | coberto |
| CA-05 | "CA-05: quando o tema muda, o gráfico é refeito com as cores do novo tema" (fatias, textos centrais e fundo da dica) | coberto |
| CA-06 | "COR: CA-06 fatias, quadrados, total e rótulos", temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os seis critérios têm teste que verifica o comportamento. |
| 2. Estados | atende | Padrão, dica e vazio são exercitados, além da passagem de vazio para com dados. |
| 3. Entradas e saídas | atende | As quatro entradas têm teste de efeito. Há testes para percentuais zerados, soma diferente de 100, decimal e rótulo longo. Falta o arredondamento (A-01). |
| 4. Qualidade das asserções | atende | As asserções leem o que está pintado: raios interno e externo, início e fim de cada fatia, cor no ponto. Exceção pequena em A-02. |
| 5. Comportamento, não implementação | atende | A leitura da estrutura do SVG é necessária, pois o ECharts não tem harness. |
| 6. Isolamento | atende | `matchMedia` é simulado; `localStorage`, tema, simulações e posição do ponteiro são restaurados entre testes. |
| 7. Acessibilidade | atende | Papel, nome, legenda em lista, ausência de elementos focáveis e movimento reduzido são verificados. Ver A-03 para o Safari. |
| 8. Legibilidade | atende | Os nomes citam o critério, o estado ou a suposição. |
| 9. Uso da biblioteca de componentes | atende | ECharts, série `pie`, via `ngx-echarts`, renderizador SVG, com `provideEchartsCore` no componente. O estado vazio usa `app-mensagem-estado`. |
| 10. Cores do mockup | atende | Tokens iguais à paleta aprovada nos dois temas; nenhuma cor fixa no componente; realce padrão do ECharts desligado. |
| 11. Execução | atende | Sem falha, sem teste ignorado, sem variação em três execuções e sem espera de tempo fixo. |

## Conferência de cores

Valores no formato claro / escuro.

| Papel e estado | Cor esperada | Cor exibida | Teste de cor que cobre | Situação |
|----------------|--------------|-------------|------------------------|----------|
| Fatia sucesso | #2E8B57 | igual | COR: CA-06; CA-05 | ok |
| Fatia info | #2F6FB0 | igual | COR: CA-06; CA-05 | ok |
| Fatia destaque | #E8A33D | igual | COR: CA-06; CA-05 | ok |
| Fatia erro | #C4432B | igual | COR: CA-06; CA-05 | ok |
| Fatias, contorno | nenhum | nenhum | COR: CA-06 | ok |
| Quadrados da legenda (4) | mesmas cores das fatias | igual | COR: CA-06 | ok |
| Total | #1E2A2A / #E6EFED | igual | COR: CA-06; CA-05 | ok |
| Rótulo do total | #647070 / #9FB3B1 | igual | COR: CA-06; CA-05 | ok |
| Legenda, rótulo e percentual | #1E2A2A / #E6EFED | igual | COR: CA-06 | ok |
| Dica, fundo | #FFFFFF / #0E2828 | igual | COR: Estado Dica; CA-05 | ok |
| Dica, borda | #E2DED5 / #274746 | igual | COR: Estado Dica | ok |
| Dica, texto | #1E2A2A / #E6EFED | igual | COR: Estado Dica | ok |
| Vazio, ícone e mensagem | #647070 / #9FB3B1 | não medida neste componente | testes de `app-mensagem-estado` | ok pelo código |

## Achados

Nenhum achado crítico, alto ou médio.

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `grafico-rosca.spec.ts:183` | A suposição "no máximo 1 casa decimal" só é testada com 12,5 e 87,5, que já têm uma casa. A dica também só é testada com percentuais inteiros. | Falta teste com percentual de duas ou mais casas, na legenda e na dica. |
| A-02 | Baixa | `grafico-rosca.spec.ts:278`, `:294`, `:304`, `:475` | Os laços sobre quadrados, percentuais, itens e textos da legenda não confirmam que há elementos. | Confirmar a quantidade de elementos antes de percorrê-los. |
| A-03 | Baixa | `grafico-rosca.html:14` e `grafico-rosca.scss:26` | A legenda é a única alternativa textual e usa `list-style: none`. O Safari com VoiceOver é conhecido por deixar de anunciar como lista um `ul` nessa condição. O texto continua sendo lido. Não testado em Safari. | Garantir a semântica de lista também no Safari e verificá-la em teste. |
| A-04 | Baixa | `opcoes-grafico-rosca.ts:82` a `:98` | Pela leitura do código do ECharts, a dica não quebra linha e fica presa a uma área de 150px. Um rótulo longo passaria da borda direita da rosca, sobre a legenda. Os rótulos do mockup são curtos. Não medido no navegador. | Definir o comportamento da dica com rótulo longo e cobri-lo com teste. |
| A-05 | Baixa | `grafico-rosca.spec.ts` (ausência) | Nenhum teste verifica que a dica some quando o ponteiro sai da fatia. | Falta teste da saída do ponteiro. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- O anel não tem o trilho cinza (#E2DED5) que o mockup desenha por baixo das fatias. No mockup as fatias somam 100% e o cobrem. A diferença está em "Suposições", então não é achado.
- O quadrado da legenda tem raio de 4px (`--raio-mini`) e o mockup usa 3px. A spec aprovada define 4px.
- O total não é lido por leitor de tela, a menos que quem usa o componente o inclua em `descricao`. Está em "Suposições"; convém verificar isso na spec e na auditoria da tela do Painel.
- A spec não define a dica com rótulo longo (ver A-04).
