# Auditoria: tabela-ultimos-pedidos — rodada 1

**Spec:** `specs/tabela-ultimos-pedidos.md`
**Veredito:** aprovado

## Execução

- Testes: 29/29, ignorados: 0. Quatro execuções em Chromium (a primeira com cobertura), todas com o mesmo resultado.
- Cobertura: linhas 100%, ramos 88,88% (mínimo: 80%). O único ramo não coberto é apontado na linha 31 de `tabela-ultimos-pedidos.ts` (declaração da classe), sem lógica do componente.
- Lint e tipos: ok. ESLint e Prettier na pasta do componente; `tsc --noEmit` em `tsconfig.spec.json` e `ngc --noEmit` em `tsconfig.app.json`, sem erros.
- Build completo e suíte inteira não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

Todos os testes estão em `tabela-ultimos-pedidos.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | "CA-01: 5 pedidos geram 5 linhas..." (l. 98): texto exato das 25 células, lido por `MatTableHarness` | coberto |
| CA-02 | "CA-02: o número é um link para /pedidos/<numero>" (l. 110) e "CA-02: clicar no número navega para o pedido" (l. 119) | coberto |
| CA-03 | "CA-03: a situação em-separacao aparece como etiqueta..." (l. 127, por `MatChipHarness`) e "COR: CA-03..." (l. 312) | coberto |
| CA-04 | "CA-04: lista vazia mostra..." (l. 135): mensagem, sem `table`/`th` e sem botão | coberto |
| CA-05 | "COR: CA-05 cabeçalho, célula, link e borda de linha" (l. 292), nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 5 critérios têm teste que os verifica de fato. |
| 2. Estados | atende | Padrão e Vazio exercitados, com a transição nos dois sentidos (l. 143). |
| 3. Entradas e saídas | atende | `pedidos` testada com 5, 1, 3 e 0 itens, troca em execução, ordem preservada (l. 174) e as 4 situações possíveis. Não há saídas. |
| 4. Qualidade das asserções | atende | Textos, `href`, rota e medidas exatos. Truncamento verificado pela largura de 220px e pelo conteúdo excedente. |
| 5. Comportamento, não implementação | atende | Consultas por papel, nome acessível e harness. Seletores internos do Material só no `.spec.ts`. |
| 6. Isolamento | atende | Roteador com rota falsa; tema e janela restaurados ao fim dos testes que os alteram. |
| 7. Acessibilidade | atende | Nome "Últimos pedidos", ordem de Tab pelos 5 links, contorno de 2px sólido e navegação por Enter (l. 189, 195). |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-table` e `matTooltip`, conforme "Base"; reutiliza `app-etiqueta` e `app-mensagem-estado`. Usa `MatTableHarness`, `MatChipHarness` e `MatTooltipHarness`. |
| 10. Cores do mockup | atende | Ver a tabela abaixo. |
| 11. Execução | atende | Tudo passa, sem teste ignorado, estável nas quatro execuções. |

## Conferência de cores

Conferência por script: os 38 tokens `--cor-*` da paleta têm o mesmo valor em `specs/decisoes-projeto.md`, `src/styles/tokens.scss` e `src/testing/paleta.ts`, nos dois temas. Nenhuma cor fixa nos arquivos do componente.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-------------------------------|-------------|------------------------|----------|
| Cabeçalho, fundo | `--cor-superficie-suave` #FAF9F5 / #133131 | igual | l. 292 | ok |
| Cabeçalho, texto | `--cor-texto-suave` #647070 / #9FB3B1 | igual | l. 292 | ok |
| Cabeçalho, borda inferior | `--cor-borda` #E2DED5 / #274746 | igual | l. 292 | ok |
| Célula e nome do cliente, texto | `--cor-texto` #1E2A2A / #E6EFED | igual | l. 292 | ok |
| Linha, borda inferior | `--cor-borda` #E2DED5 / #274746 | igual | l. 292 | ok |
| Tabela, fundo | `--cor-superficie` #FFFFFF / #0E2828 | igual | l. 292 | ok |
| Link, texto (repouso, hover da linha, foco) | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | l. 292, 325, 335 | ok |
| Linha, fundo (hover) | `--cor-superficie-suave` #FAF9F5 / #133131 | igual | l. 325 | ok |
| Link, contorno de foco | `--cor-foco` #0F5C5C / #7CC9C0 | igual | l. 335 | ok |
| Etiqueta "Em separação", texto e fundo | alerta: #976002 sobre #FBF0D9 / #CA9842 sobre #333920 | igual | l. 312 | ok |
| Etiqueta "Em transporte", texto e fundo | info: #2E6CAB sobre #E3EEF9 / #78A1CC sobre #153846 | igual | l. 312 | ok |
| Etiqueta "Entregue", texto e fundo | sucesso: #28794C sobre #E3F3EA / #6FAF8B sobre #153E32 | igual | l. 312 | ok |
| Etiqueta "Cancelado", texto e fundo | erro: #B83F28 sobre #FBE6E1 / #D78171 sobre #362E29 | igual | l. 312 | ok |
| Dica do cliente, fundo | `--cor-inversa-fundo` #1E2A2A / #274746 | igual | l. 346 | ok |
| Dica do cliente, texto | `--cor-texto-sobre-primaria` #FFFFFF | igual | l. 346 | ok |
| Estado vazio, ícone e texto | `--cor-texto-suave` #647070 / #9FB3B1 | igual | l. 357 | ok |

## Achados

Nenhum achado crítico, alto ou médio.

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `tabela-ultimos-pedidos.spec.ts`, l. 246-264 | Os casos de 760px e 375px fixam a largura do componente em 343px. Os dois exercitam a mesma situação, e o caso de 760px não representa a largura real nesse breakpoint. | Deixar a largura vir da janela em cada caso, ou manter um só caso com nome que diga "contêiner estreito". |
| A-02 | Baixa | `tabela-ultimos-pedidos.spec.ts`, l. 157 e 300 | Dois detalhes do estilo global de tabela e do mockup não têm teste aqui: algarismos tabulares na coluna Total e ausência de borda na última linha. Pela leitura do código, os dois estão corretos. | Opcional: acrescentar as verificações aqui ou no teste do tema global. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- CA-05 não lista hover da linha, foco do link, dica nem estado vazio, embora a spec e as decisões do projeto definam essas cores. Os testes já as cobrem.
- O nome completo do cliente truncado só aparece visualmente ao passar o mouse, pois a célula não recebe foco. Está registrado em "Suposições" e segue a decisão global de conteúdo longo; cabe ao usuário confirmar no encerramento, já que a meta é WCAG 2.2 AA.
