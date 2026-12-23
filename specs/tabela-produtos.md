# Spec: Tabela de produtos (visão Lista)

**Status:** concluído
**Seletor:** `app-tabela-produtos`
**Local:** `projeto/src/app/features/produtos/tabela-produtos/`
**Referência no mockup:** não desenhada; opção "Lista" do seletor "Cartões / Lista" (definida na fase 2 com o visual das demais tabelas)
**Base:** Angular Material `mat-table`, com `mat-stroked-button` e `mat-flat-button` nas ações

## Propósito

Mostra os mesmos produtos da grade de cartões em forma de tabela.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| produtos | `Produto[]` | sim | — | Produtos da página atual |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| editar | `Produto` | Clique em "Editar" |
| repor | `Produto` | Clique em "Repor" (só quando habilitado) |

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | há produtos | Colunas: Produto (`app-celula-produto`), Categoria (texto), Estoque (`app-barra-estoque`), Situação (`app-etiqueta`), Preço (moeda, à direita), ações (cabeçalho vazio com nome acessível "Ações"; botões "Editar" secundário e "Repor" primário, com 8px entre eles). Estilo global de tabela |
| Desabilitado | `podeRepor` é `false` na linha | Botão "Repor" da linha desabilitado |
| Vazio | não se aplica (a tela mostra o estado vazio no lugar das duas visões) | — |
| Carregando | não se aplica (controlado pela tela) | — |
| Erro | não se aplica (controlado pela tela) | — |

## Interação e acessibilidade

Tabela com nome acessível "Produtos". Botões com nomes "Editar <nome>" e "Repor <nome>" para leitor de tela. Ordem de foco por linha: Editar, Repor.

## Responsividade

Até 760px rola na horizontal dentro do contêiner.

## Dependências

`MatTableModule`, `MatButtonModule`, `app-celula-produto`, `app-barra-estoque`, `app-etiqueta`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Dados 4 produtos, então 4 linhas aparecem com nome, SKU, categoria, quantidade, etiqueta de situação e preço em moeda.
- **CA-02:** Quando o usuário clica em "Editar" de uma linha, então `editar` é emitido com o produto da linha.
- **CA-03:** Dado `podeRepor=true`, quando o usuário clica em "Repor", então `repor` é emitido com o produto; com `false`, o botão está desabilitado.
- **CA-04:** `COR:` cabeçalho (fundo `--cor-superficie-suave`, texto `--cor-texto-suave`), células (`--cor-texto`), borda de linha (`--cor-borda`), nos dois temas.

## Fora de escopo

Ordenação, seleção, paginação (o paginador fica na tela).

## Suposições

- Categoria longa segue a regra global de conteúdo longo: uma linha com reticências (largura máxima de 220px, a mesma do cliente em "Últimos pedidos") e `matTooltip` com o texto completo. O nome do produto já é tratado pelo `app-celula-produto`.
- Com `produtos` vazio (estado que a tela não deve entregar), a tabela mostra só o cabeçalho, sem mensagem própria.
- Os botões de ação ficam alinhados à direita da célula.
