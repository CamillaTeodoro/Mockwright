# Auditoria: lista-atividades — rodada 1

**Spec:** `specs/lista-atividades.md`
**Veredito:** aprovado

## Execução

- Testes: 27/27, ignorados: 0. Três execuções seguidas com o mesmo resultado (Chromium via Playwright).
- Cobertura: linhas 100%, ramos 88,88% (mínimo: 80%). O ramo não coberto é apontado na linha 14 de `lista-atividades.ts`, a declaração da classe, que não tem condicional escrita.
- Lint e tipos: ok. ESLint e Prettier rodados só na pasta do componente. Os tipos foram checados na compilação dos testes. Build completo e suíte inteira não foram rodados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | "CA-01: mostra 4 itens de lista, na ordem, com título e detalhe"; "CA-01: expõe lista e itens de lista a leitores de tela"; "CA-01: mostra todos os itens recebidos, sem paginação, e acompanha a troca" | coberto |
| CA-02 | "CA-02: lista vazia mostra "Nenhuma atividade recente" e nenhum item"; "CA-02: troca entre a mensagem de vazio e os itens" | coberto |
| CA-03 | "CA-03: o ponto de cada item tem aria-hidden e não entra no texto do item" | coberto |
| CA-04 | "COR: CA-04 ponto do tom ..." (4 tons, 2 temas); "COR: CA-04 título e detalhe, também com o ponteiro sobre o item" (2 temas) | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os quatro critérios têm teste que os verifica de fato. |
| 2. Estados | atende | Padrão e vazio exercitados, com a transição nos dois sentidos. |
| 3. Entradas e saídas | atende | `atividades` testada com 0, 1, 2, 4 e 30 itens, troca em execução e `tom` inválido. Não há saídas. |
| 4. Qualidade das asserções | atende | Medidas reais (10px, 12px, 14px, alinhamento à primeira linha) e textos específicos. |
| 5. Comportamento, não implementação | atende | O ponto é localizado por `aria-hidden`, o que se justifica por ele não ter papel nem texto. |
| 6. Isolamento | atende | O componente não injeta serviços. Tema e janela são restaurados após cada teste. |
| 7. Acessibilidade | atende | Papéis `list` e `listitem`, ponto oculto, ausência de foco por Tab e quebra de linha verificados. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | Usa `mat-list` e `mat-list-item`, com altura ajustada por `mat.list-overrides`, sem `::ng-deep` nem classes internas. Os testes usam `MatListHarness`. O vazio usa `app-mensagem-estado`. |
| 10. Cores do mockup | atende | Ver a tabela abaixo. Nenhuma cor fixa no componente. |
| 11. Execução | atende | Tudo passa, sem teste ignorado e sem instabilidade em três execuções. |

## Conferência de cores

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Ponto sucesso | #2E8B57 (dois temas) | igual | COR: CA-04 ponto do tom sucesso | ok |
| Ponto alerta | #E8A33D (`--cor-destaque`, dois temas) | igual | COR: CA-04 ponto do tom alerta | ok |
| Ponto erro | #C4432B (dois temas) | igual | COR: CA-04 ponto do tom erro | ok |
| Ponto info | #2F6FB0 (dois temas) | igual | COR: CA-04 ponto do tom info | ok |
| Título, repouso e ponteiro sobre o item | #1E2A2A claro / #E6EFED escuro | igual | COR: CA-04 título e detalhe | ok |
| Detalhe, repouso e ponteiro sobre o item | #647070 claro / #9FB3B1 escuro (mockup #6B7878, alteração aprovada) | igual | COR: CA-04 título e detalhe | ok |
| Fundo do item, repouso e ponteiro sobre o item | transparente, sem camada do Material | igual | COR: CA-04 título e detalhe | ok |
| Mensagem de vazio | #647070 claro / #9FB3B1 escuro | igual | COR: Vazio, mensagem em texto suave | ok |
| Ponto com `tom` fora do tipo | sem cor (suposição da spec) | transparente | Suposições: tom fora do tipo mantém o item | ok |

A cor do ícone da mensagem de vazio tem teste próprio em `mensagem-estado`.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `lista-atividades.spec.ts`, linhas 188-201 | A suposição "altura de linha e espaçamento entre letras são os normais da fonte" não tem verificação direta. | Falta conferir essas duas propriedades no título e no detalhe. |
| A-02 | Baixa | `lista-atividades.spec.ts`, linhas 173-186 | A suposição "altura do conteúdo, sem os 48px" só é verificada indiretamente, pelo teste de texto longo. | Falta conferir que, com texto curto, a altura do item é a do seu conteúdo. |

Nenhum achado crítico, alto ou médio. Os dois acima são opcionais.

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

Nenhuma contradição encontrada. O mockup usa `margin-top: 5px` no ponto; a spec pede alinhamento à primeira linha, e o componente segue a spec.
