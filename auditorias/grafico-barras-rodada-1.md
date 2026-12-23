# Auditoria: Gráfico de barras — rodada 1

**Spec:** `specs/grafico-barras.md`
**Veredito:** aprovado

## Execução

- Testes: 30/30, ignorados: 0. Três execuções seguidas com o mesmo resultado, em Chromium real.
- Cobertura: linhas 100% (29/29), ramos 92,3% (12/13) (mínimo: 80%)
- Lint e tipos: ok. ESLint no projeto inteiro, Prettier na pasta do componente, checagem de tipos com `tsconfig.app.json` e `tsconfig.spec.json`.
- Build completo e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: renderiza em SVG 5 barras, com papel img e nome igual à descrição"; "CA-01: o nome acessível e a legenda da tabela acompanham a entrada descricao" | coberto |
| CA-02 | "CA-02: a tabela alternativa tem 5 linhas com categoria e valor, só para leitor de tela"; "CA-02: valor com centavos aparece na tabela sem eles" | coberto |
| CA-03 | "CA-03: só a quarta barra, a de maior valor, usa a cor de destaque"; "CA-03: o destaque acompanha a maior barra quando os dados mudam" | coberto |
| CA-04 | "CA-04: com empate no maior valor, só a primeira das empatadas usa a cor de destaque" | coberto |
| CA-05 | "CA-05: os rótulos de valor são "42 mil", "31 mil" etc., cada um acima da sua barra"; "CA-05: arredonda o mil e mostra o número inteiro abaixo de 1.000" | coberto |
| CA-06 | "CA-06: dados vazios mostram "Sem dados para o período", sem gráfico nem tabela"; "CA-06: passar a ter dados volta a desenhar o gráfico" | coberto |
| CA-07 | "CA-07: quando o tema muda, o gráfico é refeito com as cores do novo tema" | coberto |
| CA-08 | "COR: CA-08 barras, grade e rótulos", temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os oito critérios têm teste que verifica o comportamento. |
| 2. Estados | atende | Padrão, dica e vazio são exercitados. |
| 3. Entradas e saídas | atende | As duas entradas têm teste de efeito, inclusive após mudança. Há casos de empate, valor abaixo de 1.000, decimal e acima de 999 mil. |
| 4. Qualidade das asserções | atende | Leem o SVG desenhado: posição, altura proporcional, raio dos cantos, margens, cores e textos. |
| 5. Comportamento, não implementação | atende | A leitura da estrutura do SVG é necessária, pois o ECharts não tem harness. |
| 6. Isolamento | atende | `matchMedia` é simulado; `localStorage`, tema, simulações e ponteiro são restaurados entre os testes. |
| 7. Acessibilidade | atende | Papel, nome, `caption`, cabeçalhos, tabela oculta e movimento reduzido são verificados. |
| 8. Legibilidade | atende | Os nomes citam o critério, o estado ou a suposição. |
| 9. Uso da biblioteca de componentes | atende | ECharts, série `bar`, via `ngx-echarts`, renderizador SVG, com `provideEchartsCore` no componente. O estado vazio usa `app-mensagem-estado`. |
| 10. Cores do mockup | atende | Tokens usados iguais à paleta aprovada nos dois temas; nenhuma cor fixa no componente. |
| 11. Execução | atende | Sem falha, sem teste ignorado, sem variação em três execuções. |

## Conferência de cores

Valores no formato claro / escuro.

| Papel e estado | Cor esperada | Cor exibida | Teste de cor que cobre | Situação |
|----------------|--------------|-------------|------------------------|----------|
| Barra comum | #0F5C5C | igual | COR: CA-08; CA-07 | ok |
| Barra em destaque | #E8A33D | igual | COR: CA-08; CA-07 | ok |
| Linhas de grade | #E2DED5 / #274746 | igual | COR: CA-08; CA-07 | ok |
| Rótulo de valor | #1E2A2A / #E6EFED | igual | COR: CA-08; CA-07 | ok |
| Rótulo de categoria | #647070 / #9FB3B1 | igual | COR: CA-08; CA-07 | ok |
| Dica, fundo | #FFFFFF / #0E2828 | igual | COR: Estado Dica | ok |
| Dica, borda | #E2DED5 / #274746 | igual | COR: Estado Dica | ok |
| Dica, textos | #1E2A2A / #E6EFED | igual | COR: Estado Dica | ok |
| Dica, marcador | cor da barra: #0F5C5C ou #E8A33D | igual | COR: Estado Dica | ok |
| Barra sob o ponteiro | sem mudança de cor | sem mudança (tema claro) | "Estado Dica: ... sem realçar a barra" | ok |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `grafico-barras.spec.ts:404` a `:433` | A suposição diz que passar o mouse no rótulo de valor não abre a dica. O teste da dica só cobre o espaço vazio da categoria, e o teste que passa o mouse no rótulo só verifica o cursor. | Falta verificar que a dica não aparece com o ponteiro sobre o rótulo de valor. |
| A-02 | Baixa | `grafico-barras.spec.ts:205` | A mudança de `dados` só é testada com a mesma quantidade de barras. | Falta teste em que a quantidade de categorias diminui, com barras, rótulos e tabela acompanhando. |
| A-03 | Baixa | `grafico-barras.spec.ts:395` | A troca de espaço não separável é feita duas vezes: `normalizarTexto` já a faz. | Remover a repetição. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- Valor entre 999,5 e 999,99: pela leitura do código, o rótulo seria "1.000", e não "1 mil". Isso segue a letra da spec, mas destoa do rótulo de 1.000 ("1 mil"). Não medido no navegador.
- A spec não define o destaque quando todos os valores são zero. Pela regra de empate, a primeira barra fica em destaque.
- A dica mostra também o marcador colorido padrão do ECharts, que a spec não cita. A cor dele vem da paleta e está testada. Convém registrá-lo em "Suposições".
- As linhas de grade não coincidem com as do mockup por causa da escala automática. A diferença já está em "Suposições"; convém destacá-la ao usuário no encerramento.
