# Auditoria: Indicador — rodada 1

**Spec:** `specs/indicador.md`
**Veredito:** aprovado

## Execução

- Testes: 21/21, ignorados: 0. Três execuções seguidas com o mesmo resultado, em Chromium real.
- Cobertura: linhas 100% (14/14), ramos 100% (14/14) (mínimo: 80%)
- Lint e tipos: ok. ESLint e Prettier na pasta do componente; checagem de tipos no projeto inteiro (`tsconfig.app.json` e `tsconfig.spec.json`).
- Build completo e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: mostra rótulo, valor, seta, variação e complemento"; "CA-01: mostra o ícone recebido e acompanha a troca das entradas" | coberto |
| CA-02 | "CA-02: a direção "desce" mostra a seta para baixo" (verifica também a ausência de ▲) | coberto |
| CA-03 | "CA-03: subida avaliada como ruim mantém a seta para cima na cor de erro" | coberto |
| CA-04 | "CA-04: o leitor de tela ouve "aumento de" ou "queda de" no lugar da seta" (as duas direções) | coberto |
| CA-05 | "COR: CA-05 cartão, rótulo, valor e complemento"; "COR: CA-05 ícone padrão/erro"; "COR: CA-05 variação boa/ruim, nas duas direções", todos nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os cinco critérios têm teste que verifica o comportamento. |
| 2. Estados | atende | O único estado aplicável é o padrão. Dimensões, raio, tipografia, margens e sombra são verificados. |
| 3. Entradas e saídas | atende | As oito entradas têm teste de efeito, incluindo o valor padrão de `tom`. Não há saídas. Textos longos são testados. |
| 4. Qualidade das asserções | atende | Compara textos exatos, medidas e cores computadas. Não há teste só de criação. |
| 5. Comportamento, não implementação | atende | As consultas são quase todas por texto. O acesso a `mat-card` por seletor, para ler estilo, é permitido pelas decisões do projeto. |
| 6. Isolamento | atende | Sem dependências externas a substituir, e o tema é restaurado após cada teste. Ressalva em A-01. |
| 7. Acessibilidade | atende | Verifica `aria-hidden` no ícone e na linha visível, texto para leitor de tela fora de região oculta e ausência de foco. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | Usa `mat-card` `outlined` e `mat-icon`, com `MatCardHarness` e `MatIconHarness`. Sem `::ng-deep` nem classe interna do Material. |
| 10. Cores do mockup | atende | Ver a tabela abaixo. Nenhuma cor fixa no componente. O valor esperado vem de `src/testing/paleta.ts`. |
| 11. Execução | atende | Tudo passa, sem teste ignorado e sem instabilidade observada. |

## Conferência de cores

Valores na ordem claro / escuro.

| Papel e estado | Cor esperada (paleta aprovada) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|--------------------------------|-------------|------------------------|----------|
| Fundo do cartão | #FFFFFF / #0E2828 | igual | COR: CA-05 cartão, rótulo, valor e complemento | ok |
| Borda do cartão (4 lados) | #E2DED5 / #274746 | igual | COR: CA-05 cartão, rótulo, valor e complemento | ok |
| Sombra do cartão | `--sombra-cartao` de cada tema | igual | COR: Estado padrão: sombra do cartão | ok |
| Rótulo | #647070 / #9FB3B1 | igual | COR: CA-05 cartão, rótulo, valor e complemento | ok |
| Valor | #1E2A2A / #E6EFED | igual | COR: CA-05 cartão, rótulo, valor e complemento | ok |
| Complemento da variação | #647070 / #9FB3B1 | igual | COR: CA-05 cartão, rótulo, valor e complemento | ok |
| Fundo do ícone, tom padrão | #DCEDEA / #164A48 | igual | COR: CA-05 ícone padrão | ok |
| Ícone, tom padrão | #0F5C5C / #7CC9C0 | igual | COR: CA-05 ícone padrão | ok |
| Fundo do ícone, tom erro | #FBE6E1 / #362E29 | igual | COR: CA-05 ícone erro | ok |
| Ícone, tom erro | #B83F28 / #D78171 | igual | COR: CA-05 ícone erro | ok |
| Variação boa (▲ e ▼) | #28794C / #6FAF8B | igual | COR: CA-05 variação boa, nas duas direções | ok |
| Variação ruim (▲ e ▼) | #B83F28 / #D78171 | igual | COR: CA-05 variação ruim, nas duas direções | ok |

No tema claro, rótulo e complemento, ícone de erro e variações diferem do valor original do mockup (#6B7878, #C4432B e #2E8B57). Isso segue o escurecimento de textos aprovado; não é divergência.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `projeto/src/app/shared/ui/indicador/indicador.spec.ts`, linhas 109 a 117 | O botão auxiliar inserido no `body` só é removido na última linha do teste. Se uma asserção anterior falhar, ele fica na página durante os testes seguintes do arquivo. | Garantir a remoção do botão mesmo quando o teste falha. |

Nenhum achado crítico, alto ou médio.

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- A spec registra em "Suposições" que a regra global de sombra do `mat-card` perde para a elevação do Material, e por isso o componente redeclara `--sombra-cartao`. A regra global está em `projeto/src/styles/_pecas.scss`, linha 135. Se isso se confirmar, todo `mat-card` `outlined` usado diretamente nas telas fica sem a sombra do mockup. Vale o orquestrador conferir e, se for o caso, corrigir no arquivo compartilhado entre as ondas; a redeclaração local deixaria de ser necessária.
