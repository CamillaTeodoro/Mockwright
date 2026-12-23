# Spec: Tabela de pedidos

**Status:** concluído
**Seletor:** `app-tabela-pedidos`
**Local:** `projeto/src/app/features/pedidos/tabela-pedidos/`
**Referência no mockup:** tabela e `.paginacao` da tela Pedidos
**Base:** Angular Material `mat-table` com `matSort`, `mat-checkbox`, `mat-menu`, `mat-icon-button`, `matTooltip` e `mat-paginator`

## Propósito

Lista uma página de pedidos com seleção de linhas, ordenação, menu de ações por linha e paginação. Não busca dados: recebe a página e emite as mudanças.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| pedidos | `Pedido[]` | sim | — | Linhas da página atual |
| total | `number` | sim | — | Total de registros após os filtros |
| pagina | `number` | sim | — | Índice da página (começa em 0) |
| tamanho | `number` | sim | — | Itens por página |
| ordenacao | `OrdenacaoPedidos` | sim | — | Ordenação atual |
| estado | `EstadoCarga` | sim | — | carregando, pronto ou erro |
| selecionados | `model<number[]>` | não | `[]` | Números dos pedidos selecionados (two-way) |
| colunasVisiveis | `ColunaOpcionalPedido[]` | não | `['itens','pagamento','situacao']` | Colunas opcionais exibidas |
| filtrosAtivos | `boolean` | não | `false` | Se há filtro diferente do padrão (define a ação do estado vazio) |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| selecionadosChange | `number[]` | (do `model`) seleção alterada |
| ordenacaoAlterada | `OrdenacaoPedidos` | Clique em cabeçalho ordenável |
| paginaAlterada | `{ pagina: number; tamanho: number }` | Mudança de página ou de itens por página (ao mudar o tamanho, `pagina` é 0) |
| acaoLinha | `{ acao: 'imprimir-etiqueta' \| 'cancelar'; pedido: Pedido }` | Escolha no menu "Mais ações" |
| tentarNovamente | `void` | Botão do estado de erro |
| limparFiltros | `void` | Botão do estado vazio |

## Colunas

Ordem: seleção, Pedido, Cliente, Data, Itens*, Pagamento*, Situação*, Total, ações (* opcionais, conforme `colunasVisiveis`).

- Seleção: caixa por linha (nome acessível "Selecionar pedido 10482"); no cabeçalho, "Selecionar todos" marca ou desmarca todas as linhas da página; fica indeterminada com seleção parcial.
- Pedido: link "#10482" para `/pedidos/10482` (`routerLink`), em `--cor-primaria-texto`.
- Cliente: texto truncado (`celula-truncada`, largura máxima 260px) com `matTooltip` do nome completo.
- Data: `dd/MM/yyyy HH:mm`.
- Itens: número. Pagamento: texto. Situação: `app-etiqueta` com rótulo e tom de `core/modelos/rotulos.ts`.
- Total: moeda, alinhado à direita (`num`).
- Ações: botão de ícone `more_horiz`, nome acessível "Mais ações do pedido 10482", abre `mat-menu` com "Ver pedido" (link para `/pedidos/<numero>`), "Imprimir etiqueta" e "Cancelar pedido" (este desabilitado quando a situação é `entregue` ou `cancelado`).
- Ordenáveis: Pedido (`numero`), Cliente, Data e Total. `matSort` reflete `ordenacao`, com `disableClear` (alterna só entre crescente e decrescente). A ordenação não é feita pelo componente.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | `estado="pronto"` com linhas | Tabela com o estilo global do projeto; linha selecionada com fundo `--cor-primaria-clara`; hover `--cor-superficie-suave`. Abaixo, `mat-paginator` (`length`=total, `pageIndex`=pagina, `pageSize`=tamanho, opções 7, 25 e 50, botões de primeira e última página), com borda superior `--cor-borda` |
| Carregando | `estado="carregando"` | Cabeçalho da tabela mantido; no corpo, `tamanho` linhas (no máximo 10) de `app-skeleton` em linha; região com `aria-busy="true"`; paginador desabilitado |
| Vazio | `estado="pronto"` sem linhas | Cabeçalho mantido; `app-mensagem-estado` tipo `vazio`: "Nenhum pedido encontrado", com botão "Limpar filtros" só se `filtrosAtivos`; sem paginador |
| Erro | `estado="erro"` | Cabeçalho mantido; `app-mensagem-estado` tipo `erro`: "Não foi possível carregar." + "Tentar de novo"; sem paginador |
| Desabilitado | não se aplica (só o item "Cancelar pedido" do menu, como descrito) | — |

## Interação e acessibilidade

Tabela com nome acessível "Pedidos". Cabeçalhos ordenáveis operáveis por teclado, com `aria-sort`. Caixas, links, botão de ações e paginador alcançáveis por Tab na ordem visual. Foco visível com `--cor-foco`. Paginador em pt-BR (`PaginadorIntl` de `core/i18n`, fornecido globalmente).

## Responsividade

Até 760px a tabela mantém as colunas e rola na horizontal dentro do contêiner (`overflow-x: auto`); sem colunas fixas.

## Dependências

`MatTableModule`, `MatSortModule`, `MatCheckboxModule`, `MatMenuModule`, `MatButtonModule`, `MatIconModule`, `MatTooltipModule`, `MatPaginatorModule`, `RouterLink`, `app-etiqueta`, `app-skeleton`, `app-mensagem-estado`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Dados 7 pedidos e `estado="pronto"`, então 7 linhas aparecem com número, cliente, data e hora, itens, pagamento, situação e total formatados como no mockup ("22/12/2026 09:14", "R$ 3.214,90").
- **CA-02:** O número do pedido é um link para `/pedidos/<numero>`.
- **CA-03:** Quando o usuário marca a caixa de uma linha, então `selecionados` passa a conter o número e a linha fica marcada como selecionada.
- **CA-04:** Quando o usuário marca "Selecionar todos", então `selecionados` contém todos os números da página; desmarcando, fica vazio.
- **CA-05:** Com parte das linhas selecionadas, então "Selecionar todos" está indeterminada.
- **CA-06:** Dada `ordenacao` data decrescente, então o cabeçalho Data tem `aria-sort="descending"`; quando o usuário clica em "Cliente", então `ordenacaoAlterada` é emitido com `{ coluna: 'cliente', direcao: 'asc' }`; clicando de novo na mesma coluna já crescente, emite `desc`.
- **CA-07:** Quando o usuário vai para a próxima página, então `paginaAlterada` é emitido com `pagina` + 1 e o mesmo tamanho; ao escolher 25 por página, com `{ pagina: 0, tamanho: 25 }`.
- **CA-08:** Dada `colunasVisiveis=['situacao']`, então as colunas Itens e Pagamento não são renderizadas.
- **CA-09:** Quando o usuário abre "Mais ações" e escolhe "Imprimir etiqueta" ou "Cancelar pedido", então `acaoLinha` é emitido com a ação e o pedido; "Ver pedido" é um link para `/pedidos/<numero>`.
- **CA-10:** Para pedido `entregue` ou `cancelado`, então "Cancelar pedido" está desabilitado.
- **CA-11:** Dado `estado="carregando"`, então há skeletons no corpo, `aria-busy="true"` e nenhuma linha de dados.
- **CA-12:** Dado `estado="pronto"` sem linhas e `filtrosAtivos=true`, então aparece "Nenhum pedido encontrado" e o botão "Limpar filtros", que emite `limparFiltros`; com `filtrosAtivos=false`, não há botão.
- **CA-13:** Dado `estado="erro"`, então aparece "Não foi possível carregar." e "Tentar de novo" emite `tentarNovamente`.
- **CA-14:** Com o `MatPaginatorIntl` do projeto fornecido, o paginador mostra "Mostrando 1 a 7 de 1.248" para página 0, tamanho 7 e total 1248.
- **CA-15:** `COR:` cabeçalho (fundo `--cor-superficie-suave`, texto `--cor-texto-suave`), célula (`--cor-texto`), borda de linha (`--cor-borda`), linha selecionada (`--cor-primaria-clara`), link (`--cor-primaria-texto`), nos dois temas.

## Fora de escopo

Ordenar, filtrar ou paginar os dados; manter seleção entre páginas; páginas numeradas; colunas fixas.

## Suposições

- "Selecionar todos" fica desabilitada quando não há linhas exibidas (carregando, vazio e erro), com a opacidade .45 do projeto.
- Nos estados carregando e erro, os pedidos recebidos não são exibidos. Na carga, cada linha do corpo tem um skeleton que ocupa todas as colunas; `tamanho` zero, negativo ou inválido não gera linha.
- "Selecionar todos" substitui a seleção pelos números da página (números de fora dela são descartados); desmarcar esvazia a seleção.
- As mensagens de vazio e erro ficam abaixo da tabela, fora do contêiner de rolagem horizontal, para aparecerem inteiras no celular.
- A coluna de ações não tem título.
- Os cabeçalhos ordenáveis continuam ativos sem linhas. O `matSort` mostra a coluna clicada de imediato; a tela deve devolver a nova `ordenacao`.
- As células não forçam uma linha só (exceto o cliente): como no mockup, o texto pode quebrar antes de a tabela rolar.
- A camada da caixa de seleção foi reduzida para 20px (o alvo de toque continua com 48px), para o cabeçalho ficar com 41px e a linha com 57px, como no mockup.
- O sublinhado que o `matSort` acrescenta no foco por teclado foi desligado (`--mat-focus-indicator-fallback-border-style: none`); vale só o contorno global. A seta que o Material mostra, esmaecida, no hover ou foco de coluna não ordenada foi mantida (mesma cor `--cor-primaria-texto`).
- "Cancelar pedido" desabilitado usa a opacidade .45 do projeto, no lugar da .38 do Material.
- O seletor "Itens por página" do paginador é um campo: no foco de teclado vale o foco de campo das decisões do projeto (borda `--cor-primaria-texto` e contorno de 2px `--cor-primaria-clara`), e não o contorno `--cor-foco`; os botões do paginador usam `--cor-foco`.
