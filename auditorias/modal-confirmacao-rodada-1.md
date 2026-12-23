# Auditoria: modal-confirmacao — rodada 1

**Spec:** `specs/modal-confirmacao.md`
**Veredito:** aprovado

## Execução

- Testes: 31/31 passaram, ignorados: 0. Duas execuções seguidas com `npm run teste:componente -- shared/ui/modal-confirmacao`, mesmo resultado.
- Cobertura: linhas 100% (10/10), ramos 100% (12/12) (mínimo: 80%)
- Lint e tipos: ok (`eslint` e `prettier --check` na pasta do componente; `ngc -p tsconfig.app.json --noEmit` no app)
- Não executados: suíte completa e build de produção (ficam para o fechamento da onda).

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | "CA-01: tem papel alertdialog, nome igual ao título, mensagem e os dois botões". Complementos: ícone oculto, largura em 4 janelas, medidas, círculo e raio, textos longos | coberto |
| CA-02 | "CA-02: confirmar resolve true e fecha o diálogo"; "Enter no botão de confirmar resolve true" | coberto |
| CA-03 | "CA-03: Voltar resolve false e fecha o diálogo" | coberto |
| CA-04 | "CA-04: Esc resolve false"; "CA-04: clique fora resolve false"; "fechamento por código, sem resposta, resolve false" | coberto |
| CA-05 | "CA-05: ao abrir, o foco está no botão Voltar"; "o foco fica preso no diálogo" | coberto |
| CA-06 | "CA-06: sem rotuloVoltar mostra "Voltar"; com ele, mostra o texto recebido"; "rotuloVoltar vazio usa "Voltar"" | coberto |
| CA-07 | 5 testes `COR: CA-07`, cada um nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todos os critérios têm teste que os verifica. |
| 2. Estados | atende | Só o estado "Padrão" se aplica. Largura, medidas, raio, sombra e sobreposição são verificados. |
| 3. Entradas e saídas | atende | Os quatro campos de `DadosModalConfirmacao` têm teste de efeito, com `rotuloVoltar` ausente, preenchido e vazio. O resultado é testado para `true`, `false` e fechamento sem valor. |
| 4. Qualidade das asserções | atende | Comparam valores exatos: resultado da promessa, elemento em foco, medidas e cores. |
| 5. Comportamento, não implementação | atende | Abre pela função pública a partir de um hospedeiro. Seletores internos do Material só para ler estilo. |
| 6. Isolamento | atende | `provedoresDeTeste()`. O `afterEach` fecha diálogos e restaura tema e janela. |
| 7. Acessibilidade | atende | Papel, `aria-modal`, nome, descrição, foco inicial, foco preso, Esc, Enter e ícone oculto. Retorno do foco testado só pelos botões (A-01). |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério. |
| 9. Uso da biblioteca de componentes | atende | `MatDialog`, `mat-dialog-content`, `mat-dialog-actions`, `mat-dialog-close`, `mat-icon` e botões do Material. Testes usam `MatDialogHarness`, `MatButtonHarness` e `MatIconHarness`. |
| 10. Cores do mockup | atende | Ver tabela abaixo. Sem cor fixa no componente e sem `::ng-deep`. |
| 11. Execução | atende | Sem falha, sem teste ignorado, estável em duas execuções. |

## Conferência de cores

Valores no formato claro / escuro; todos os testes `COR:` passaram.

| Papel e estado | Cor esperada | Cor exibida | Teste de cor que cobre | Situação |
|----------------|--------------|-------------|------------------------|----------|
| Superfície do diálogo | #FFFFFF / #0E2828 | igual | superfície, sobreposição e sombra | ok |
| Sobreposição | rgba(30,42,42,.45) / rgba(0,0,0,.6) | igual | superfície, sobreposição e sombra | ok |
| Sombra | 0 20px 60px rgba(0,0,0,.25) / rgba(0,0,0,.5) | igual | superfície, sobreposição e sombra | ok |
| Círculo do ícone | #FBE6E1 / #362E29 | igual | círculo, ícone, título, mensagem e borda do rodapé | ok |
| Ícone | #B83F28 / #D78171 | igual | idem | ok |
| Título | #1E2A2A / #E6EFED | igual | idem | ok |
| Mensagem | #647070 / #9FB3B1 | igual | idem | ok |
| Borda do rodapé | #E2DED5 / #274746 | igual | idem | ok |
| Botão secundário, repouso: fundo | #FFFFFF / #0E2828 | igual | botões em repouso | ok |
| Botão secundário, repouso: borda | #E2DED5 / #274746 | igual | botões em repouso | ok |
| Botão secundário, repouso: texto | #1E2A2A / #E6EFED | igual | botões em repouso | ok |
| Botão secundário, hover: borda e texto | #0F5C5C / #7CC9C0 | igual | hover dos botões, sem camada de estado | ok |
| Botão de perigo, repouso e hover: fundo | #C4432B nos dois temas | igual | botões em repouso; hover dos botões | ok |
| Botão de perigo, repouso e hover: texto | #FFFFFF nos dois temas | igual | botões em repouso; hover dos botões | ok |
| Contorno de foco dos dois botões | #0F5C5C / #7CC9C0 | igual | foco por teclado nos dois botões | ok |

## Achados

Nenhum crítico, alto ou médio.

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `modal-confirmacao.spec.ts:167` | O retorno do foco ao elemento que abriu é testado só ao fechar pelos dois botões. A spec pede o retorno "ao fechar", o que inclui Esc e clique fora. A configuração (`restoreFocus: true`) é a mesma para todos os fechamentos. | Estender a verificação do retorno do foco ao fechamento por Esc e por clique fora. |
| A-02 | Baixa | `modal-confirmacao.spec.ts:290` | O valor esperado da sombra está escrito no teste, porque a paleta de testes não tem as sombras. O valor confere com as decisões do projeto. | Levar as sombras para a paleta de testes. É arquivo compartilhado: cabe ao orquestrador, entre ondas. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- O ícone do mockup usa `#C4432B`; a spec e as decisões aprovadas definem `--cor-erro-texto` (`#B83F28` no claro). É uma diferença já aprovada, não um achado.
- A spec trata título e mensagem longos, mas não diz o que ocorre com rótulos de botão longos em telas estreitas. Nenhum teste cobre esse caso.
