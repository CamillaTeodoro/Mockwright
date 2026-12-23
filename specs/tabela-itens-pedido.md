# Spec: Tabela de itens do pedido

**Status:** concluído
**Seletor:** `app-tabela-itens-pedido`
**Local:** `projeto/src/app/features/novo-pedido/tabela-itens-pedido/`
**Referência no mockup:** Novo pedido, tabela sob "Itens"
**Base:** Angular Material `mat-table` (com linha de rodapé), `mat-form-field` + `matInput` numérico, `mat-icon-button`

## Propósito

Lista os itens do pedido com quantidade editável, subtotal por item e total com desconto.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| itens | `ItemPedido[]` | sim | — | Itens do pedido |
| desconto | `number` | sim | — | Percentual de desconto (0 a 30) aplicado ao total |
| bloqueado | `boolean` | não | `false` | Desabilita quantidade e remoção (durante o envio) |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| quantidadeAlterada | `{ sku: string; quantidade: number }` | No evento `change` do campo (Enter, setas ou saída do campo), quando o valor é um inteiro maior ou igual a 1 e diferente do atual. Não emite a cada tecla |
| remover | `ItemPedido` | Clique em "Remover item" |

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | há itens | Colunas: Produto (nome), Quantidade (campo numérico de 70px, texto à direita, `min=1`, `step=1`, nome acessível "Quantidade de <nome>"), Preço unitário (moeda), Subtotal (quantidade × preço, moeda), ação (botão de ícone `close`, nome acessível "Remover <nome>"). Colunas numéricas à direita. Linha de rodapé: "Total com desconto" em negrito, alinhado à direita ocupando as 3 primeiras colunas, e o total em negrito na coluna Subtotal |
| Erro | quantidade vazia, não inteira ou menor que 1, enquanto o campo está em foco | Campo com borda `--cor-erro`, `aria-invalid="true"` e, abaixo dele, a mensagem "Informe um inteiro maior que zero." (12px, `--cor-erro-texto`, ligada por `aria-describedby`); nada é emitido; subtotal e total continuam com a última quantidade válida. Ao sair do campo com valor inválido, o campo volta a mostrar a última quantidade válida e o erro some |
| Vazio | sem itens | `app-mensagem-estado` tipo `vazio`: "Nenhum item adicionado", sem cabeçalho nem rodapé |
| Desabilitado | `bloqueado=true` | Campos de quantidade e botões de remover desabilitados |
| Carregando | não se aplica | — |

Total com desconto = soma dos subtotais × (1 − `desconto`/100), arredondado a 2 casas. Ex.: 1.413,60 + 454,80 com 5% = R$ 1.774,98.

## Interação e acessibilidade

Tabela com nome acessível "Itens do pedido". Ordem de foco por linha: quantidade, remover. O total fica em elemento com `aria-live="polite"`.

## Responsividade

Até 760px rola na horizontal dentro do contêiner.

## Dependências

`MatTableModule`, `MatFormFieldModule`, `MatInputModule`, `MatButtonModule`, `MatIconModule`, `app-mensagem-estado`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Dados os 2 itens do mockup (24 × R$ 58,90 e 120 × R$ 3,79) e `desconto=5`, então aparecem os subtotais "R$ 1.413,60" e "R$ 454,80" e o total "R$ 1.774,98".
- **CA-02:** Dado `desconto=0`, então o total é "R$ 1.868,40".
- **CA-03:** Quando o usuário altera a quantidade para 30, então `quantidadeAlterada` é emitido com `{ sku, quantidade: 30 }`.
- **CA-04:** Quando o usuário informa 0, 1,5 ou apaga o valor, então nada é emitido, o campo tem `aria-invalid="true"` e a mensagem "Informe um inteiro maior que zero." aparece; ao sair do campo, ele volta a mostrar a última quantidade válida e a mensagem some.
- **CA-05:** Quando o usuário clica em "Remover <nome>", então `remover` é emitido com o item.
- **CA-06:** Dada lista vazia, então aparece "Nenhum item adicionado" e nenhuma tabela.
- **CA-07:** Dado `bloqueado=true`, então campos e botões de remover estão desabilitados.
- **CA-08:** `COR:` cabeçalho (fundo `--cor-superficie-suave`, texto `--cor-texto-suave`), células e total (`--cor-texto`), borda do campo (`--cor-borda`) e em erro (`--cor-erro`), mensagem de erro (`--cor-erro-texto`), nos dois temas.

## Fora de escopo

Adicionar item, confirmar remoção (a tela abre o modal), alterar preço.

## Suposições

- Vírgula ou ponto digitados (ou colados) na quantidade tornam o valor inválido, mesmo em "2,0". Motivo, verificado no Chromium em `en-US`: o campo numérico descarta a vírgula sem avisar e "1,5" viraria 15. O erro sai ao apagar, ao usar as setas ou ao sair do campo.
- `desconto` é aplicado como recebido, sem limitar a 0–30 (a validação é do formulário).
- O total é calculado em centavos, com meio centavo arredondado para cima.
- O nome do produto trunca em uma linha (largura máxima de 280px) e mostra o texto completo em `matTooltip` (`MatTooltipModule`), conforme o padrão global de conteúdo longo.
- A coluna de ação não tem título visível nem rótulo, como no mockup.
- Os 70px são a largura do `mat-form-field`; o `input` avança sobre o recuo do Material até 8px de cada borda, como o respiro do mockup, para caberem três dígitos ao lado das setas nativas. A mensagem de erro quebra linha dentro dos 70px.
- A linha de total não tem borda inferior (última linha da tabela no mockup) nem destaque no hover.
- A tela deve devolver `itens` como uma nova lista após `quantidadeAlterada`; as linhas são identificadas pelo `sku` (um item por produto), para não perder o foco.
