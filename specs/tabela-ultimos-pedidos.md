# Spec: Tabela de últimos pedidos

**Status:** concluído
**Seletor:** `app-tabela-ultimos-pedidos`
**Local:** `projeto/src/app/features/painel/tabela-ultimos-pedidos/`
**Referência no mockup:** Painel, cartão "Últimos pedidos"
**Base:** Angular Material `mat-table` com `matTooltip`

## Propósito

Mostra os pedidos mais recentes em tabela simples, sem ordenação, seleção nem paginação.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| pedidos | `Pedido[]` | sim | — | Pedidos a exibir, já ordenados |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | há pedidos | Colunas: Pedido (link "#10482" para `/pedidos/10482`, `--cor-primaria-texto`), Cliente (truncado com `matTooltip`, largura máxima 220px), Data (`dd/MM/yyyy`), Situação (`app-etiqueta`), Total (moeda, à direita). Estilo global de tabela |
| Vazio | lista vazia | `app-mensagem-estado` tipo `vazio`: "Nenhum pedido encontrado", sem cabeçalho de tabela |
| Carregando | não se aplica (controlado pela tela) | — |
| Erro | não se aplica (controlado pela tela) | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Tabela com nome acessível "Últimos pedidos". Links alcançáveis por Tab, foco com `--cor-foco`.

## Responsividade

Até 760px rola na horizontal dentro do contêiner.

## Dependências

`MatTableModule`, `MatTooltipModule`, `RouterLink`, `app-etiqueta`, `app-mensagem-estado`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Dados 5 pedidos, então 5 linhas aparecem com número, cliente, data ("22/12/2026"), situação e total ("R$ 3.214,90").
- **CA-02:** O número é um link para `/pedidos/<numero>`.
- **CA-03:** A situação `em-separacao` aparece como etiqueta "Em separação".
- **CA-04:** Dada lista vazia, então aparece "Nenhum pedido encontrado" e nenhuma tabela.
- **CA-05:** `COR:` cabeçalho (fundo `--cor-superficie-suave`, texto `--cor-texto-suave`), célula (`--cor-texto`), link (`--cor-primaria-texto`), borda de linha (`--cor-borda`), nos dois temas.

## Fora de escopo

Ordenação, seleção, paginação, ações por linha.

## Suposições

- O `matTooltip` do cliente existe em todas as linhas, mesmo quando o nome cabe nos 220px. As células não recebem foco; o nome completo continua no texto da página para leitores de tela.
- Os 220px valem para o texto do cliente, sem contar o preenchimento da célula.
- A rolagem horizontal fica no contêiner em qualquer largura (só aparece quando a tabela não cabe).
- O título "Total" é alinhado à direita no SCSS do componente, como no mockup, porque o `text-align: left` global do cabeçalho vence a classe `num`.
