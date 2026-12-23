# Spec: Tela de detalhe do pedido (provisória)

**Status:** concluído
**Seletor:** `app-tela-detalhe-pedido`
**Local:** `projeto/src/app/features/pedidos/tela-detalhe-pedido/`
**Referência no mockup:** não existe no mockup; destino provisório dos links "#10482" (definido na fase 2)
**Base:** composição de `app-cabecalho-pagina` e `app-aviso-informativo`, com `a mat-stroked-button`

## Propósito

Página provisória para a rota `/pedidos/:numero`, até existir o detalhe do pedido.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| numero | `string` | sim | — | Parâmetro de rota `:numero` (ligado por `withComponentInputBinding`) |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | `app-cabecalho-pagina` com trilha "Operação / Pedidos / #<numero>" e título "Pedido #<numero>"; nas ações, link com aparência de botão secundário "Voltar para pedidos" (`/pedidos`). Abaixo, `app-aviso-informativo`: "Detalhe do pedido em construção." |
| Carregando | não se aplica (não busca dados) | — |
| Vazio | não se aplica | — |
| Erro | não se aplica (número não numérico é barrado pela rota; ver `specs/navegacao.md`) | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

O link "Voltar para pedidos" é alcançável por Tab. Título é o `h1` da tela.

## Responsividade

Igual em todos os breakpoints.

## Dependências

`app-cabecalho-pagina`, `app-aviso-informativo`, `MatButtonModule`, `RouterLink`.

## Critérios de aceite

- **CA-01:** Dado `numero="10482"`, então o título é "Pedido #10482" e a trilha "Operação / Pedidos / #10482".
- **CA-02:** O aviso "Detalhe do pedido em construção." aparece.
- **CA-03:** "Voltar para pedidos" é um link para `/pedidos`.
- **CA-04:** `COR:` link (borda `--cor-borda`, fundo `--cor-superficie`, texto `--cor-texto`), nos dois temas.

## Fora de escopo

Dados do pedido, itens, histórico.

## Suposições

- O componente exibe `numero` como recebido, sem validar nem formatar (a restrição a dígitos é da rota).
- Espaço entre o cabeçalho e o aviso: só a margem inferior de 20px do `app-cabecalho-pagina`; o componente não acrescenta espaçamento próprio (margens do conteúdo ficam com a estrutura da aplicação).
