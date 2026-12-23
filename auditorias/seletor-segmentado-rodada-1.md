# Auditoria: seletor-segmentado — rodada 1

**Spec:** `specs/seletor-segmentado.md`
**Veredito:** aprovado (nenhum achado crítico ou alto; 2 médios e 1 baixo)

## Execução

- Testes: 13/13, ignorados: 0. Três execuções seguidas de `teste:componente`, todas com 13/13.
- Cobertura: linhas 100%, ramos 100% (mínimo: 80%)
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc` com `tsconfig.app.json` e `tsconfig.spec.json`)
- Build completo e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | `CA-01: marca somente a opção igual a valor, na ordem recebida`; `CA-01: acompanha a mudança de valor vinda de fora, sem emitir` | coberto |
| CA-02 | `CA-02: clicar em uma opção inativa muda o valor para o dela`; `CA-02: as setas do teclado escolhem outra opção` | coberto |
| CA-03 | `CA-03: clicar na opção ativa não muda o valor nem a desmarca` (clique real no navegador) | coberto |
| CA-04 | `CA-04: o grupo tem o nome acessível recebido em rotuloAcessivel` | coberto |
| CA-05 | `COR: CA-05 grupo, opção ativa e opção inativa`, nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 5 critérios têm teste que os verifica. |
| 2. Estados | atende | Só o estado Padrão se aplica. Cores, sombra, raios, padding do grupo, tamanho e peso da fonte são verificados. |
| 3. Entradas e saídas | atende parcialmente | As três entradas e a emissão de `valorChange` têm teste. Falta o valor inválido (A-01). |
| 4. Qualidade das asserções | atende parcialmente | As asserções são concretas, mas o teste de hover não observa a camada de estado do Material (A-02). |
| 5. Comportamento, não implementação | atende | O acesso a partes internas serve só para ler estilos, o que as decisões do projeto permitem em `.spec.ts`. |
| 6. Isolamento | atende | Usa `provedoresDeTeste()`, cria o fixture a cada teste e restaura o tema e o hover. |
| 7. Acessibilidade | atende | Nome do grupo, papéis `radiogroup`/`radio`, setas e foco visível são verificados. |
| 8. Legibilidade | atende parcialmente | Nomes claros. Um teste não cita o critério nem a seção da spec (A-03). |
| 9. Uso da biblioteca de componentes | atende | Usa `mat-button-toggle-group`, como pede a spec, e os testes usam os harnesses do Material. Sem `::ng-deep` nem classe interna. |
| 10. Cores do mockup | atende | Ver a tabela abaixo. O esperado vem de `src/testing/paleta.ts`, não dos tokens. Nenhuma cor fixa no `.ts`, `.html` ou `.scss`. |
| 11. Execução | atende | Sem falhas, sem testes ignorados, sem instabilidade nas três execuções. |

## Conferência de cores

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Fundo do grupo | `--cor-fundo` #F5F3EE / #081C1C | igual | CA-05 e hover | ok |
| Fundo da opção ativa | `--cor-superficie` #FFFFFF / #0E2828 | igual | CA-05 e hover | ok |
| Texto da opção ativa | `--cor-texto` #1E2A2A / #E6EFED | igual | CA-05 e hover | ok |
| Sombra da opção ativa | rgba(0,0,0,.08) / rgba(0,0,0,.3) | igual | CA-05 | ok |
| Fundo da opção inativa | transparente | igual | CA-05 e hover | ok |
| Sombra da opção inativa | nenhuma | igual | CA-05 | ok |
| Texto da opção inativa | `--cor-texto-suave` #647070 / #9FB3B1 (mockup #6B7878, escurecido por decisão aprovada) | igual | CA-05 e hover | ok |
| Contorno de foco | `--cor-foco` #0F5C5C / #7CC9C0 | igual, 2px sólido | `COR: foco por teclado...` | ok |
| Camada de hover do Material | nenhuma cor (o mockup não define hover) | transparente, conferido só pelo código (`state-layer-color: transparent` em `src/styles/_pecas.scss:118`) | nenhum teste a observa | ok no código; ver A-02 |

Os tokens usados pelo componente em `src/styles/tokens.scss` são iguais aos da paleta aprovada nos dois temas.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `seletor-segmentado.spec.ts` (ausência) | A spec registra em "Suposições" que `valor` sem opção correspondente não marca nada, não escolhe outra opção e não emite. Nenhum teste exercita isso, e a rubrica (item 3) pede valores inválidos. O comportamento real não está confirmado. | Falta teste com `valor` fora de `opcoes`, verificando que nenhuma opção fica marcada e que nada é emitido. |
| A-02 | Média | `seletor-segmentado.spec.ts:130` | `COR: hover não altera as cores das opções` lê só o fundo do segmento e a cor do texto. No Material, o hover pinta uma camada sobreposta em outro elemento. Se essa camada voltasse à cor padrão da biblioteca, o teste continuaria passando. Não é alta porque nem a spec nem o mockup definem hover para esta peça, e o código está correto. | O teste de hover deve observar também a camada de estado do Material, nas opções ativa e inativa. |
| A-03 | Baixa | `seletor-segmentado.spec.ts:148` | `aplica as medidas do estado padrão` não cita o critério nem a seção da spec que verifica. | Referenciar no nome o estado Padrão da spec. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- O comportamento de `valor` sem opção correspondente aparece só em "Suposições", sem critério de aceite próprio, e contradiz a frase "Sempre há exatamente uma opção selecionada". Convém o usuário confirmar essa suposição no encerramento.
- A spec não menciona o padding interno dos segmentos (no mockup, 5px 12px). O CSS do Material aplica 12px na horizontal e o tema fixa a altura em 28px. Não é achado, porque a spec não define essa medida.

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. O desenvolvedor corrigiu em seguida os três achados (A-01, A-02 e A-03), só em `seletor-segmentado.spec.ts`: 14/14 testes, cobertura de 100%, lint e tipos sem erros. Sem nova auditoria, por se tratar de componente já aprovado.
