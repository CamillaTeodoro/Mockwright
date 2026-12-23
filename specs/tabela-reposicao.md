# Spec: Tabela de reposição pendente

**Status:** concluído
**Seletor:** `app-tabela-reposicao`
**Local:** `projeto/src/app/features/produtos/tabela-reposicao/`
**Referência no mockup:** Produtos, cartão "Produtos com reposição pendente"
**Base:** Angular Material `mat-table`

## Propósito

Lista os produtos que precisam de reposição, com estoque atual, mínimo, sugestão de compra e previsão.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| itens | `ReposicaoPendente[]` | sim | — | Linhas da tabela |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | há itens | Colunas: Produto (`app-celula-produto`), Fornecedor (texto), Estoque atual (`app-barra-estoque`), Mínimo (número com separador de milhar, sem unidade, à direita), Sugestão de compra (número com separador de milhar seguido de " un.", "480 un.", à direita), Previsão (`dd/MM/yyyy`). Estilo global de tabela |
| Vazio | lista vazia | `app-mensagem-estado` tipo `vazio`: "Nenhum produto com reposição pendente", sem cabeçalho |
| Carregando | não se aplica (controlado pela tela) | — |
| Erro | não se aplica (controlado pela tela) | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Tabela com nome acessível "Produtos com reposição pendente". Não interativa.

## Responsividade

Até 760px rola na horizontal dentro do contêiner.

## Dependências

`MatTableModule`, `app-celula-produto`, `app-barra-estoque`, `app-mensagem-estado`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Dadas as 3 linhas do mockup, então aparecem 3 linhas com produto, SKU, fornecedor, quantidade em estoque, mínimo, sugestão ("480 un.") e previsão ("27/12/2026").
- **CA-02:** Mínimo aparece sem unidade ("120", "1.200") e Sugestão com unidade ("480 un.", "1.200 un."), ambos com separador de milhar.
- **CA-03:** Dada lista vazia, então aparece "Nenhum produto com reposição pendente" e nenhuma tabela.
- **CA-04:** `COR:` cabeçalho (fundo `--cor-superficie-suave`, texto `--cor-texto-suave`), células (`--cor-texto`), borda de linha (`--cor-borda`), nos dois temas.

## Fora de escopo

Ordenação, seleção, geração da ordem de compra.

## Suposições

- Fornecedor é truncado em uma linha, com largura máxima de 220px, e tem `matTooltip` com o texto completo (também quando cabe), conforme a regra global de "Conteúdo longo". O nome do produto segue o truncamento de `app-celula-produto`.
- Nenhuma célula quebra linha: em largura estreita a tabela rola na horizontal dentro do contêiner.
- A última linha não tem borda inferior (padrão do Material, igual ao mockup); a borda `--cor-borda` de CA-04 vale para as demais linhas e para o cabeçalho.
- As linhas são exibidas na ordem recebida.
