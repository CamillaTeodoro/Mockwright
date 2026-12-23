# Spec: Diálogo de adicionar item

**Status:** concluído
**Seletor:** `app-dialogo-adicionar-item`
**Local:** `projeto/src/app/features/novo-pedido/dialogo-adicionar-item/`
**Referência no mockup:** botão "+ Adicionar item" (o diálogo não está desenhado; definido na fase 2 com o visual do modal do mockup)
**Base:** Angular Material `MatDialog` com `mat-form-field`, `mat-select`, `matInput` e botões do Material

## Propósito

Escolhe um produto e uma quantidade para incluir no pedido.

## Entradas

Sem entradas: recebe `{ produtos: Produto[] }` por `MAT_DIALOG_DATA`. A pasta exporta `abrirDialogoAdicionarItem(dialog: MatDialog, produtos: Produto[]): Promise<ItemPedido | null>` (resolve `null` em qualquer fechamento sem adicionar).

## Saídas (eventos)

Nenhuma. Resultado do diálogo: `ItemPedido` (`sku`, `nome`, `quantidade`, `precoUnitario` = `preco` do produto) ou nada.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | aberto | Diálogo de largura `min(440px, 92vw)` com título "Adicionar item" (16px/700). Campos em coluna, rótulo acima: Produto * (seleção, placeholder "Selecione um produto"; cada opção mostra "<nome> — <preço em moeda>") e Quantidade * (numérico, inicial 1, `min=1`, `step=1`). Rodapé com borda superior `--cor-borda`: "Voltar" (secundário) e "Adicionar" (primário), à direita |
| Erro | campo inválido e tocado, ou clique em "Adicionar" com formulário inválido (marca todos como tocados) | Produto: "Selecione um produto."; Quantidade vazia, não inteira ou menor que 1: "Informe um número inteiro maior que zero." O diálogo não fecha |
| Vazio | `produtos` vazia | A seleção abre com a opção desabilitada "Nenhum produto disponível" |
| Carregando | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

`role="dialog"`, rotulado pelo título. Fecha com Esc e clique fora (sem adicionar). Foco preso; foco inicial no campo Produto; devolve o foco ao botão que abriu. Enter no campo Quantidade equivale a "Adicionar".

## Responsividade

Largura de 92% da tela abaixo de 478px.

## Dependências

`MatDialogModule`, `MatFormFieldModule`, `MatSelectModule`, `MatInputModule`, `MatButtonModule`, `ReactiveFormsModule`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Dados 3 produtos, quando aberto, então o diálogo tem o nome "Adicionar item", a seleção lista os 3 produtos com nome e preço, e a quantidade começa em 1.
- **CA-02:** Quando o usuário escolhe um produto, informa 24 e clica em "Adicionar", então o diálogo fecha com `{ sku, nome, quantidade: 24, precoUnitario }` do produto.
- **CA-03:** Quando o usuário clica em "Adicionar" sem escolher produto, então aparece "Selecione um produto." e o diálogo continua aberto.
- **CA-04:** Quando a quantidade é 0, 1,5 ou vazia, então aparece "Informe um número inteiro maior que zero." e o diálogo não fecha.
- **CA-05:** Quando o usuário clica em "Voltar", pressiona Esc ou clica fora, então `abrirDialogoAdicionarItem` resolve `null`.
- **CA-06:** Ao abrir, o foco está no campo Produto.
- **CA-07:** `COR:` superfície do diálogo, título (`--cor-texto`), borda do rodapé (`--cor-borda`), botão primário (fundo `--cor-primaria`, texto branco), mensagem de erro (`--cor-erro-texto`), nos dois temas.

## Fora de escopo

Busca de produtos, verificação de estoque, somar com item já existente (feito pela tela).

## Suposições

- Medidas não definidas na spec seguem o modal do mockup: 22px no corpo e nas laterais do título, rodapé com 14px 22px. Entre os campos, 16px; entre rótulo e campo, 6px; rótulo em 13px/600.
- O asterisco usa `--cor-erro-texto`, fica fora do nome acessível (`aria-hidden`) e a obrigatoriedade é anunciada por `aria-required` / `required` nos controles.
- Clicar no rótulo "Produto" não foca o campo (o `mat-select` não é um controle nativo e a spec não pede o comportamento); o rótulo está associado por `aria-labelledby`.
- Pressionar o mouse em "Voltar" não tira o foco do campo atual: sem isso, o erro que aparece ao sair do campo aumentaria o diálogo e deslocaria o botão durante o clique.
- A opção desabilitada "Nenhum produto disponível" usa texto `--cor-texto` com a opacidade padrão do Material: as decisões não definem a opacidade de uma opção de seleção desabilitada.
