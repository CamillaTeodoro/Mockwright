# Auditoria: dialogo-adicionar-item — rodada 1

**Spec:** `specs/dialogo-adicionar-item.md`
**Veredito:** aprovado (nenhum achado crítico ou alto; 3 médios e 3 baixos)

## Execução

- Testes: 41/41, ignorados: 0. Duas execuções seguidas com `npm run teste:componente -- features/novo-pedido/dialogo-adicionar-item`, mesmo resultado.
- Cobertura: linhas 100% (16/16), ramos 95,23% (20/21) (mínimo: 80%)
- Lint e tipos: ok (`eslint` e `prettier --check` na pasta do componente; `ngc -p tsconfig.app.json --noEmit` no app)
- Não executados: suíte completa e build de produção (ficam para o fechamento da onda).

## Matriz de critérios de aceite

Linhas de `dialogo-adicionar-item.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | "CA-01: tem o nome..." (l. 109) e "CA-01: a seleção lista os 3 produtos..." (l. 132). Complementos: largura em 4 janelas (l. 342), medidas e disposição (l. 357) | coberto |
| CA-02 | "CA-02: escolher um produto, informar 24..." (l. 146), com igualdade estrita do item. Complementos: quantidade 1 (l. 162), Enter em Quantidade (l. 171) | coberto |
| CA-03 | "CA-03: adicionar sem produto..." (l. 192). Complementos: tudo inválido (l. 215), campo tocado e corrigido (l. 226), sem produtos (l. 240) | coberto |
| CA-04 | "CA-04: a quantidade "%s"..." (l. 201), para 0, 1.5, vazia e -2. Complemento: Enter com valor inválido (l. 181) | coberto |
| CA-05 | Voltar (l. 256), Esc (l. 275), clique fora (l. 284). Complemento: fechamento por código (l. 293) | coberto |
| CA-06 | "CA-06: ao abrir, o foco está no campo Produto" (l. 301) | coberto |
| CA-07 | Seis testes `COR: CA-07` (l. 402 a 489), cada um nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 7 critérios têm teste que os verifica. |
| 2. Estados | atende | Padrão, erro (por toque e por envio) e vazio exercitados. |
| 3. Entradas e saídas | atende | Lista com e sem produtos; resultado com valor exato e `null` em todos os fechamentos sem adicionar; limites 1, 0, negativo, fracionário e vazio. |
| 4. Qualidade das asserções | atende parcialmente | Em geral comparam valores exatos. Um teste não verifica o que o nome promete (A-02). |
| 5. Comportamento, não implementação | atende parcialmente | Os testes abrem pela função pública. A exceção é A-02. |
| 6. Isolamento | atende | `provedoresDeTeste()`, hospedeiro novo por teste; o `afterEach` fecha diálogos e restaura hover, tema e janela. |
| 7. Acessibilidade | atende parcialmente | Papel, nome, `aria-modal`, foco inicial, foco preso, Esc, Enter e obrigatoriedade verificados. Ver A-04, A-05 e A-06. |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério, salvo A-02. |
| 9. Uso da biblioteca de componentes | atende | `MatDialog`, `mat-form-field`, `mat-select`, `matInput` e botões do Material. Testes com os harnesses. |
| 10. Cores do mockup | atende parcialmente | Nenhuma cor divergente. Sem cor fixa nem `::ng-deep`. Faltam medições em papéis herdados do tema (A-01, A-03). |
| 11. Execução | atende | Sem falha, sem teste ignorado, estável em duas execuções. |

## Conferência de cores

Valores no formato claro / escuro. Todos os testes `COR:` passaram.

| Papel e estado | Cor esperada | Cor exibida | Teste de cor (linha) | Situação |
|----------------|--------------|-------------|----------------------|----------|
| Superfície do diálogo | #FFFFFF / #0E2828 | igual | 402 | ok |
| Sobreposição | rgba(30,42,42,.45) / rgba(0,0,0,.6) | igual | 402 | ok |
| Sombra do diálogo | 0 20px 60px rgba(0,0,0,.25) / rgba(0,0,0,.5) | não medida; correta pelo código | nenhum | ver A-03 |
| Título e rótulos | #1E2A2A / #E6EFED | igual | 402 | ok |
| Asterisco | #B83F28 / #D78171 | igual | 402 | ok |
| Borda do rodapé | #E2DED5 / #274746 | igual | 402 | ok |
| Borda do campo, repouso | #E2DED5 / #274746 | igual | 415 | ok |
| Borda do campo, foco | #0F5C5C / #7CC9C0 | igual | 415 | ok |
| Contorno do campo, foco | #DCEDEA / #164A48 | igual | 415 | ok |
| Borda do campo, erro | #C4432B nos dois temas | igual | 443 | ok |
| Mensagem de erro | #B83F28 / #D78171 | igual | 443 | ok |
| Placeholder da seleção | #647070 / #9FB3B1 | igual | 415 | ok |
| Texto digitado e produto escolhido | #1E2A2A / #E6EFED | igual | 415, 428 | ok |
| Seta da seleção | #1E2A2A / #E6EFED | não medida; correta pelo código | nenhum | ver A-01 |
| Painel da seleção, fundo | #FFFFFF / #0E2828 | igual | 428 | ok |
| Painel da seleção, borda | #E2DED5 / #274746 | não medida; correta pelo código | nenhum | ver A-01 |
| Opção, texto | #1E2A2A / #E6EFED | igual | 428 | ok |
| Opção em hover ou ativa por teclado, fundo | #FAF9F5 / #133131 | não medida; correta pelo código | nenhum | ver A-01 |
| Opção selecionada, fundo e texto | #0F5C5C e #FFFFFF | não medida aqui; medida em `tema-global.spec.ts` | nenhum no componente | ver A-01 |
| Opção desabilitada (estado vazio) | sem definição nas decisões | não medida; pelo código, opacidade .38, padrão do Material | nenhum | ver A-01 e Observações |
| Botão "Voltar", repouso e hover | cores do botão secundário | igual | 457 | ok |
| Botão "Adicionar", repouso (#0F5C5C) e hover (#0A4242), texto #FFFFFF | conforme decisões | igual | 457 | ok |
| Contorno de foco dos dois botões | #0F5C5C / #7CC9C0, 2px | igual | 478 | ok |
| Camada de estado dos botões (hover e foco) | opacidade 0 | igual | 457, 478 | ok |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `dialogo-adicionar-item.spec.ts:428` | O teste de cor da seleção não mede a borda do painel, a opção em hover ou ativa por teclado, a opção selecionada, a opção desabilitada do estado vazio nem a seta. Não é alta porque CA-07 não cita esses papéis, o mockup não os desenha e a configuração do tema está correta. | Ampliar o teste de cor da seleção para esses papéis, nos dois temas. |
| A-02 | Média | `dialogo-adicionar-item.spec.ts:265` | O nome diz que pressionar "Voltar" "não tira o foco do campo nem mostra erro", mas nenhuma das duas coisas é verificada. O teste confere que o evento `mousedown` foi cancelado, que é o mecanismo interno. | Com o botão do mouse pressionado, verificar que o foco continua no campo e que não há mensagem de erro. Remover a asserção sobre o cancelamento do evento. |
| A-03 | Média | `dialogo-adicionar-item.spec.ts:402` | A sombra do diálogo não é medida. O mockup a define para o modal, cujo visual a spec manda seguir. | Incluir a sombra no teste de cor da superfície, nos dois temas. |
| A-04 | Baixa | `dialogo-adicionar-item.spec.ts:328` | O retorno do foco ao botão que abriu é testado para "Voltar" e Esc, mas não para clique fora nem para "Adicionar". | Estender o teste a esses dois fechamentos. |
| A-05 | Baixa | `dialogo-adicionar-item.spec.ts:117` e `:118` | As buscas por nome acessível são parciais. A suposição de que o asterisco fica fora do nome acessível não é verificada. | Verificar que o nome acessível dos dois campos não contém o asterisco. |
| A-06 | Baixa | `dialogo-adicionar-item.spec.ts:192` a `:238` | Os testes de erro conferem o texto exibido, mas não que o campo é marcado como inválido e associado à mensagem para leitores de tela. | Verificar o estado inválido e a descrição acessível dos dois campos em erro. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- A suposição "clicar no rótulo Produto não foca o campo" difere do que o usuário espera de um rótulo e do campo Quantidade, cujo rótulo foca o campo. Convém o usuário confirmá-la no encerramento.
- As decisões do projeto não definem a aparência de uma opção desabilitada de seleção: a regra de opacidade .45 cita só botões, campos, caixas e paginador. Pelo código do Material, vale o padrão da biblioteca (.38). Se a regra deve valer também para opções, o ajuste é em arquivo compartilhado e cabe ao orquestrador, entre ondas.
- CA-07 cita só cinco papéis de cor. Os de campos, painel da seleção, hover e foco vêm apenas das decisões do projeto.

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. O desenvolvedor corrigiu em seguida os seis achados (A-01 a A-06), só em `dialogo-adicionar-item.spec.ts`: 54/54 testes, linhas 100%, ramos 95,23%, lint sem erros. O comportamento do componente não mudou. Sem nova auditoria, por se tratar de componente já aprovado.
