# Auditoria: tela-produtos — rodada 2

**Spec:** `specs/tela-produtos.md`
**Veredito:** aprovado

Os quatro achados da rodada 1 foram resolvidos. Não há achado novo.

## Execução

- Testes: 58/58, ignorados: 0. Foram 3 execuções seguidas com `npm run teste:componente`, em Chromium real, todas com 58/58.
- Cobertura: linhas 100% (63/63), ramos 96,29% (26/27) (mínimo: 80%)
- Lint e tipos: ok. ESLint e Prettier rodaram na pasta do componente; `ngc` (`tsconfig.app.json`) e `tsc` (`tsconfig.spec.json`), no projeto inteiro.
- Não executados: suíte completa e `ng build` de produção, que cabem ao fechamento da onda.
- `ng test --include` direto, sem o script do projeto, acusa cobertura abaixo do mínimo em arquivos de `core/` que esta suíte só importa. Isso não se refere a este componente.

## Matriz de critérios de aceite

As linhas são de `tela-produtos.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 191 (consulta exata, cartões, subtítulo), l. 201 (chamadas em paralelo), l. 214 (singular e milhar) | coberto |
| CA-02 | l. 243 | coberto |
| CA-03 | l. 263 ("Bebidas" e "Em falta", partindo da página 1) | coberto |
| CA-04 | l. 289, l. 311 (mantém o filtro) | coberto |
| CA-05 | l. 320, l. 332 (primeira, última, tamanho) | coberto |
| CA-06 | l. 387 (cartão e tabela), l. 408 (botões da tela) | coberto |
| CA-07 | l. 421 (cartões), l. 444 (lista), l. 456 (troca de página) | coberto |
| CA-08 | l. 475, l. 493 (sem filtro) | coberto |
| CA-09 | l. 505, l. 525 (acionamento repetido) | coberto |
| CA-10 | l. 538, l. 549, l. 567 | coberto |
| CA-11 | l. 606 (carregando, erro, vazia e pronta) | coberto |
| CA-12 | l. 668 (1280, 1101, 1100, 760 e 375px), l. 684 (carregando) | coberto |
| CA-13 | l. 276 | coberto |
| CA-14 | l. 741, nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 14 critérios têm teste com asserção relevante. |
| 2. Estados | atende | Carregando, vazio, erro e desabilitado exercitados, nos produtos e na reposição, incluindo os detalhes de "Suposições". |
| 3. Entradas e saídas | atende | A tela não tem entradas nem saídas. As consultas ao serviço são comparadas por inteiro. |
| 4. Qualidade das asserções | atende | Valores exatos. Respostas fora de ordem são testadas com a antiga resolvendo e rejeitando (l. 361). |
| 5. Comportamento, não implementação | atende | O acionamento repetido agora é feito por clique no próprio botão. |
| 6. Isolamento | atende | `ProdutosService` e `AvisoService` por dublês; tema e janela restaurados após cada teste. |
| 7. Acessibilidade | atende | Nomes acessíveis, lista e itens, `aria-busy`, ordem de foco (l. 640) e foco visível dos botões da tela (l. 782). |
| 8. Legibilidade | atende | Os nomes citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-card`, `mat-paginator` e botões do Material, como na spec, com harnesses nos testes. |
| 10. Cores do mockup | atende | Peças próprias da tela medidas nos dois temas; as demais, nos testes de origem. |
| 11. Execução | atende | Sem falha, teste ignorado ou instabilidade observada. |

## Conferência de cores

Não há cor fixa em `tela-produtos.ts`, `.html` ou `.scss`. Os testes `COR:` de outras pastas, citados como origem, foram conferidos por leitura e não executados nesta rodada.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-------------------------------|-------------|------------------------|----------|
| Título do cartão de reposição | #1E2A2A / #E6EFED | igual | l. 741 | ok |
| "Gerar ordem de compra", fundo e texto, repouso e hover | #E8A33D e #1E2A2A (nos dois temas) | igual | l. 741 | ok |
| "Gerar ordem de compra" desabilitado | mesmas cores, opacidade .45 | igual | l. 757 | ok |
| "+ Cadastrar produto", fundo em repouso / em hover | #0F5C5C / #0A4242 (nos dois temas) | igual | l. 769 | ok |
| "+ Cadastrar produto", texto | #FFFFFF | igual | l. 769 (repouso) | ok |
| Contorno de foco dos dois botões, 2px | #0F5C5C / #7CC9C0 | igual | l. 782 | ok |
| Paginador, fundo | #FFFFFF / #0E2828 | igual | l. 806 | ok |
| Paginador, texto do intervalo | #647070 / #9FB3B1 | igual | l. 806 | ok |
| Paginador, botões e seletor de itens | tokens das decisões | não medida nesta tela | `tabela-pedidos.spec.ts` | ok, coberta na origem |
| Cartões da tela, fundo | #FFFFFF / #0E2828 | igual | l. 816 (carregando, erro, vazio e lista) | ok |
| Cartões da tela, borda | #E2DED5 / #274746 | igual | l. 816 | ok |
| Cartão, sombra e borda inferior do topo | `--sombra-cartao`; #E2DED5 / #274746 | não medida nesta tela | `tema-global.spec.ts`, "COR: cartão" | ok, coberta no tema |
| Cabeçalho, seletor, chips, cartão de produto, tabelas, skeleton e mensagem de estado | conforme as specs próprias | não medida nesta tela | testes `COR:` de cada componente | ok, coberta na origem |

## Achados

Nenhum.

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 | sim | "Limpar filtros" agora vem de `$localize` (`tela-produtos.ts`, l. 74), e o atributo `i18n-rotuloAcao` sem efeito saiu desse uso no template (l. 56). |
| A-02 | sim | Novo teste `COR:` do paginador, com fundo e texto do intervalo nos dois temas (l. 806). |
| A-03 | sim | Verificados: "Mostrando 0 de 0" na primeira carga (l. 441); último total mantido na recarga (l. 467); 16px acima do paginador (l. 699); corpo da reposição sem padding no erro (l. 556) e no vazio (l. 601), e com 18px no carregamento (l. 587). |
| A-04 | sim | Os testes de acionamento repetido clicam duas vezes no botão, antes da atualização da tela (l. 146, 531 e 573). |

## Observações sobre a spec

- **Foco após "Tentar de novo" e "Limpar filtros":** o botão acionado sai da tela quando a carga começa, e a spec não diz para onde vai o foco. Convém decidir para o projeto todo, pois a mesma mensagem de estado é usada em outras telas.
- **Rota:** a tela não foi conferida dentro da aplicação, só nos testes.
