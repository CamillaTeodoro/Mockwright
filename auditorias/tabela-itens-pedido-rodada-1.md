# Auditoria: tabela-itens-pedido — rodada 1

**Spec:** `specs/tabela-itens-pedido.md`
**Veredito:** aprovado

Nenhum achado crítico ou alto. Os 8 critérios de aceite estão cobertos e não foi encontrada cor errada nem comportamento divergente da spec. Há três achados médios, todos de cobertura de testes, e um baixo.

## Execução

- Testes: 51/51, ignorados: 0. Três execuções em Chromium com o mesmo resultado.
- Cobertura: linhas 100%, ramos 96,77% (mínimo: 80%). O único ramo não coberto é apontado na linha 54 de `tabela-itens-pedido.ts` (declaração da classe).
- Lint e tipos: ok. ESLint e Prettier na pasta do componente; `tsc --noEmit` em `tsconfig.spec.json` e `ngc --noEmit` em `tsconfig.app.json`, sem erros.
- Build completo e suíte inteira não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

Todos os testes estão em `tabela-itens-pedido.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 113: os dois subtotais e o total | coberto |
| CA-02 | l. 120 | coberto |
| CA-03 | l. 142 (Enter, sem emitir ao digitar), 152 (Tab, uma única emissão) e 162 (setas) | coberto |
| CA-04 | l. 194 (0, 1.5, 1,5, "24,", 2.0, -3 e vazio), 222, 235 e 247 | coberto |
| CA-05 | l. 258; por teclado, l. 453 | coberto |
| CA-06 | l. 272 | coberto |
| CA-07 | l. 284 (bloqueia e desbloqueia) e 560 (cores) | coberto |
| CA-08 | l. 498, 507, 521 e 531, nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todo critério tem teste que o verifica de fato. |
| 2. Estados | atende | Padrão, erro, vazio e desabilitado exercitados. |
| 3. Entradas e saídas | atende parcialmente | As três entradas têm teste de efeito e as duas saídas têm valor conferido. Falta o separador colado (A-01). |
| 4. Qualidade das asserções | atende | Valores exatos de texto, evento, medida e cor. O erro é conferido com o campo ainda em foco. |
| 5. Comportamento, não implementação | atende | Consultas por papel, nome acessível e harness. |
| 6. Isolamento | atende | Componente sem serviços; tema e janela restaurados. |
| 7. Acessibilidade | atende | Nomes da tabela, dos campos e dos botões, `aria-invalid`, `aria-describedby`, `aria-live`, ordem de Tab e preservação do foco verificados. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-table` com rodapé, `mat-form-field` com `matInput` e `mat-icon-button`. Sem `::ng-deep` nem classes internas. |
| 10. Cores do mockup | atende parcialmente | Sem divergência. Faltam testes para a dica (A-02), a linha de total em hover (A-03) e o botão em repouso (A-04). |
| 11. Execução | atende | Tudo passa, sem teste ignorado, estável em três execuções. |

## Conferência de cores

Valores claro / escuro. Nenhuma cor fixa no `.ts`, `.html` ou `.scss`.

| Papel e estado | Cor esperada | Cor exibida | Teste (linha) | Situação |
|----------------|--------------|-------------|---------------|----------|
| Cabeçalho, fundo | #FAF9F5 / #133131 | igual | 498 | ok |
| Cabeçalho, texto | #647070 / #9FB3B1 | igual | 498 | ok |
| Células, rótulo e valor do total, texto | #1E2A2A / #E6EFED | igual | 507 | ok |
| Tabela, fundo | #FFFFFF / #0E2828 | igual | 507 | ok |
| Linha, borda inferior | #E2DED5 / #274746 | igual | 507 | ok |
| Linha de item em hover | #FAF9F5 / #133131 | igual | 541 | ok |
| Linha de total em hover | sem destaque (Suposições) | não medida | nenhum | sem teste (A-03) |
| Campo, texto | #1E2A2A / #E6EFED | igual | 507 | ok |
| Campo, borda em repouso | #E2DED5 / #274746 | igual | 521 | ok |
| Campo em foco, borda | #0F5C5C / #7CC9C0 | igual | 521 | ok |
| Campo em foco, contorno | #DCEDEA / #164A48 | igual | 521 | ok |
| Campo em erro, borda | #C4432B | igual | 531 | ok |
| Mensagem de erro, texto | #B83F28 / #D78171 | igual | 531 | ok |
| Campo desabilitado, borda e texto | cores normais, opacidade .45 | igual | 560, 284 | ok |
| Botão remover, ícone em repouso e desabilitado | #1E2A2A / #E6EFED, opacidade .45 no desabilitado | igual | 507, 560, 284 | ok |
| Botão remover em repouso, fundo e borda | transparentes | não medida | nenhum | sem teste (A-04) |
| Botão remover em hover, fundo e borda | #F5F3EE / #081C1C e #E2DED5 / #274746 | igual | 541 | ok |
| Botão remover em foco, contorno | #0F5C5C / #7CC9C0 | igual | 541 | ok |
| Dica do produto, fundo e texto | #1E2A2A / #274746 e #FFFFFF | não medida | nenhum aqui; coberta em `celula-produto.spec.ts` | sem teste (A-02) |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `tabela-itens-pedido.spec.ts`, l. 194 | A spec (Suposições) diz que vírgula ou ponto "digitados (ou colados)" tornam o valor inválido. Todos os testes digitam; nenhum cola. O risco é real: em uma página isolada, colar "1,5" no campo numérico do Chromium resultou em 15 e "2,0" em 20. Pela leitura, o código trata o caso. | Falta teste de colar um valor com vírgula: erro visível, nada emitido e valor restaurado ao sair. |
| A-02 | Média | `tabela-itens-pedido.spec.ts`, l. 434 | A dica do nome do produto tem o texto verificado, mas não as cores. | Falta teste `COR:` do fundo e do texto da dica, nos dois temas. |
| A-03 | Média | `tabela-itens-pedido.spec.ts`, l. 398 e 541 | A spec registra que a linha de total não tem destaque no hover. A ausência de borda é testada; a de destaque, não. | Falta verificar que o fundo da linha de total não muda com o ponteiro sobre ela. |
| A-04 | Baixa | `tabela-itens-pedido.spec.ts`, l. 541 | O fundo e a borda do botão de remover só são conferidos em hover. | Conferir fundo e borda transparentes antes do hover. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- **Hover da linha de total:** no mockup, essa linha está dentro do `tbody` e recebe o destaque de `tbody tr:hover`. A spec registra o contrário em "Suposições". A spec prevalece, mas convém mencionar a divergência ao usuário no encerramento.
- **Enter no campo de quantidade:** a spec usa Enter para confirmar a quantidade. Se a tela colocar a tabela dentro de um `<form>`, o navegador pode enviar o pedido com a mesma tecla. Conferir em `tela-novo-pedido`.
- **CA-08** não lista foco do campo, hover, foco do botão nem dica, embora as decisões do projeto definam essas cores.
- **Nome truncado:** o texto completo só aparece com o ponteiro, pois o nome não recebe foco. Segue a decisão global de conteúdo longo.

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. O desenvolvedor corrigiu em seguida os quatro achados (A-01 a A-04), só em `tabela-itens-pedido.spec.ts`: 58/58 testes em 5 execuções seguidas, linhas 100%, ramos 96,77%, lint sem erros. O teste de colar valor com vírgula passou sem mudança de código. Sem nova auditoria, por se tratar de componente já aprovado. Pendência global confirmada por ele: a borda de hover do `mat-icon-button` não é pintada (correção no tema, no fechamento da onda 2).
