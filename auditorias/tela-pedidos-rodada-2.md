# Auditoria: tela-pedidos — rodada 2

**Spec:** `specs/tela-pedidos.md`
**Veredito:** aprovado

Os três achados da rodada 1 foram resolvidos. Não há achados novos.

## Execução

- Testes: 55/55, ignorados: 0. Foram 5 execuções da suíte do componente, todas com 55/55.
- Cobertura: linhas 100%, ramos 97,72% (mínimo: 80%). O único ramo descoberto é o da l. 53 de `tela-pedidos.ts`, a linha da declaração da classe.
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc` com `tsconfig.spec.json`)
- Não executados: suíte completa do projeto e `ng build`, que cabem ao fechamento da onda. Os testes `COR:` dos componentes filhos e do tema global foram localizados no código, mas não rodados nesta rodada.

## Matriz de critérios de aceite

As linhas são de `tela-pedidos.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 190 (consulta exata, linhas, total e tamanho), l. 201 (colunas iniciais) | coberto |
| CA-02 | l. 209, l. 215 (outros períodos e singular), l. 231 (trilha e título) | coberto |
| CA-03 | l. 240, l. 256 (mudança da entrada), l. 274 (indefinida e vazia), l. 313 (rota real, busca repetida) | coberto |
| CA-04 | l. 342 | coberto |
| CA-05 | l. 361 (ordenação), l. 379 (página e tamanho) | coberto |
| CA-06 | l. 500 | coberto |
| CA-07 | l. 511 | coberto |
| CA-08 | l. 537, l. 556 (contagem devolvida pelo serviço) | coberto |
| CA-09 | l. 569 (lista vazia, com recarga), l. 583 (rejeição) | coberto |
| CA-10 | l. 601, l. 621 (retorno do foco) | coberto |
| CA-11 | l. 720, l. 728, l. 742 | coberto |
| CA-12 | l. 480 | coberto |
| CA-13 | l. 396 (respostas fora de ordem), l. 413 (falha antiga) | coberto |
| CA-14 | l. 751 | coberto |
| CA-15 | l. 767 | coberto |
| CA-16 | l. 840, nos dois temas | coberto |
| CA-17 | l. 672, l. 691 (total 0), l. 706 (fora do cancelamento) | coberto |
| Suposição: cancelamento pendente | l. 642 (lote e linha ignorados; volta a funcionar após sucesso e após falha) | coberto |
| Suposição: busca aparada ou só com espaços | l. 291, l. 305 | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 17 critérios e as suposições novas de comportamento têm teste com asserção relevante. |
| 2. Estados | atende | Carregando (l. 429), vazio sem e com filtro (l. 446 e 458) e erro (l. 480). |
| 3. Entradas e saídas | atende | `busca` testada ao abrir, ao mudar, vazia, indefinida, só com espaços, com espaços nas pontas e pela rota. |
| 4. Qualidade das asserções | atende | Consultas comparadas por inteiro; textos e contagens exatos. |
| 5. Comportamento, não implementação | atende | Nenhum acesso a membro privado ou protegido da tela. |
| 6. Isolamento | atende | `PedidosService` e `AvisoService` por dublês; tema e janela restaurados; resultado estável em 5 execuções. |
| 7. Acessibilidade | atende | Ordem de foco (l. 777) e retorno do foco ao voltar do modal, no lote (l. 511) e pela linha com teclado (l. 621). |
| 8. Legibilidade | atende | Os nomes citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-card`, botões do Material e `abrirModalConfirmacao`, como na spec. |
| 10. Cores do mockup | atende | Peças próprias da tela testadas nos dois temas, com o valor esperado vindo de `src/testing/paleta.ts`. |
| 11. Execução | atende | Sem falha, sem teste ignorado, cobertura acima do mínimo. |

## Conferência de cores

Não há cor fixa em `tela-pedidos.ts`, `.html` ou `.scss`.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste (linha) | Situação |
|----------------|-------------------------------|-------------|---------------|----------|
| Cartão, fundo | `--cor-superficie` #FFFFFF / #0E2828 | igual | 840 | ok |
| Cartão, borda | `--cor-borda` #E2DED5 / #274746 | igual | 840 | ok |
| Cartão, sombra | `--sombra-cartao` | não medida nesta tela | `tema-global.spec.ts:179` | ok pelo código, coberta no tema |
| "Importar planilha", repouso (fundo, borda, texto) | `--cor-superficie`, `--cor-borda`, `--cor-texto` | igual | 876 | ok |
| "Importar planilha", hover (borda e texto) | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | 876 | ok |
| "+ Novo pedido", fundo (repouso / hover) | #0F5C5C / #0A4242 nos dois temas | igual | 892 | ok |
| "+ Novo pedido", texto (repouso e hover) | #FFFFFF | igual | 892 | ok |
| Contorno de foco dos dois botões | `--cor-foco` #0F5C5C / #7CC9C0, 2px | igual | 849 | ok |
| Camada de estado do Material nos dois botões (hover e foco) | sem cor (opacidade 0) | igual | 849 | ok |
| Cabeçalho, filtros, barra de seleção, tabela e modal | conforme as specs próprias | não medida nesta tela | testes `COR:` de cada componente | cobertos na origem |

## Achados

Nenhum.

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 | sim | O teste da l. 849 verifica o contorno de foco por teclado e a camada de estado sem cor, no hover e no foco, nos dois botões e nos dois temas. |
| A-02 | sim | O teste da l. 569 agora confere que `listar` é chamado de novo com a consulta atual. |
| A-03 | sim | O comentário incorreto saiu e o teste do cartão (l. 824) passou a se chamar "Comportamento (cartão)". |

As duas observações da rodada 1 sobre a spec (cancelamento pendente e busca só com espaços) foram registradas em "Suposições", implementadas e testadas.

## Observações sobre a spec

- **Cancelamento pendente sem retorno visual:** pela suposição registrada, um segundo pedido de cancelamento é ignorado enquanto o primeiro está pendente. Os botões continuam com aparência ativa e nada informa o motivo. O código segue a spec, então não é achado. Convém o usuário confirmar esse comportamento no encerramento.
