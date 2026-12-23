# Auditoria: chips-filtro — rodada 1

**Spec:** `specs/chips-filtro.md`
**Veredito:** aprovado (nenhum achado crítico ou alto; 2 médios e 1 baixo)

## Execução

- Testes: 13/13, ignorados: 0. Três execuções seguidas de `teste:componente`, todas com 13/13.
- Cobertura: linhas 100%, ramos 100% (mínimo: 80%)
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc` com `tsconfig.app.json` e `tsconfig.spec.json`, sem erros)
- Build completo e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | `CA-01: mostra 6 chips e só o do valor está selecionado` (também confere ordem, rótulos e nome do grupo) | coberto |
| CA-02 | `CA-02: clicar em um inativo muda o valor e só ele fica selecionado` (confere `valor`, emissão e seleção) | coberto |
| CA-03 | `CA-03: clicar no ativo não muda o valor nem desmarca` (dois cliques reais, sem emissão) | coberto |
| CA-04 | `CA-04: sem opções, nada é renderizado` | coberto |
| CA-05 | `CA-05 COR: chip ativo e inativo`, nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 5 critérios têm teste que os verifica. |
| 2. Estados | atende | Padrão e Vazio são exercitados; os demais não se aplicam. Quebra de linha, espaços, padding, raio, peso e ausência do ícone de marcado são verificados. |
| 3. Entradas e saídas | atende parcialmente | As três entradas e `valorChange` têm teste, com o valor emitido. Falta o valor inválido (A-01). |
| 4. Qualidade das asserções | atende parcialmente | Asserções concretas, mas o teste de hover não observa a camada de estado do Material (A-02). |
| 5. Comportamento, não implementação | atende | Classes internas do Material só são usadas para ler estilos e medidas e para conferir a ausência do ícone, dentro do `.spec.ts`. |
| 6. Isolamento | atende | Usa `provedoresDeTeste()`, cria o fixture a cada teste e restaura tema e hover. |
| 7. Acessibilidade | atende | Papéis `listbox`/`option`, nome do grupo, seta, espaço e contorno de foco são verificados. |
| 8. Legibilidade | atende parcialmente | Nomes claros, mas alguns não citam critério nem seção da spec (A-03). |
| 9. Uso da biblioteca de componentes | atende | Usa `mat-chip-listbox` com `mat-chip-option`, ajustado por `mat.chips-overrides`; testes com `MatChipListboxHarness`. Sem `::ng-deep` nem classe interna no componente. |
| 10. Cores do mockup | atende | Ver a tabela abaixo. O esperado vem de `src/testing/paleta.ts`, não dos tokens. Nenhuma cor fixa no `.ts`, `.html` ou `.scss`. |
| 11. Execução | atende | Sem falhas, sem testes ignorados, sem instabilidade nas três execuções. |

## Conferência de cores

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Fundo do chip ativo | `--cor-primaria` #0F5C5C / #0F5C5C | igual | CA-05, hover e foco | ok |
| Borda do chip ativo | `--cor-primaria` #0F5C5C / #0F5C5C | igual, 1px | CA-05, hover e foco | ok |
| Texto do chip ativo | `--cor-texto-sobre-primaria` #FFFFFF / #FFFFFF | igual | CA-05, hover e foco | ok |
| Fundo do chip inativo | `--cor-superficie` #FFFFFF / #0E2828 | igual | CA-05, hover e foco | ok |
| Borda do chip inativo | `--cor-borda` #E2DED5 / #274746 | igual, 1px | CA-05, hover e foco | ok |
| Texto do chip inativo | `--cor-texto` #1E2A2A / #E6EFED | igual | CA-05, hover e foco | ok |
| Contorno de foco (ativo e inativo) | `--cor-foco` #0F5C5C / #7CC9C0 | igual (2px sólido conferido no chip ativo) | `COR: foco por teclado com contorno --cor-foco` | ok |
| Camada de hover e foco do Material | nenhuma cor (o mockup não define hover) | não medida; pelo código, transparente (`src/styles/_pecas.scss`) e com opacidade 0 (`src/styles/_material-sistema.scss`) | nenhum teste a observa | ok no código; ver A-02 |

Os tokens usados pelo componente em `src/styles/tokens.scss` são iguais aos da paleta aprovada nos dois temas, e os papéis conferem com `.chip` e `.chip.ativo` do mockup (linhas 153 e 154).

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `chips-filtro.spec.ts` (ausência) | A spec registra em "Suposições" que `valor` sem opção correspondente não seleciona nenhum chip, não escolhe outro e não emite. Nenhum teste exercita isso, e a rubrica (item 3) pede valores inválidos. O comportamento não foi confirmado em execução. | Falta teste com `valor` fora de `opcoes`, verificando que nenhum chip fica selecionado e que nada é emitido. |
| A-02 | Média | `chips-filtro.spec.ts:158` | `COR: hover não altera as cores` lê fundo, borda e texto do chip. No Material, o hover pinta uma camada sobreposta em outro elemento. Se ela voltasse à cor e à opacidade padrão da biblioteca, o teste continuaria passando. Não é alta porque o mockup não define hover para esta peça e o código está correto. | O teste de hover deve observar também a camada de estado do Material, nos chips ativo e inativo. |
| A-03 | Baixa | `chips-filtro.spec.ts:84, 91, 104` | Três testes (valor vindo de fora, teclado, medidas) não citam o critério nem a seção da spec que verificam. | Referenciar no nome o critério ou a seção (Entradas, Interação e acessibilidade, estado Padrão). |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- "Sempre há exatamente um chip ativo" contradiz a suposição de que um `valor` sem correspondência deixa todos desmarcados. É o mesmo caso apontado em `seletor-segmentado`; convém o usuário confirmar as duas suposições juntas no encerramento.
- A operação por teclado e o contorno de foco estão descritos na spec, mas sem critério de aceite próprio. Os testes já os cobrem.

## Nota para o orquestrador

A-01 e A-02 repetem A-01 e A-02 de `auditorias/seletor-segmentado-rodada-1.md`. Pela rubrica, achado médio deve ser corrigido, salvo justificativa, mesmo sem reprovar.

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. O desenvolvedor corrigiu em seguida os três achados (A-01, A-02 e A-03), só em `chips-filtro.spec.ts`: 15/15 testes, cobertura de 100%, lint e tipos sem erros. Sem nova auditoria, por se tratar de componente já aprovado.
