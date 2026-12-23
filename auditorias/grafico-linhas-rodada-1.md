# Auditoria: Gráfico de linhas — rodada 1

**Spec:** `specs/grafico-linhas.md`
**Veredito:** aprovado

## Execução

- Testes: 27/27, ignorados: 0. Três execuções seguidas com o mesmo resultado, em Chromium real.
- Cobertura: linhas 100% (33/33), ramos 93,75% (15/16) (mínimo: 80%)
- Lint e tipos: ok. ESLint no projeto inteiro, Prettier na pasta do componente, checagem de tipos com `tsconfig.app.json` e `tsconfig.spec.json`.
- Build completo e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: renderiza em SVG, com papel img e nome igual à descrição" (inclui 12 vértices em cada linha e ausência de canvas); "CA-01: o nome acessível acompanha a entrada descricao" | coberto |
| CA-02 | "CA-02: a legenda mostra os nomes na ordem atual, anterior" | coberto |
| CA-03 | "CA-03: a tabela alternativa tem 12 linhas com os valores em moeda, só para leitor de tela" | coberto |
| CA-04 | "CA-04: com categorias vazias / as duas séries sem valores mostra "Sem dados para o período", sem gráfico nem legenda" | coberto |
| CA-05 | "CA-05: de 12 para 6 categorias, a tabela e o gráfico passam a ter 6 pontos" | coberto |
| CA-06 | "CA-06: quando o tema muda, o gráfico é refeito com as cores do novo tema" (série atual, grade e rótulo) | coberto |
| CA-07 | "COR: CA-07 traços, grade, rótulos e legenda", temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os sete critérios têm teste que verifica o comportamento. |
| 2. Estados | atende | Padrão, dica e vazio são exercitados, além da passagem de vazio para com dados. |
| 3. Entradas e saídas | atende parcialmente | As quatro entradas têm teste de efeito; valores a menos e a mais são testados. A ausência da série na dica não é verificada (A-01), e falta o caso com só a série atual vazia (A-03). |
| 4. Qualidade das asserções | atende parcialmente | As asserções leem o SVG desenhado: vértices, espessuras, tracejado, raio e posição do ponto. Exceção em A-01. |
| 5. Comportamento, não implementação | atende | A leitura da estrutura do SVG é necessária, pois o ECharts não tem harness. |
| 6. Isolamento | atende | `matchMedia` é simulado; `localStorage`, tema e simulações são restaurados após cada teste. |
| 7. Acessibilidade | atende | Papel, nome, `caption`, cabeçalhos, tabela oculta e movimento reduzido são verificados. |
| 8. Legibilidade | atende | Os nomes citam o critério, o estado ou a suposição. Exceção no nome do teste de A-01. |
| 9. Uso da biblioteca de componentes | atende | ECharts, série `line`, via `ngx-echarts`, renderizador SVG, só com os módulos listados na spec e `provideEchartsCore` no componente. O estado vazio usa `app-mensagem-estado`. |
| 10. Cores do mockup | atende | Tokens iguais à paleta aprovada nos dois temas; nenhuma cor fixa no componente. |
| 11. Execução | atende | Sem falha, sem teste ignorado, sem variação em três execuções. Há uma espera de tempo fixo (A-02). |

## Conferência de cores

Valores no formato claro / escuro.

| Papel e estado | Cor esperada | Cor exibida | Teste de cor que cobre | Situação |
|----------------|--------------|-------------|------------------------|----------|
| Traço da série atual | #0F5C5C / #7CC9C0 | igual | COR: CA-07; CA-06 | ok |
| Traço da série anterior | #E8A33D / #E8A33D | igual | COR: CA-07 | ok |
| Linhas de grade | #E2DED5 / #274746 | igual | COR: CA-07; CA-06 | ok |
| Rótulos dos eixos | #647070 / #9FB3B1 | igual | COR: CA-07; CA-06 | ok |
| Quadrado da legenda, atual | #0F5C5C / #7CC9C0 | igual | COR: CA-07 | ok |
| Quadrado da legenda, anterior | #E8A33D / #E8A33D | igual | COR: CA-07 | ok |
| Texto da legenda | #647070 / #9FB3B1 | igual | COR: CA-07 | ok |
| Área sob a série atual | rgba(15,92,92,.08) / rgba(124,201,192,.12) | igual | COR: Estado Padrão, área e ponto | ok |
| Ponto, preenchimento | #0F5C5C / #7CC9C0 | igual | COR: Estado Padrão, área e ponto | ok |
| Ponto, borda | #FFFFFF / #0E2828 | igual | COR: Estado Padrão, área e ponto | ok |
| Dica, fundo | #FFFFFF / #0E2828 | igual | COR: Estado Dica | ok |
| Dica, borda | #E2DED5 / #274746 | igual | COR: Estado Dica | ok |
| Dica, textos | #1E2A2A / #E6EFED | igual | COR: Estado Dica | ok |
| Dica, marcadores das séries | #0F5C5C e #E8A33D / #7CC9C0 e #E8A33D | igual | COR: Estado Dica | ok |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `grafico-linhas.spec.ts:369` a `:377` | A spec diz que a série sem valor "não aparece na dica daquele mês". O teste verifica só que ela "fica sem número": se a dica mostrasse o nome "2026" sem valor, ele continuaria passando. | Verificar que o nome da série sem valor não aparece na dica e alinhar o nome do teste ao texto da spec. |
| A-02 | Média | `grafico-linhas.spec.ts:405` | O teste de redimensionamento espera 50 ms fixos para o primeiro aviso do `ResizeObserver` passar. Em máquina lenta, o teste poderia falhar. Não falhou em três execuções. | Trocar a espera de tempo fixo por uma condição observável. |
| A-03 | Baixa | `grafico-linhas.spec.ts:208` | A suposição "com apenas uma série sem valores, o gráfico é exibido" só é testada com a série anterior vazia. | Falta teste com a série atual vazia e a anterior preenchida: gráfico exibido, sem ponto e sem área. |
| A-04 | Baixa | `grafico-linhas.spec.ts:423` | No teste `COR: CA-07`, o laço dos rótulos não confirma que há rótulos; sem nenhum, passaria sem verificar nada. | Confirmar a existência dos rótulos antes de comparar as cores. |
| A-05 | Baixa | `opcoes-grafico-linhas.ts:57` a `:64` | Pela leitura do código do ECharts, o ponto do último mês recebe o cursor de mão ao passar o mouse. A spec define que não há clique. Não medido no navegador. | Configurar o cursor padrão no ponto e verificar em teste. |
| A-06 | Baixa | `grafico-linhas.spec.ts` (ausência) | As margens da área de desenho (48, 10, 16 e 24px) e os espaçamentos da legenda (16, 6 e 10px), registrados em "Suposições", não têm verificação. | Falta teste de medida desses espaçamentos. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- As marcas do eixo Y diferem do mockup: o mockup desenha 0, 50, 100, 150 e 200 mil; o ECharts gera de 30 em 30 mil até 210 mil. A spec manda usar a escala automática e registra a diferença em "Suposições", então não é achado. Convém destacá-la ao usuário no encerramento.
- A spec não define o cursor sobre o gráfico (ver A-05).

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. O desenvolvedor corrigiu em seguida os seis achados (A-01 a A-06). Única mudança de código: `silent: true` nas duas séries, para o cursor não virar mão sobre ponto, linha e área (A-05), com teste e registro em "Suposições". Resultado: 31/31 testes em três execuções seguidas, linhas 100%, ramos 93,75%, lint sem erros. Sem nova auditoria, por se tratar de componente já aprovado e de correção na direção indicada pelo auditor.
