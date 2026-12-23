# Spec: Tela Novo pedido

**Status:** concluído
**Seletor:** `app-tela-novo-pedido`
**Local:** `projeto/src/app/features/novo-pedido/tela-novo-pedido/`
**Referência no mockup:** `#novo-pedido`
**Base:** composição de componentes do projeto dentro de `mat-card`, com botões do Material e `MatDialog`

## Propósito

Cria um pedido: dados do cliente e da entrega, itens e confirmação.

## Entradas

Nenhuma (componente de rota).

## Saídas (eventos)

Nenhuma.

## Comportamento

- Ao iniciar, em paralelo: `ClientesService.listar()` e `ProdutosService.todos()`. O formulário é criado com `criarFormularioPedido(DATA_ATUAL())`. A lista de itens começa vazia.
- Cabeçalho: trilha "Operação / Pedidos / Novo pedido"; título "Novo pedido"; subtítulo "Preencha os dados do cliente e da entrega".
- `app-aviso-informativo`: "Pedidos confirmados até as 14h saem para entrega no mesmo dia." (16px abaixo).
- Um cartão com: topo "Dados do pedido" (`h2`); corpo com `app-formulario-pedido`; segundo topo "Itens" (`h2`, com borda superior) e botão secundário "+ Adicionar item"; `app-tabela-itens-pedido` (`desconto` = valor do controle quando válido, senão 0; `bloqueado` durante o envio); rodapé (padding 14px 18px, borda superior, botões à direita com 8px): "Cancelar" (texto; link para `/pedidos`, sem confirmação), "Salvar rascunho" (secundário; aviso "Funcionalidade em breve.") e "Confirmar pedido" (primário).
- "+ Adicionar item": `abrirDialogoAdicionarItem` com os produtos carregados. Se o SKU já está na lista, soma a quantidade; senão, acrescenta ao fim. Remove a mensagem de erro de itens.
- `quantidadeAlterada`: atualiza a quantidade do item.
- `remover`: abre o modal de confirmação com título "Remover item?", mensagem "<nome> será removido do pedido." e botão "Remover item"; confirmado, remove o item.
- "Confirmar pedido":
  1. Marca o formulário como tocado. Se o formulário é inválido: chama `focarPrimeiroInvalido()` e não envia. Se não há itens: mostra abaixo da tabela de itens "Adicione pelo menos um item." (`role="alert"`, `--cor-erro-texto`) e não envia (as duas verificações são feitas juntas).
  2. Válido: desabilita o formulário e os botões do rodapé e de adicionar item; "Confirmar pedido" mostra "Confirmando…"; chama `PedidosService.criar({ ...lerDadosPedido(formulario), itens })`.
  3. Sucesso: navega para `/pedidos` e mostra o aviso de sucesso "Pedido #<numero> confirmado." com a ação "Desfazer". "Desfazer" chama `PedidosService.desfazerCriacao(numero)`: ao resolver, aviso neutro "Pedido #<numero> desfeito."; ao rejeitar, aviso de erro "Não foi possível desfazer o pedido.".
  4. Falha: reabilita tudo, mantém os dados e mostra o aviso de erro "Não foi possível confirmar o pedido.".

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | clientes e produtos carregados | Como descrito |
| Carregando | cargas iniciais pendentes | Cabeçalho e aviso normais; cartão com título "Dados do pedido" e 6 linhas de `app-skeleton` no corpo; sem seção de itens nem rodapé; `aria-busy="true"` |
| Erro | alguma carga inicial rejeita | Cartão com `app-mensagem-estado` tipo `erro` "Não foi possível carregar." + "Tentar de novo" (repete as duas cargas) |
| Vazio | sem itens | Tratado por `app-tabela-itens-pedido` ("Nenhum item adicionado") |
| Desabilitado | durante o envio | Formulário, tabela de itens, "+ Adicionar item", "Salvar rascunho" e "Confirmar pedido" desabilitados; "Cancelar" continua ativo |

## Interação e acessibilidade

Ordem de foco: campos do formulário, "+ Adicionar item", itens, Cancelar, Salvar rascunho, Confirmar pedido. Um `h1` e dois `h2`. Ao fechar um modal sem confirmar, o foco volta ao elemento que o abriu; após confirmar a remoção de um item, nenhum destino de foco é exigido.

## Responsividade

A dos componentes internos; rodapé com quebra de linha quando os botões não cabem.

## Dependências

`MatCardModule`, `MatButtonModule`, `MatDialog`, `Router`, `RouterLink`, `app-cabecalho-pagina`, `app-aviso-informativo`, `app-formulario-pedido` (e `criarFormularioPedido`, `lerDadosPedido`), `app-tabela-itens-pedido`, `abrirDialogoAdicionarItem`, `abrirModalConfirmacao`, `app-skeleton`, `app-mensagem-estado`, `ClientesService`, `ProdutosService`, `PedidosService`, `AvisoService`, `DATA_ATUAL`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Com as cargas resolvidas, então aparecem o cabeçalho, o aviso, o formulário com os clientes, a seção "Itens" com "Nenhum item adicionado" e os 3 botões do rodapé.
- **CA-02:** Enquanto as cargas estão pendentes, então há skeletons e `aria-busy="true"`; se uma rejeita, aparece "Não foi possível carregar." e "Tentar de novo" repete as duas.
- **CA-03:** Quando o diálogo de adicionar item devolve um item, então ele aparece na tabela; devolvendo o mesmo SKU de novo, a quantidade é somada e não há linha duplicada.
- **CA-04:** Quando a tabela emite `quantidadeAlterada`, então o item passa a ter a nova quantidade.
- **CA-05:** Quando a tabela emite `remover`, então o modal abre com "Remover item?"; confirmado, o item sai da lista; ao voltar, permanece.
- **CA-06:** O desconto válido do formulário é repassado à tabela; inválido, a tabela recebe 0.
- **CA-07:** Quando o usuário clica em "Confirmar pedido" com o formulário inválido, então `criar` não é chamado e o foco vai para o primeiro campo inválido.
- **CA-08:** Quando o formulário é válido e não há itens, então aparece "Adicione pelo menos um item." com papel `alert` e `criar` não é chamado; ao adicionar um item, a mensagem some.
- **CA-09:** Com formulário válido e itens, quando o usuário confirma, então `criar` é chamado com os dados e os itens; enquanto pendente, o botão mostra "Confirmando…" e formulário e botões estão desabilitados.
- **CA-10:** Quando `criar` resolve com o pedido 10483, então o roteador navega para `/pedidos` e o aviso "Pedido #10483 confirmado." é mostrado com a ação "Desfazer".
- **CA-11:** Quando a ação "Desfazer" é acionada, então `desfazerCriacao(10483)` é chamado e, ao resolver, o aviso "Pedido #10483 desfeito." é mostrado; ao rejeitar, "Não foi possível desfazer o pedido.".
- **CA-12:** Quando `criar` rejeita, então o aviso "Não foi possível confirmar o pedido." é mostrado, os dados são mantidos e tudo é reabilitado.
- **CA-13:** "Cancelar" é um link para `/pedidos`; "Salvar rascunho" mostra o aviso "Funcionalidade em breve.".
- **CA-14:** `COR:` títulos de seção (`--cor-texto`), bordas do cartão, do segundo topo e do rodapé (`--cor-borda`), mensagem "Adicione pelo menos um item." (`--cor-erro-texto`), nos dois temas.

## Fora de escopo

Rascunho, edição de pedido existente, confirmação ao sair com dados preenchidos.

## Suposições

- No estado de erro, o cartão mostra só `app-mensagem-estado`, sem o topo "Dados do pedido"; cabeçalho da página e aviso informativo permanecem.
- O aviso de sucesso aparece logo após a criação, sem esperar a navegação para `/pedidos`. Se ela falhar ou for recusada, não é falha do envio: o aviso com "Desfazer" permanece e a tela é reabilitada, com os dados mantidos (uma nova confirmação criaria outro pedido).
- Se o usuário sair da tela por "Cancelar" (ou outro link) durante o envio, o resultado continua sendo tratado: sucesso leva a `/pedidos` com o aviso, e falha mostra o aviso de erro.
- A mensagem "Adicione pelo menos um item." só volta a aparecer numa nova tentativa de confirmar (remover o último item não a exibe).
- A mensagem de itens usa 12px, como as mensagens de erro do mockup, com padding 8px 18px 12px.

