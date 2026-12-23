# Auditoria: barra-filtros-pedidos — rodada 1

**Spec:** `specs/barra-filtros-pedidos.md`
**Veredito:** aprovado (nenhum achado crítico ou alto; 2 médios e 3 baixos)

## Execução

- Testes: 44/44, ignorados: 0. Três execuções seguidas com o mesmo resultado.
- Cobertura: linhas 100%, ramos 100% (mínimo: 80%). Instruções 98,21%, funções 95%.
- Lint e tipos: ok. ESLint e Prettier rodados na pasta do componente; `tsc --noEmit` com `tsconfig.spec.json`, sem erros. O build de produção não foi rodado nesta auditoria.

## Matriz de critérios de aceite

Linhas de `barra-filtros-pedidos.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | `CA-01: com os filtros padrão...` (l. 99) | coberto |
| CA-02 | `CA-02: a busca só é emitida 300 ms depois da última tecla...` (l. 107): nada aos 299 ms, uma emissão aos 300 ms | coberto |
| CA-03 | `CA-03: escolher "Entregue" emite imediatamente` (l. 150), sem avançar o relógio | coberto |
| CA-04 | `CA-04: escolher "Últimos 7 dias"...` (l. 157) | coberto |
| CA-05 | `CA-05: "Limpar filtros" emite os valores padrão...` (l. 206) | coberto |
| CA-06 | Dois testes `CA-06` (l. 255 e 266): caixa e rótulo | coberto |
| CA-07 | `CA-07: nova entrada filtros atualiza os campos sem emitir` (l. 300) | coberto |
| CA-08 | `COR: CA-08 borda dos campos, texto "Colunas" e botão "Limpar filtros"` (l. 490), nos dois temas | coberto |
| CA-09 | Três testes `CA-09` (l. 226, 236 e 245): situação, período e limpar | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 9 critérios têm teste que os verifica. |
| 2. Estados | atende | Padrão e menu aberto exercitados. "Sempre habilitado" é testado. |
| 3. Entradas e saídas | atende | Efeito das duas entradas, emissões com valor completo, espaços nas pontas, texto não alterado, opção repetida e coluna desconhecida. Caso menor em A-04. |
| 4. Qualidade das asserções | atende parcialmente | Asserções concretas em geral. A ligação entre nome acessível e seleção não é verificada (A-02). |
| 5. Comportamento, não implementação | atende | Não usa membros privados. Seletores internos do Material só no `.spec.ts`. |
| 6. Isolamento | atende | Usa `provedoresDeTeste()`, novo fixture por teste, e restaura relógio, tema, hover e janela. |
| 7. Acessibilidade | atende parcialmente | Papéis, nomes, ordem de foco, Tab, Shift+Tab, espaço, Esc e retorno do foco verificados. Ver A-02. |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | Usa a base indicada na spec e os harnesses de input, select, menu, checkbox e botão. Sem `::ng-deep` nem classes internas no componente. |
| 10. Cores do mockup | atende parcialmente | Testes `COR:` passam nos dois temas; o valor esperado vem de `src/testing/paleta.ts`. Nenhuma cor fixa no componente. Falta teste em estados do painel de seleção (A-01). |
| 11. Execução | atende | Sem falhas, ignorados ou instabilidade observada. |

## Conferência de cores

Valores no formato claro / escuro. Todos os papéis abaixo foram comparados com a paleta pelos testes `COR:` e conferem, salvo os marcados "não medida".

| Papel e estado | Cor esperada | Teste (linha) | Situação |
|----------------|--------------|---------------|----------|
| Borda dos 3 campos, repouso e hover | `--cor-borda` #E2DED5 / #274746 | 490, 530 | ok |
| Borda dos 3 campos, foco | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | 544 | ok |
| Contorno dos 3 campos, foco | `--cor-primaria-clara` #DCEDEA / #164A48 | 544 | ok |
| Fundo dos campos | `--cor-superficie`; transparente na busca (testado), seleções conferidas só pelo código | 500 | ok, conforme a suposição da fase 3; depende de a tela pôr a barra sobre a superfície |
| Borda inferior da faixa | `--cor-borda` | 500 | ok |
| Texto da busca e das seleções, seta das seleções | `--cor-texto` #1E2A2A / #E6EFED | 500 | ok |
| Placeholder da busca e texto "Colunas" | `--cor-texto-suave` #647070 / #9FB3B1 | 500, 490 | ok |
| "Limpar filtros", texto (repouso e hover); fundo transparente | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | 490, 517 | ok |
| Botão de colunas: ícone `--cor-texto`; fundo em hover `--cor-fundo`; borda em hover `--cor-borda` | conforme tokens | 500, 517 | ok |
| Contorno de foco dos dois botões | `--cor-foco` #0F5C5C / #7CC9C0 | 544 | ok |
| Camada de estado do Material (botões; caixa em hover) | opacidade 0 | 517, 530, 544 | ok |
| Painel da seleção, fundo | `--cor-superficie` | 563 | ok |
| Painel da seleção, borda | `--cor-borda` | nenhum; correta pelo código (`_pecas.scss:209`) | não medida, ver A-01 |
| Opção selecionada: fundo `--cor-primaria`, texto branco; não selecionada: texto `--cor-texto` | conforme tokens | 563 | ok |
| Opção em hover ou ativa por teclado, fundo | `--cor-superficie-suave` #FAF9F5 / #133131 | nenhum; correta pelo código | não medida, ver A-01 |
| Sinal da opção selecionada | `--cor-texto-sobre-primaria` | nenhum; correta pelo código | não medida, ver A-01 |
| Menu de colunas, fundo e borda | `--cor-superficie` e `--cor-borda` | 579 | ok |
| Caixa marcada: fundo `--cor-primaria` no claro e `--cor-primaria-texto` no escuro; sinal #FFFFFF no claro e #1E2A2A no escuro | conforme decisões | 579 | ok |
| Caixa desmarcada (contorno `--cor-borda`), rótulo (`--cor-texto`), contorno de foco (`--cor-foco`) | conforme tokens | 579 | ok |

Nenhuma cor divergente encontrada.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `barra-filtros-pedidos.spec.ts:563` | `COR: painel da seleção` não cobre a borda do painel, o fundo da opção em hover ou ativa por teclado, nem o sinal da opção selecionada. As decisões definem borda `--cor-borda` e hover `--cor-superficie-suave`. Não há teste do hover de `mat-option` em outro lugar. Não é alta porque o mockup usa `<select>` nativo e não desenha esse painel, e a configuração do tema está correta. | Ampliar o teste de cor do painel, nos dois temas, para borda, opção não selecionada em hover e ativa por teclado, opção selecionada nesses estados e sinal de seleção. |
| A-02 | Média | `barra-filtros-pedidos.spec.ts:48` e `:336` | O auxiliar `selecao('Situação' ou 'Período')` escolhe pela posição, não pelo nome acessível. Se os `aria-label` das duas seleções fossem trocados, todos os testes continuariam passando e o leitor de tela anunciaria o filtro errado. | Verificar que o combobox chamado "Situação" é o que contém as situações, e o chamado "Período" o que contém os períodos. |
| A-03 | Baixa | `barra-filtros-pedidos.spec.ts:544` e `:579` | Os testes de foco conferem cor e estilo do contorno, mas não a espessura de 2px definida nas decisões. | Incluir a espessura nas asserções de foco. |
| A-04 | Baixa | `barra-filtros-pedidos.ts`, método `refletir` | A última busca recebida é guardada sem retirar espaços das pontas, mas é comparada com o texto já aparado. Se `filtros.busca` chegar como " bela ", digitar só um espaço a mais emite "bela" sem o texto ter mudado. Não há teste com entrada contendo espaços. | Alinhar a comparação à regra "só se mudou" e cobrir com teste. |
| A-05 | Baixa | `barra-filtros-pedidos.spec.ts:383` | O teste de Tab além das pontas confirma que o menu fecha, mas não para onde vai o foco. | Verificar que o foco não se perde ao fechar o menu com Tab ou Shift+Tab. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- Na tabela de saídas, a linha de `filtrosAlterados` junta o valor e a condição em menos células do que o cabeçalho prevê. O sentido é claro.
- CA-08 cita só três papéis de cor. As cores do painel das seleções, do menu de colunas e dos estados de hover e foco vêm apenas das decisões do projeto.
- A spec pede caixas de seleção dentro de `mat-menu`, cujo painel tem `role="menu"`. Esse papel prevê itens de menu como filhos, e uma ferramenta automática de acessibilidade pode apontar isso. É decisão já aprovada, por isso não entrou como achado.
- A suposição sobre comparar com a última busca recebida não diz se `filtros.busca` pode chegar com espaços nas pontas (ver A-04).

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. O desenvolvedor corrigiu em seguida os cinco achados (A-01 a A-05): testes de cor do painel da seleção em repouso, hover e opção ativa por teclado; seleções localizadas pelo nome acessível; espessura do contorno de foco; busca recebida aparada antes de ser guardada (única mudança de código, registrada em "Suposições"); destino do foco ao fechar o menu. Resultado: 50/50 testes, linhas e ramos 100%, lint da pasta sem erros. Sem nova auditoria, por se tratar de componente já aprovado e de correção na direção indicada pelo auditor.
