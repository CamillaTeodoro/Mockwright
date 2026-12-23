# Spec: Célula de produto

**Status:** concluído
**Seletor:** `app-celula-produto`
**Local:** `projeto/src/app/shared/ui/celula-produto/`
**Referência no mockup:** `.celula-produto` (tabela "Produtos com reposição pendente")
**Base:** composição de `app-imagem-produto` com marcação própria e `matTooltip`; não há peça equivalente no Angular Material (é conteúdo de célula de `mat-table`)

## Propósito

Mostra miniatura, nome e SKU de um produto dentro de uma célula de tabela.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| nome | `string` | sim | — | Nome do produto |
| sku | `string` | sim | — | Exibido como "SKU 30882" |
| imagemUrl | `string \| null` | sim | — | Imagem do produto |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Linha com 10px de espaço: `app-imagem-produto` em formato miniatura (descrição "Foto do produto: <nome>") e, ao lado, o nome (`--cor-texto`, uma linha com reticências, largura máxima 280px, `matTooltip` com o nome completo) e, abaixo, "SKU <sku>" (12px, `--cor-texto-suave`) |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica (imagem ausente é tratada por `app-imagem-produto`) | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Não interativa.

## Responsividade

Igual em todos os breakpoints.

## Dependências

`app-imagem-produto`, `MatTooltipModule`.

## Critérios de aceite

- **CA-01:** Dados nome e SKU, então aparecem o nome e "SKU 30882".
- **CA-02:** Dada `imagemUrl`, então a miniatura tem o nome acessível "Foto do produto: <nome>".
- **CA-03:** O nome fica em uma única linha com reticências quando excede a largura máxima.
- **CA-04:** `COR:` nome (`--cor-texto`) e SKU (`--cor-texto-suave`), nos dois temas.

## Fora de escopo

Link para o produto.

## Suposições

- A dica (`matTooltip`) aparece sempre que o mouse passa sobre o nome, mesmo quando o nome não está truncado. Como a célula não é interativa, a dica não é alcançável pelo teclado; o nome completo continua no texto da célula para leitores de tela.
- O SKU não quebra linha.
