# Auditoria: tela-produtos — rodada 1

**Spec:** `specs/tela-produtos.md`
**Veredito:** aprovado

Nenhum achado crítico ou alto. Há um achado médio (A-01, texto fora da tradução), que a rubrica manda corrigir salvo justificativa, e três baixos, opcionais.

## Execução

- Testes: 56/56, ignorados: 0. Foram 5 execuções da suíte do componente em Chromium real, todas com 56/56.
- Cobertura: linhas 100% (62/62), ramos 96,29% (26/27) (mínimo: 80%)
- Lint e tipos: ok. ESLint e Prettier rodaram na pasta do componente; `ngc` (`tsconfig.app.json`) e `tsc` (`tsconfig.spec.json`), no projeto inteiro.
- Não executados: suíte completa e `ng build` de produção, que cabem ao fechamento da onda.

## Matriz de critérios de aceite

As linhas são de `tela-produtos.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 189 (consulta exata, cartões, subtítulo), l. 199 (chamadas em paralelo), l. 212 (singular e milhar) | coberto |
| CA-02 | l. 241 | coberto |
| CA-03 | l. 261 ("Bebidas" e "Em falta", partindo da página 1) | coberto |
| CA-04 | l. 287, l. 309 (mantém o filtro) | coberto |
| CA-05 | l. 318, l. 330 (primeira, última, tamanho) | coberto |
| CA-06 | l. 385 (cartão e tabela), l. 406 (botões da tela) | coberto |
| CA-07 | l. 419 (cartões), l. 440 (lista), l. 452 (troca de página) | coberto |
| CA-08 | l. 470, l. 488 (sem filtro) | coberto |
| CA-09 | l. 500, l. 520 (acionamento repetido) | coberto |
| CA-10 | l. 536, l. 547, l. 562 | coberto |
| CA-11 | l. 600 (carregando, erro, vazia e pronta) | coberto |
| CA-12 | l. 662 (1280, 1101, 1100, 760 e 375px), l. 678 (carregando) | coberto |
| CA-13 | l. 274 | coberto |
| CA-14 | l. 734, nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 14 critérios têm teste com asserção relevante. |
| 2. Estados | atende | Carregando, vazio, erro e desabilitado exercitados, nos produtos e na reposição. Detalhes de "Suposições" sem teste em A-03. |
| 3. Entradas e saídas | atende | A tela não tem entradas nem saídas. As consultas ao serviço são comparadas por inteiro. |
| 4. Qualidade das asserções | atende | Valores exatos. Respostas fora de ordem são testadas com a antiga resolvendo e rejeitando (l. 359). |
| 5. Comportamento, não implementação | atende | Exceção pontual em A-04. |
| 6. Isolamento | atende | `ProdutosService` e `AvisoService` por dublês; tema e janela restaurados após cada teste. |
| 7. Acessibilidade | atende | Nomes acessíveis, lista e itens, `aria-busy`, ordem de foco completa (l. 634) e foco visível dos botões da tela (l. 775). |
| 8. Legibilidade | atende | Os nomes citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-card`, `mat-paginator` e botões do Material, como na spec. Sem `::ng-deep` nem classe interna no componente. |
| 10. Cores do mockup | atende | Peças próprias da tela testadas nos dois temas; as demais, na origem. Ver A-02. |
| 11. Execução | atende | Sem falha, teste ignorado ou instabilidade observada. |

## Conferência de cores

Não há cor fixa em `tela-produtos.ts`, `.html` ou `.scss`. O valor esperado dos testes vem de `paleta.ts`.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-------------------------------|-------------|------------------------|----------|
| Título do cartão de reposição | #1E2A2A / #E6EFED | igual | l. 734 | ok |
| "Gerar ordem de compra", fundo e texto, repouso e hover | #E8A33D e #1E2A2A | igual | l. 734 | ok |
| "Gerar ordem de compra" desabilitado | mesmas cores, opacidade .45 | igual | l. 750 | ok |
| "+ Cadastrar produto", fundo em repouso / em hover | #0F5C5C / #0A4242 (nos dois temas) | igual | l. 762 | ok |
| "+ Cadastrar produto", texto | #FFFFFF | igual | l. 762 (repouso) | ok |
| Contorno de foco dos dois botões, 2px | #0F5C5C / #7CC9C0 | igual | l. 775 | ok |
| Cartões da tela, fundo | #FFFFFF / #0E2828 | igual | l. 799 (carregando, erro, vazio e lista) | ok |
| Cartões da tela, borda | #E2DED5 / #274746 | igual | l. 799 | ok |
| Cartão, sombra e borda inferior do topo | `--sombra-cartao`; #E2DED5 / #274746 | não medida nesta tela | `tema-global.spec.ts`, "COR: cartão" | ok, coberta no tema |
| Paginador: fundo, textos, botões e seletor de itens | #FFFFFF / #0E2828 (fundo) e demais tokens das decisões | não medida nesta tela | `tema-global.spec.ts` (fundo) e `tabela-pedidos.spec.ts` (demais) | correta pelo código, mesmos estilos globais (A-02) |
| Cabeçalho, seletor, chips, cartão de produto, tabelas, skeleton e mensagem de estado | conforme as specs próprias | não medida nesta tela | testes `COR:` de cada componente | ok, cobertos na origem |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `tela-produtos.html`, l. 56-57 | O rótulo "Limpar filtros" não é traduzível. O `i18n-rotuloAcao` está sobre um binding com expressão, e o Angular o ignora sem avisar. No código compilado, "Tentar de novo" e "Nenhum produto encontrado" passam por `$localize`, mas "Limpar filtros" fica como texto literal. As decisões do projeto exigem marcação em todo texto visível. | Marcar o texto por um meio que funcione com valor condicional, como já é feito em `tabela-pedidos`, e retirar o atributo sem efeito. |
| A-02 | Baixa | `tela-produtos.spec.ts`, l. 799 | O paginador é usado diretamente por esta tela, e "Suposições" define seu fundo de superfície, mas nenhum teste `COR:` daqui o mede. | Acrescentar teste `COR:` do paginador nesta tela, ao menos fundo e texto do intervalo, nos dois temas. |
| A-03 | Baixa | `tela-produtos.spec.ts`, l. 419, 452, 576, 688 e 698 | Detalhes de "Suposições" sem teste: "Mostrando 0 de 0" na primeira carga; último total mantido durante a recarga; 16px acima do paginador; corpo da reposição sem padding no erro e no vazio, e com padding padrão no carregamento. Pelo código, estão implementados. | Incluir essas verificações nos testes de estado e de espaçamento existentes. |
| A-04 | Baixa | `tela-produtos.spec.ts`, l. 147-149, 527-528 e 569-570 | Os testes de acionamento repetido emitem `acao` pela instância do componente filho, não pela interface. | Acionar o próprio botão duas vezes antes da atualização da tela. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- **Foco após "Tentar de novo" e "Limpar filtros":** o botão acionado sai da tela quando a carga começa, e a spec não diz para onde vai o foco. Conclusão pela leitura do código, não testada. Convém decidir para o projeto todo, pois a mesma mensagem de estado é usada em outras telas.
- **Rota:** `app.routes.ts` ainda está vazio, então a tela não foi conferida dentro da aplicação, só nos testes.
