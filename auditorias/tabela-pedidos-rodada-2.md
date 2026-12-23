# Auditoria: tabela-pedidos — rodada 2

**Spec:** `specs/tabela-pedidos.md`
**Veredito:** aprovado

Nenhum achado crítico, alto ou médio. Os quatro achados da rodada 1 foram resolvidos. Fica um achado novo, de severidade baixa (A-05).

## Execução

- Testes: 92/92, ignorados: 0. Três execuções em Chromium, todas com o mesmo resultado.
- Cobertura: linhas 100%, ramos 96,77% (mínimo: 80%). O único ramo não coberto é apontado na linha 56 de `tabela-pedidos.ts` (declaração da classe).
- Lint e tipos: ok. ESLint e Prettier na pasta do componente; `tsc --noEmit` em `tsconfig.spec.json` e `ngc --noEmit` em `tsconfig.app.json`, sem erros.
- Build completo e suíte inteira não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

Todos os testes estão em `tabela-pedidos.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 168: texto exato das 7 linhas e tom das 7 etiquetas | coberto |
| CA-02 | l. 257: `href` dos 7 links | coberto |
| CA-03 | l. 317: valor do `model`, evento e `aria-selected` | coberto |
| CA-04 | l. 334: marca e desmarca, com o estado das 8 caixas | coberto |
| CA-05 | l. 351 e 364 | coberto |
| CA-06 | l. 413, 426, 445 (teclado, 4 colunas) e 481 (sem linhas) | coberto |
| CA-07 | l. 563, 571 e 579 | coberto |
| CA-08 | l. 265 e 278 | coberto |
| CA-09 | l. 499, 515 e 725 (teclado) | coberto |
| CA-10 | l. 528: as 4 situações | coberto |
| CA-11 | l. 605 (tamanhos válidos, limite e inválidos) e 621 | coberto |
| CA-12 | l. 649 e 667 | coberto |
| CA-13 | l. 674 | coberto |
| CA-14 | l. 546 | coberto |
| CA-15 | l. 801 e 826, nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todos os critérios têm teste que os verifica de fato. |
| 2. Estados | atende | Padrão, carregando, vazio, erro, desabilitado e foco exercitados, inclusive no paginador. |
| 3. Entradas e saídas | atende | Todas as entradas têm teste de efeito e todas as saídas têm valor conferido. |
| 4. Qualidade das asserções | atende | Valores exatos de texto, evento, `href`, medida e cor. |
| 5. Comportamento, não implementação | atende | Consultas por papel, nome e harness. |
| 6. Isolamento | atende | Roteador vazio de teste; tema e janela restaurados. |
| 7. Acessibilidade | atende | Nomes, `aria-sort`, `aria-busy`, ordem de Tab, teclado e foco visível em cabeçalho, caixa, link, ações, menu e paginador. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério, a seção ou `COR:`. |
| 9. Uso da biblioteca de componentes | atende | Usa todas as peças indicadas em "Base". |
| 10. Cores do mockup | atende | Nenhuma divergência. Todos os papéis que o mockup define para as peças da spec têm teste. A lacuna de A-05 é de um estado que o mockup não desenha. |
| 11. Execução | atende | Tudo passa, sem teste ignorado, estável em três execuções. |

## Conferência de cores

Todos os papéis da tabela da rodada 1 (`auditorias/tabela-pedidos-rodada-1.md`) conferem. Os que estavam sem teste agora têm:

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste (linha) | Situação |
|----------------|-------------------------------|-------------|---------------|----------|
| Caixa indeterminada, sinal | #FFFFFF / #1E2A2A | igual | 842 | ok |
| Paginador, os 4 botões com foco | #0F5C5C / #7CC9C0, 2px | igual | 1029 | ok |
| Seletor de itens, repouso e hover | borda #E2DED5 / #274746; texto e seta #1E2A2A / #E6EFED; rótulo #647070 / #9FB3B1 | igual | 1059 | ok |
| Seletor de itens, foco de campo | borda #0F5C5C / #7CC9C0; contorno #DCEDEA / #164A48, 2px | igual | 1077 | ok |
| Seletor de itens, desabilitado | cores do repouso com opacidade .45 | igual | 1096 | ok |
| Menu, item com foco de teclado | contorno #0F5C5C / #7CC9C0; fundo #FAF9F5 / #133131 | igual | 1006 | ok |
| Menu, itens em repouso | transparente | igual | 924 | ok |
| Seletor de itens, opção selecionada no painel aberto | fundo #0F5C5C; texto #FFFFFF | não medida neste componente | `tema-global.spec.ts`, l. 256 | ok pelo tema |
| Seletor de itens, painel aberto e demais opções | superfície, borda, texto e hover do projeto | não medida | nenhum | tema correto na leitura do código (A-05) |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-05 | Baixa | `tabela-pedidos.spec.ts`, l. 546 e 1059 | O painel aberto de "Itens por página" não tem teste de cor para fundo, borda, texto e hover das opções não selecionadas. `tema-global.spec.ts` (l. 256) só confere a opção selecionada. A lacuna já existia na rodada 1 e não foi apontada. O mockup usa um `select` nativo e não desenha o painel; as cores em `_campos.scss` e `_pecas.scss` estão corretas. | Opcional: acrescentar a conferência, de preferência no teste do tema global, que vale para todos os selects. |

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 | Sim | Foco dos 4 botões do paginador (l. 1029) e seletor em repouso, hover, foco de campo e desabilitado (l. 1059, 1077 e 1096), nos dois temas. |
| A-02 | Sim | Item do menu com foco de teclado: contorno, fundo e texto (l. 1006). Fundo dos itens em repouso conferido na l. 924. |
| A-03 | Sim | Cor e visibilidade do traço indeterminado conferidas (l. 842). |
| A-04 | Sim | Algarismos tabulares (l. 242) e ausência de borda na última linha (l. 801). |

## Observações sobre a spec

- A diferença entre o foco do seletor "Itens por página" e o `--cor-foco` agora está registrada em "Suposições" e coincide com as decisões do projeto.
- `aria-selected` nas linhas segue o estilo global do projeto, mas em ARIA esse atributo só tem efeito em linhas de `grid` ou `treegrid`, não de `table`. A caixa de cada linha já comunica a seleção. Cabe ao usuário decidir se mantém.
- O nome completo do cliente truncado só aparece ao passar o mouse, pois a célula não recebe foco. Segue a decisão global de conteúdo longo; vale confirmar no encerramento.
