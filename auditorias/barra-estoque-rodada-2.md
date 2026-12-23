# Auditoria: barra-estoque — rodada 2

**Spec:** `specs/barra-estoque.md`
**Veredito:** aprovado (nenhum achado aberto)

## Execução

- Testes: 22/22, ignorados: 0. `npm run teste:componente -- shared/ui/barra-estoque` rodado 3 vezes seguidas no Chromium, com o mesmo resultado.
- Cobertura: linhas 100%, ramos 100% (mínimo: 80%)
- Lint e tipos: ok. ESLint e Prettier na pasta do componente; `tsc --noEmit` em `tsconfig.app.json` e `tsconfig.spec.json`, sem erros.
- Build e suíte completa não foram executados (ficam para o fechamento da onda).

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | `CA-01: informa no progressbar o percentual recebido` (harness, `aria-valuenow`, nome acessível e largura) | coberto |
| CA-02 | `CA-02: exibe a quantidade com separador de milhar e "un."` | coberto |
| CA-03 | `CA-03: limita o percentual...` (150 para 100, -5 para 0) | coberto |
| CA-04 | `CA-04: em falta não mostra preenchimento e exibe "0 un."` e `CA-04: em falta não pinta preenchimento mesmo com percentual acima de zero` | coberto |
| CA-05 | `COR: CA-05 preenchimento...`, `COR: CA-05 em-falta não pinta o preenchimento` e `COR: CA-05 trilho e texto em...`, nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 5 critérios têm teste efetivo |
| 2. Estados | atende | As três situações são exercitadas. Dimensões, espaçamento e recorte do estado Padrão são verificados |
| 3. Entradas e saídas | atende | As três entradas têm teste de efeito, há teste de limites e de troca de situação; não há saídas |
| 4. Qualidade das asserções | atende | O novo teste de recorte lê os pixels pintados e falha sem o recorte |
| 5. Comportamento, não implementação | atende | Seletores internos do Material só no `.spec.ts`, para medir e ler cor |
| 6. Isolamento | atende | Tema e janela restaurados em `afterEach` |
| 7. Acessibilidade | atende | Papel, nome "Nível de estoque" e valor verificados; componente não interativo |
| 8. Legibilidade | atende | Nomes descritivos; os testes ligados a critério citam o identificador |
| 9. Uso da biblioteca de componentes | atende | `mat-progress-bar` em modo `determinate`, `progress-bar-overrides` e `MatProgressBarHarness`. O recorte é aplicado ao elemento `mat-progress-bar`, sem `::ng-deep` nem classe interna |
| 10. Cores do mockup | atende | Ver a conferência abaixo |
| 11. Execução | atende | Tudo passa, sem testes ignorados nem instabilidade em 3 execuções |

## Conferência de cores

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Preenchimento, em-estoque | #2E8B57 (claro e escuro) | igual | `COR: CA-05 preenchimento em-estoque` | ok |
| Preenchimento, estoque-baixo | #E8A33D (claro e escuro) | igual | `COR: CA-05 preenchimento estoque-baixo` | ok |
| Preenchimento, em-falta | nenhum (transparente) | transparente, nos dois temas | `COR: CA-05 em-falta não pinta o preenchimento` | ok |
| Trilho, três situações | #E2DED5 claro / #274746 escuro | igual | `COR: CA-05 trilho e texto` | ok |
| Texto da quantidade (herdado) | #1E2A2A claro / #E6EFED escuro | igual | `COR: CA-05 trilho e texto` | ok |

Os valores em `tokens.scss` são iguais aos da paleta; o trilho é configurado no tema global (`src/styles/_pecas.scss`); não há cor fixa no componente (`transparent` só para a ausência de preenchimento prevista); nenhuma cor padrão da biblioteca em uso.

## Achados

Nenhum.

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 | Sim | O raio e o recorte agora estão no elemento `mat-progress-bar` (`barra-estoque.scss`, linhas 34 a 39). O teste `recorta o início do preenchimento em %s pelo raio de pílula` confere os cantos por captura de tela, nas duas situações com preenchimento. |
| A-02 | Sim | A ausência de preenchimento em `em-falta` é verificada em teste `COR:` nos dois temas. |

**Evidência de A-01.** Reprodução da barra em memória no Chromium, com o CSS real do `mat-progress-bar` 22.3.4, em escala 1x e 8x. Não é o componente dentro da aplicação; a largura real de 90px é verificada pela suíte.

| Variante | Cantos do início (escala 1x, posição inteira) | O teste passaria? |
|----------|-----------------------------------------------|-------------------|
| Com raio e recorte (implementado) | rgb(226,233,223), quase o fundo da página | sim, em todas as combinações |
| Sem raio nem recorte (rodada 1) | rgb(46,139,87), verde do preenchimento | não, em nenhuma combinação |
| Só `overflow`, sem raio | rgb(46,139,87) | não, em nenhuma combinação |

## Observações sobre a spec

- A primeira suposição foi reescrita e agora descreve o que o componente faz.
- Ela registra que, abaixo de 100%, a ponta direita do preenchimento é reta, enquanto no mockup é arredondada (`.barra-estoque i`, raio 99px). Não é achado, por estar registrada na spec, mas é uma diferença visível que o usuário deve confirmar no encerramento.

## Nota sobre a execução da auditoria

Nenhum arquivo do projeto foi editado. Um comando do auditor ficou travado esperando entrada; ele encerrou só o próprio processo, depois de confirmar que era dele.
