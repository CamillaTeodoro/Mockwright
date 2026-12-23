# Spec: Tela Produtos

**Status:** concluído
**Seletor:** `app-tela-produtos`
**Local:** `projeto/src/app/features/produtos/tela-produtos/`
**Referência no mockup:** `#produtos`
**Base:** composição de componentes do projeto, com `mat-card`, `mat-paginator` e botões do Material

## Propósito

Mostra os produtos em cartões ou em lista, com filtro por categoria e paginação, e a tabela de reposição pendente.

## Entradas

Nenhuma (componente de rota).

## Saídas (eventos)

Nenhuma.

## Comportamento

- Ao iniciar, em paralelo: `ProdutosService.categorias()`, `ProdutosService.listar(consulta)` e `ProdutosService.reposicaoPendente()`. Produtos e reposição têm estados de carga independentes.
- Consulta inicial: `pagina` 0, `tamanho` 8, `filtro` `'todos'`. A cada mudança, `listar` é chamado de novo; só o resultado mais recente é usado.
- Cabeçalho: trilha "Operação / Produtos"; título "Produtos"; subtítulo, só com dados carregados: "<total> produtos cadastrados" ("1 produto cadastrado"); ações: `app-seletor-segmentado` (opções `cartoes` "Cartões" e `lista` "Lista"; inicial `cartoes`; nome acessível "Modo de exibição") e "+ Cadastrar produto" (primário; aviso "Funcionalidade em breve.").
- `app-chips-filtro` (nome acessível "Filtrar por categoria"; 16px abaixo): "Todos" (`todos`), uma opção por categoria devolvida pelo serviço (valor = nome), "Em falta" (`em-falta`). Mudar o chip: página 0. Se `categorias()` falhar, só "Todos" e "Em falta" aparecem.
- Visão Cartões: grade de 4 colunas (16px) com um `app-cartao-produto` por produto. Visão Lista: cartão sem padding com `app-tabela-produtos`.
- Abaixo da visão, `mat-paginator` (`length` = total; botões de primeira e última página). Cartões: opções 8, 16 e 32. Lista: opções 25 e 50. Trocar de visão: página 0 e tamanho padrão da visão (8 ou 25).
- `editar`, `repor`, "+ Cadastrar produto" e "Gerar ordem de compra": aviso "Funcionalidade em breve.".
- 16px abaixo: cartão "Produtos com reposição pendente" (`h2`), com botão destaque "Gerar ordem de compra" no topo e `app-tabela-reposicao` sem padding lateral.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | dados carregados | Como descrito |
| Carregando (produtos) | `listar` pendente | Cartões: 8 cartões com `app-skeleton` (bloco 4:3, 3 linhas). Lista: cartão com 8 linhas de `app-skeleton`. Região com `aria-busy="true"`; paginador desabilitado; sem subtítulo |
| Vazio (produtos) | página sem produtos | No lugar da visão: cartão com `app-mensagem-estado` tipo `vazio` "Nenhum produto encontrado", com botão "Limpar filtros" se o filtro não for `todos` (volta a `todos`); sem paginador |
| Erro (produtos) | `listar` rejeita | No lugar da visão: cartão com `app-mensagem-estado` tipo `erro` "Não foi possível carregar." + "Tentar de novo"; chips permanecem; sem paginador |
| Carregando (reposição) | `reposicaoPendente` pendente | Título do cartão normal; corpo com 3 linhas de `app-skeleton` |
| Erro (reposição) | `reposicaoPendente` rejeita | Corpo com `app-mensagem-estado` tipo `erro` + "Tentar de novo" |
| Vazio (reposição) | lista vazia | Tratado por `app-tabela-reposicao` |
| Desabilitado | "Gerar ordem de compra" fica desabilitado enquanto a reposição carrega, falha ou está vazia | — |

## Interação e acessibilidade

Ordem de foco: seletor de visão, "+ Cadastrar produto", chips, produtos, paginador, "Gerar ordem de compra". A grade de cartões é uma lista (`role="list"`, cada cartão em `role="listitem"`) com nome acessível "Produtos".

## Responsividade

Grade de cartões: 4 colunas acima de 1100px; 2 colunas até 1100px (inclusive no celular, como no mockup). Tabelas rolam na horizontal até 760px.

## Dependências

`MatCardModule`, `MatButtonModule`, `MatPaginatorModule`, `app-cabecalho-pagina`, `app-seletor-segmentado`, `app-chips-filtro`, `app-cartao-produto`, `app-tabela-produtos`, `app-tabela-reposicao`, `app-skeleton`, `app-mensagem-estado`, `ProdutosService`, `AvisoService`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Ao abrir, então `listar` é chamado com página 0, tamanho 8 e filtro `todos`, e aparecem os cartões devolvidos e o subtítulo "328 produtos cadastrados".
- **CA-02:** Os chips são "Todos", as categorias do serviço na ordem recebida e "Em falta"; "Todos" começa ativo.
- **CA-03:** Quando o usuário escolhe "Bebidas", então `listar` é chamado com filtro "Bebidas" e página 0; com "Em falta", filtro `em-falta`.
- **CA-04:** Quando o usuário escolhe "Lista", então a tabela de produtos substitui a grade e `listar` é chamado com página 0 e tamanho 25; voltando a "Cartões", tamanho 8.
- **CA-05:** Quando o usuário avança a página no paginador, então `listar` é chamado com a nova página.
- **CA-06:** Quando um cartão ou a tabela emite `editar` ou `repor`, e quando o usuário clica em "+ Cadastrar produto" ou "Gerar ordem de compra", então o aviso "Funcionalidade em breve." é mostrado.
- **CA-07:** Enquanto `listar` está pendente, então há skeletons e `aria-busy="true"`.
- **CA-08:** Quando `listar` devolve vazio com filtro "Bebidas", então aparece "Nenhum produto encontrado" e "Limpar filtros", que volta o filtro a `todos`.
- **CA-09:** Quando `listar` rejeita, então aparece "Não foi possível carregar."; "Tentar de novo" repete a consulta; a tabela de reposição continua visível.
- **CA-10:** Dadas as 3 linhas de reposição, então o cartão "Produtos com reposição pendente" as mostra; quando `reposicaoPendente` rejeita, o cartão mostra o erro com "Tentar de novo" e a grade de produtos continua visível.
- **CA-11:** "Gerar ordem de compra" está desabilitado enquanto a reposição carrega, em erro ou vazia.
- **CA-12:** Em largura de 1100px ou menos, a grade tem 2 colunas.
- **CA-13:** Quando `categorias` rejeita, então só "Todos" e "Em falta" aparecem.
- **CA-14:** `COR:` título do cartão de reposição (`--cor-texto`), botão destaque (fundo `--cor-destaque`, texto `--cor-texto-sobre-destaque`), nos dois temas.

## Fora de escopo

Cadastro, edição, reposição, ordem de compra, busca de produtos, ordenação.

## Suposições

- O total do subtítulo é o `total` da última resposta de `listar`, o mesmo do paginador: com um chip ativo, conta só os produtos do filtro, e na página vazia mostra "0 produtos cadastrados".
- Na falha ou no vazio dos produtos o paginador sai da tela. Enquanto carrega, fica visível e desabilitado, com o último total conhecido ("Mostrando 0 de 0" na primeira carga).
- O paginador fica solto na tela, fora de cartão, com o fundo de superfície do tema e 16px acima.
- "Tentar de novo" (produtos ou reposição) é ignorado enquanto a chamada correspondente está pendente.
- "Sem padding lateral" nas tabelas: o corpo do cartão fica sem padding nos quatro lados (como no mockup), também no vazio e no erro da reposição; no carregamento vale o padding padrão. O corpo da reposição tem `aria-busy="true"` enquanto carrega.
- Trocar de visão mantém o filtro escolhido. Sem categorias ainda carregadas, os chips são só "Todos" e "Em falta".
