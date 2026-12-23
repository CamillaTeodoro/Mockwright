# Spec: Tela Pedidos

**Status:** concluído
**Seletor:** `app-tela-pedidos`
**Local:** `projeto/src/app/features/pedidos/tela-pedidos/`
**Referência no mockup:** `#pedidos`
**Base:** composição de componentes do projeto dentro de `mat-card`, com botões do Material e `MatDialog` (via `abrirModalConfirmacao`)

## Propósito

Lista os pedidos com filtros, ordenação e paginação feitos pelo serviço, seleção em lote e cancelamento.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| busca | `string \| undefined` | não | `undefined` | Parâmetro de consulta `?busca=` (ligado por `withComponentInputBinding`) |

## Saídas (eventos)

Nenhuma.

## Comportamento

- Estado da consulta: `pagina` 0, `tamanho` 7, `ORDENACAO_PEDIDOS_PADRAO`, `FILTROS_PEDIDOS_PADRAO`; colunas visíveis: as 3 opcionais.
- Sempre que a consulta muda (e ao iniciar), chama `PedidosService.listar(consulta)`. Só o resultado da chamada mais recente é usado.
- Entrada `busca` com texto (ao abrir ou ao mudar): `filtros.busca` recebe o valor, a página volta a 0 e, em seguida, o parâmetro é retirado da URL (`router.navigate` na mesma rota com `busca: null`, `queryParamsHandling: 'merge'` e `replaceUrl: true`), para que repetir a mesma busca global funcione de novo. Entrada `undefined` ou vazia não altera os filtros.
- `filtrosAlterados`: atualiza os filtros, página 0. `ordenacaoAlterada`: atualiza a ordenação, página 0. `paginaAlterada`: atualiza página e tamanho. `limparFiltros`: filtros padrão, página 0. Qualquer uma dessas mudanças limpa a seleção.
- `filtrosAtivos` = filtros diferentes de `FILTROS_PEDIDOS_PADRAO`.
- Cabeçalho: trilha "Operação / Pedidos"; título "Pedidos"; subtítulo, só com dados carregados: "<total> pedidos" (singular "1 pedido") + " nos últimos 30 dias" | " nos últimos 7 dias" | " neste ano", conforme o período; ações: "Importar planilha" (secundário, aviso "Funcionalidade em breve.") e "+ Novo pedido" (primário, link para `/pedidos/novo`).
- Um cartão, sem padding, com, em ordem: `app-barra-filtros-pedidos`, `app-barra-selecao` (`quantidade` = seleção) e `app-tabela-pedidos`.
- "Imprimir etiquetas", "Marcar como enviado" e a ação de linha `imprimir-etiqueta`: aviso "Funcionalidade em breve.".
- Cancelar (lote: "Cancelar pedidos"; linha: `cancelar` com o pedido): abre o modal de confirmação com título "Cancelar <n> pedidos?" ("Cancelar 1 pedido?" no singular), mensagem "Os clientes serão avisados por e-mail. Esta ação não pode ser desfeita." (singular: "O cliente será avisado por e-mail. Esta ação não pode ser desfeita.") e botão "Cancelar pedidos" / "Cancelar pedido". Confirmado: chama `PedidosService.cancelar(numeros)`; ao resolver, limpa a seleção, recarrega a página atual (se a recarga devolver zero linhas com `total` maior que 0, a consulta é refeita na última página válida: `ceil(total / tamanho) − 1`) e mostra o aviso de sucesso "<k> pedidos cancelados." ("1 pedido cancelado."), sendo k a quantidade devolvida; com k = 0, aviso neutro "Nenhum pedido pôde ser cancelado."; ao rejeitar, aviso de erro "Não foi possível cancelar os pedidos." e a seleção é mantida.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | página carregada | Como descrito |
| Carregando | `listar` pendente | Tabela com `estado="carregando"`; filtros continuam utilizáveis; sem subtítulo |
| Vazio | página sem linhas | Tabela em estado vazio (com "Limpar filtros" se houver filtro ativo); subtítulo "0 pedidos …" |
| Erro | `listar` rejeita | Tabela com `estado="erro"`; "Tentar de novo" repete a consulta; sem subtítulo |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Ordem de foco: ações do cabeçalho, filtros, barra de seleção (quando visível), tabela, paginador. Ao fechar o modal sem confirmar, o foco volta ao elemento que o abriu (padrão do diálogo). Após confirmar, o elemento de origem pode deixar de existir e nenhum destino de foco é exigido.

## Responsividade

Até 760px só a tabela rola na horizontal (comportamento de `app-tabela-pedidos`); filtros e barra de seleção quebram linha.

## Dependências

`MatCardModule`, `MatButtonModule`, `MatDialog`, `RouterLink`, `app-cabecalho-pagina`, `app-barra-filtros-pedidos`, `app-barra-selecao`, `app-tabela-pedidos`, `abrirModalConfirmacao`, `PedidosService`, `AvisoService`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Ao abrir, então `listar` é chamado com página 0, tamanho 7, data decrescente e filtros padrão, e a tabela recebe as linhas e o total devolvidos.
- **CA-02:** Com total 1.248 e período padrão, então o subtítulo é "1.248 pedidos nos últimos 30 dias".
- **CA-03:** Dado `busca="bela"`, então `listar` é chamado com `filtros.busca = 'bela'`, a barra de filtros mostra "bela" e o roteador é chamado para retirar `busca` da URL com `replaceUrl`; com `busca` indefinida, os filtros atuais não mudam.
- **CA-17:** Quando, após cancelar, a recarga devolve zero linhas com `total` 7 e tamanho 7 na página 1, então `listar` é chamado de novo com página 0.
- **CA-04:** Quando a barra de filtros emite novos filtros, então `listar` é chamado com eles e página 0, e a seleção é limpa.
- **CA-05:** Quando a tabela emite `ordenacaoAlterada` ou `paginaAlterada`, então `listar` é chamado com os novos valores e a seleção é limpa.
- **CA-06:** Com 2 pedidos selecionados, então a barra de seleção mostra "2 pedidos selecionados"; sem seleção, ela não aparece.
- **CA-07:** Quando o usuário clica em "Cancelar pedidos" com 2 selecionados, então o modal abre com "Cancelar 2 pedidos?"; ao voltar, `cancelar` não é chamado.
- **CA-08:** Quando o usuário confirma, então `cancelar` é chamado com os 2 números; ao resolver com 2, a seleção é limpa, `listar` é chamado de novo e o aviso "2 pedidos cancelados." é mostrado.
- **CA-09:** Quando `cancelar` resolve com lista vazia, então o aviso é "Nenhum pedido pôde ser cancelado."; quando rejeita, "Não foi possível cancelar os pedidos." e a seleção permanece.
- **CA-10:** Quando a tabela emite `acaoLinha` com `cancelar`, então o modal abre com "Cancelar 1 pedido?" e, confirmado, `cancelar` é chamado com o número da linha.
- **CA-11:** "Importar planilha", "Imprimir etiquetas", "Marcar como enviado" e a ação de linha "Imprimir etiqueta" mostram o aviso "Funcionalidade em breve.".
- **CA-12:** Quando `listar` rejeita, então a tabela recebe `estado="erro"`; "Tentar de novo" chama `listar` com a mesma consulta.
- **CA-13:** Quando duas consultas se sobrepõem, então só o resultado da mais recente é exibido.
- **CA-14:** Quando a barra de filtros emite `colunasAlteradas`, então a tabela recebe as novas colunas visíveis, sem nova consulta.
- **CA-15:** "+ Novo pedido" é um link para `/pedidos/novo`.
- **CA-16:** `COR:` fundo e borda do cartão (`--cor-superficie`, `--cor-borda`), nos dois temas.

## Fora de escopo

Importação, impressão, marcar como enviado, sincronizar filtros na URL (o parâmetro `?busca=` é só lido e retirado).

## Suposições

- O texto de busca recebido pela URL é uma mudança de filtros como as outras: além de voltar à página 0, limpa a seleção.
- A volta à última página válida vale só para a recarga feita após um cancelamento; em qualquer outra consulta, uma página sem linhas é exibida como estado vazio.
- No cancelamento pela linha, o modal é aberto na tarefa seguinte, depois que o menu fecha e devolve o foco ao botão "Mais ações"; sem isso, o foco se perderia ao fechar o modal (verificado em teste no navegador).
- O cartão recorta o conteúdo nos cantos (`overflow: hidden`), para o fundo do paginador não cobrir a borda arredondada.
- Enquanto uma chamada a `cancelar` está pendente, um novo pedido de cancelamento (em lote ou pela linha) é ignorado, sem abrir o modal; as demais ações continuam disponíveis.
- O texto de `busca` é aparado antes de virar filtro; só com espaços, é tratado como vazio (não altera os filtros nem a URL).
