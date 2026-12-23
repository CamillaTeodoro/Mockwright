# Auditoria: tela-detalhe-pedido — rodada 1

**Spec:** `specs/tela-detalhe-pedido.md`
**Veredito:** reprovado

O componente atende à spec. A reprovação é pela suíte instável: um teste de cor falhou em 4 de 12 execuções completas, sem mudança no código.

## Execução

- Testes: 17/17 em 8 execuções e 16/17 em 4, de 12 execuções completas; ignorados: 0
- Só os testes `COR:` (`--filter="COR:"`): 6/6 em 6 de 6 execuções
- Cobertura: linhas 100%, ramos 88,88% (mínimo: 80%)
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc` e `ngc` sem erros)

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 44 (título `h1` e trilha), l. 52 (troca do número), l. 61 (parâmetro de rota) | coberto |
| CA-02 | l. 79 (aviso visível, 20px abaixo do cabeçalho) | coberto |
| CA-03 | l. 88 (link secundário com `href="/pedidos"`), l. 102 (clique navega) | coberto |
| CA-04 | l. 157 (repouso), l. 167 (hover), l. 177 (foco), nos dois temas | coberto, mas l. 157 é instável no tema claro (A-01) |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todo critério tem teste com asserção relevante. |
| 2. Estados | atende | Só existe o estado padrão. |
| 3. Entradas e saídas | atende | `numero` testado por entrada direta, por troca, pela rota e com "007". Não há saídas. |
| 4. Qualidade das asserções | atende | Textos, destino, navegação e cores comparados com valores exatos. |
| 5. Comportamento, não implementação | atende | Consultas por papel e nome acessível. |
| 6. Isolamento | não atende | O resultado do teste da l. 157 varia conforme os testes anteriores rodam ou não (A-01). |
| 7. Acessibilidade | atende | Tab, Enter, contorno de foco e `h1` único verificados. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | Composição prevista na spec, com `a mat-stroked-button`; usa `MatButtonHarness`. |
| 10. Cores do mockup | atende parcialmente | Cores corretas no código e todos os estados do link cobertos, mas um teste de cor falha de forma intermitente (A-01). |
| 11. Execução | não atende | Suíte instável: 4 falhas em 12 execuções. |

## Conferência de cores

Os 38 tokens `--cor-*` têm o mesmo valor em `specs/decisoes-projeto.md`, `src/styles/tokens.scss` e `src/testing/paleta.ts`, nos dois temas. Não há cor fixa nos arquivos do componente.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-------------------------------|-------------|------------------------|----------|
| Link, borda (repouso) | `--cor-borda` #E2DED5 / #274746 | igual; nas 4 falhas, #0F5C5C no claro | l. 157 | cor correta, teste instável (A-01) |
| Link, fundo (repouso) | `--cor-superficie` #FFFFFF / #0E2828 | igual | l. 157 | ok |
| Link, texto (repouso) | `--cor-texto` #1E2A2A / #E6EFED | igual | l. 157 | ok quando o teste passa |
| Link, borda e texto (hover) | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | l. 167 | ok |
| Link, fundo (hover) | `--cor-superficie` #FFFFFF / #0E2828 | igual | l. 167 | ok |
| Link, contorno (foco) | `--cor-foco` #0F5C5C / #7CC9C0 | igual | l. 177 | ok |
| Link, fundo e texto (foco) | `--cor-superficie` e `--cor-texto` | igual | l. 177 | ok |
| Título e trilha | `--cor-texto` e `--cor-texto-suave` | não medida nesta tela | `cabecalho-pagina.spec.ts` | ok, coberto no componente de origem |
| Aviso, fundo, texto e ícone | `--cor-info-fundo` e `--cor-info-texto` | não medida nesta tela | `aviso-informativo.spec.ts` | ok, coberto no componente de origem |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Crítica | `tela-detalhe-pedido.spec.ts`, l. 157-160 (falha); l. 102-108 e 151-155 (causa provável) | "COR: CA-04 link com borda, fundo e texto do botão secundário", no tema claro, falhou em 4 de 12 execuções completas, sempre com `expected 'rgb(15, 92, 92)' to be 'rgb(226, 222, 213)'`. A cor encontrada é a da borda em hover. Causa provável, inferida e não comprovada: o teste de clique da l. 102 deixa o ponteiro sobre a posição do link, e o `unhover` só roda no `afterEach` do bloco de temas, depois do primeiro teste de cor. | Garantir que todo teste comece com o ponteiro fora do link, inclusive depois do teste de clique. Confirmar com várias execuções seguidas da suíte completa do componente (ao menos 15). O defeito está no teste, não na cor do componente. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- CA-04 lista só as cores do link em repouso. Hover e foco vêm de `specs/decisoes-projeto.md` e já estão cobertos pelos testes.
