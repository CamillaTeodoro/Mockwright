# Auditoria: tabela-pedidos — rodada 1

**Spec:** `specs/tabela-pedidos.md`
**Veredito:** reprovado

Há um achado alto (A-01), de cobertura de testes. Não foi encontrada cor errada nem comportamento divergente da spec no código. Os 15 critérios de aceite estão cobertos.

## Execução

- Testes: 82/82, ignorados: 0. Quatro execuções em Chromium, todas com o mesmo resultado.
- Cobertura: linhas 100%, ramos 96,77% (mínimo: 80%). O único ramo não coberto é apontado na linha 56 de `tabela-pedidos.ts` (declaração da classe).
- Lint e tipos: ok. ESLint e Prettier na pasta do componente; `tsc --noEmit` em `tsconfig.spec.json` e `ngc --noEmit` em `tsconfig.app.json`, sem erros.
- Build completo e suíte inteira não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

Todos os testes estão em `tabela-pedidos.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 168: texto exato das 7 linhas e tom das 7 etiquetas | coberto |
| CA-02 | l. 256: `href` dos 7 links | coberto |
| CA-03 | l. 316: valor do `model`, evento e `aria-selected` | coberto |
| CA-04 | l. 333: marca e desmarca, com estado das 8 caixas | coberto |
| CA-05 | l. 350 e 363 | coberto |
| CA-06 | l. 412, 425, 444 (teclado, 4 colunas) e 480 (sem linhas) | coberto |
| CA-07 | l. 562, 570 e 578 | coberto |
| CA-08 | l. 264 e 277 | coberto |
| CA-09 | l. 498, 514 e 724 (teclado) | coberto |
| CA-10 | l. 527: as 4 situações | coberto |
| CA-11 | l. 604 (tamanhos válidos, limite e inválidos) e 620 | coberto |
| CA-12 | l. 648 e 666 | coberto |
| CA-13 | l. 673 | coberto |
| CA-14 | l. 545 | coberto |
| CA-15 | l. 800 e 821, nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todos os critérios têm teste que os verifica de fato. |
| 2. Estados | atende parcialmente | Padrão, carregando, vazio e erro exercitados. O foco visível do paginador, pedido na spec, não é (A-01). |
| 3. Entradas e saídas | atende | Todas as entradas têm teste de efeito e todas as saídas têm valor conferido. Inclui `tamanho` 0, -1 e NaN, e seleção fora da página. |
| 4. Qualidade das asserções | atende | Valores exatos de texto, evento, `href` e medida. |
| 5. Comportamento, não implementação | atende | Consultas por papel, nome e harness. Seletores internos do Material só no `.spec.ts`. |
| 6. Isolamento | atende | Roteador vazio de teste; tema e janela restaurados. |
| 7. Acessibilidade | atende parcialmente | Nomes, `aria-sort`, `aria-busy`, ordem de Tab e teclado verificados. Falta o foco visível do paginador (A-01) e do menu (A-02). |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção. |
| 9. Uso da biblioteca de componentes | atende | Usa todas as peças indicadas em "Base". Testes com harnesses de tabela, ordenação, caixa, menu, paginador, select e tooltip. |
| 10. Cores do mockup | atende parcialmente | Sem divergência no código, mas há papéis e estados sem teste de cor (A-01, A-02, A-03). |
| 11. Execução | atende | Tudo passa, sem teste ignorado, estável em quatro execuções. |

## Conferência de cores

Os 38 tokens `--cor-*` da paleta têm o mesmo valor em `specs/decisoes-projeto.md`, `src/styles/tokens.scss` e `src/testing/paleta.ts`, nos dois temas. Nenhuma cor fixa no código do componente. "Não medida": nenhum teste lê a cor no navegador; a situação vem só da leitura do código do tema.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste (linha) | Situação |
|----------------|-------------------------------|-------------|---------------|----------|
| Cabeçalho, fundo | #FAF9F5 / #133131 | igual | 800 | ok |
| Cabeçalho, texto | #647070 / #9FB3B1 | igual | 800 | ok |
| Célula, texto | #1E2A2A / #E6EFED | igual | 800 | ok |
| Cabeçalho e linha, borda inferior | #E2DED5 / #274746 | igual | 800 | ok |
| Tabela e linha, fundo | #FFFFFF / #0E2828 | igual | 800 | ok |
| Link | #0F5C5C / #7CC9C0 | igual | 800 | ok |
| Linha em hover | #FAF9F5 / #133131 | igual | 821 | ok |
| Linha selecionada, com e sem hover | #DCEDEA / #164A48 | igual | 821 | ok |
| Seta de ordenação | #0F5C5C / #7CC9C0 | igual | 860, 896 | ok |
| Caixa marcada e indeterminada, fundo | #0F5C5C / #7CC9C0 | igual | 837 | ok |
| Caixa marcada, sinal | #FFFFFF / #1E2A2A | igual | 837 | ok |
| Caixa indeterminada, sinal | #FFFFFF / #1E2A2A | não medida | nenhum | sem teste (A-03) |
| Caixa desmarcada e desabilitada, borda | #E2DED5 / #274746, opacidade .45 na desabilitada | igual | 837 | ok |
| Botão de ações, repouso e hover | ícone #1E2A2A / #E6EFED; hover: fundo #F5F3EE / #081C1C e borda #E2DED5 / #274746 | igual | 860 | ok |
| Foco: caixa, cabeçalho, link e botão de ações | #0F5C5C / #7CC9C0 | igual | 875 | ok |
| Paginador, borda superior, fundo e intervalo | #E2DED5 / #274746; #FFFFFF / #0E2828; #647070 / #9FB3B1 | igual | 800 | ok |
| Paginador, botão em repouso, hover e desabilitado | ícone, fundo e borda como o botão de ícone; opacidade .45 | igual | 965 | ok |
| Paginador, seletor de itens: borda, texto, seta, foco e desabilitado | borda #E2DED5 / #274746; texto #1E2A2A / #E6EFED; foco de campo; opacidade .45 | não medida | nenhum | sem teste (A-01) |
| Paginador, botões: foco | #0F5C5C / #7CC9C0 | não medida | nenhum | sem teste (A-01) |
| Menu, painel, texto, hover e item desabilitado | superfície, borda, texto, hover #FAF9F5 / #133131, opacidade .45 | igual | 914 | ok |
| Menu, item com foco de teclado | contorno #0F5C5C / #7CC9C0 e fundo #FAF9F5 / #133131 | não medida | nenhum | sem teste (A-02) |
| Etiquetas de situação | tons alerta, info, sucesso e erro | tom correto por linha | 168; cores em `etiqueta.spec.ts` | ok |
| Dica do cliente | fundo #1E2A2A / #274746, texto #FFFFFF | igual | 937 | ok |
| Skeleton | #E2DED5 / #274746 | igual | 947 | ok |
| Mensagem de erro e de vazio, texto | #1E2A2A / #E6EFED e #647070 / #9FB3B1 | igual | 979 | ok |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Alta | `tabela-pedidos.spec.ts`, l. 800, 875 e 965 | O paginador tem papéis e estados sem teste de cor. (a) Foco: a spec pede foco visível e cita o paginador, mas o teste da l. 875 para no botão de ações. O teste de Tab (l. 692) confirma que o foco chega ao paginador, não que ele aparece. (b) Seletor "Itens por página": o mockup o desenha com borda `--cor-borda`, e nenhum teste do componente confere borda, texto, seta, foco ou opacidade desabilitada. Pelo código, as cores parecem corretas. | Faltam testes `COR:`, nos dois temas, para o foco de teclado dos botões e do seletor do paginador, e para o seletor em repouso e desabilitado. Usar no seletor o foco de campo das decisões, não `--cor-foco`. |
| A-02 | Média | `tabela-pedidos.spec.ts`, l. 724 e 914 | O menu aberto por teclado foca um item, mas nenhum teste confere o contorno e o fundo desse estado. O fundo dos itens em repouso também não é conferido. | Falta teste `COR:` do item com foco de teclado, nos dois temas, e a conferência do fundo do item antes do hover. |
| A-03 | Baixa | `tabela-pedidos.spec.ts`, l. 837 | O teste cita a caixa indeterminada, mas só confere o fundo. A cor do traço não é verificada. | Incluir a cor do sinal indeterminado. |
| A-04 | Baixa | `tabela-pedidos.spec.ts`, l. 242 e 800 | Dois detalhes do mockup não têm teste: algarismos tabulares na coluna Total e ausência de borda na última linha. Pela leitura do código, os dois estão corretos. | Opcional: acrescentar as verificações aqui ou no teste do tema global. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- A spec pede foco com `--cor-foco` também no paginador. O seletor "Itens por página" é um `mat-select` em `mat-form-field`, e as decisões do projeto lhe dão o foco de campo. As decisões foram tratadas como a regra válida; convém registrar isso em "Suposições".
- CA-15 não lista paginador, menu, caixas, foco nem dica, embora a spec e as decisões definam essas cores.
- `aria-selected` nas linhas segue o estilo global do projeto, mas em ARIA esse atributo só tem efeito em linhas de `grid` ou `treegrid`, não de `table`. A caixa de cada linha já comunica a seleção. Cabe ao usuário decidir se mantém.
- O nome completo do cliente truncado só aparece ao passar o mouse, pois a célula não recebe foco. Segue a decisão global de conteúdo longo; vale confirmar no encerramento.
