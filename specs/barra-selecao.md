# Spec: Barra de seleção

**Status:** concluído
**Seletor:** `app-barra-selecao`
**Local:** `projeto/src/app/features/pedidos/barra-selecao/`
**Referência no mockup:** `.barra-selecao` (Pedidos: "2 pedidos selecionados" + 3 botões)
**Base:** Angular Material `mat-toolbar` com `mat-stroked-button` e `mat-flat-button` (classe `botao-perigo`)

## Propósito

Mostra quantos pedidos estão selecionados e oferece as ações em lote.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| quantidade | `number` | sim | — | Número de pedidos selecionados |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| imprimirEtiquetas | `void` | Clique em "Imprimir etiquetas" |
| marcarEnviado | `void` | Clique em "Marcar como enviado" |
| cancelarPedidos | `void` | Clique em "Cancelar pedidos" |

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | `quantidade` ≥ 1 | Faixa com fundo `--cor-primaria-clara`, borda inferior `--cor-borda`, padding 10px 18px, 12px entre elementos, altura automática. Texto em peso 600, `--cor-texto`: "1 pedido selecionado" ou "<n> pedidos selecionados". Botões: secundário "Imprimir etiquetas", secundário "Marcar como enviado", perigo "Cancelar pedidos" |
| Vazio | `quantidade` é 0 | Nada é renderizado |
| Carregando | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Contêiner com `role="region"` e nome acessível "Ações para pedidos selecionados". O texto de contagem fica em elemento com `aria-live="polite"`. Botões operáveis por teclado, na ordem visual.

## Responsividade

Os botões quebram linha quando não cabem.

## Dependências

`MatToolbarModule`, `MatButtonModule`.

## Critérios de aceite

- **CA-01:** Dada `quantidade=2`, então aparece "2 pedidos selecionados" e os 3 botões.
- **CA-02:** Dada `quantidade=1`, então aparece "1 pedido selecionado".
- **CA-03:** Dada `quantidade=0`, então nada é renderizado.
- **CA-04:** Quando o usuário clica em cada botão, então o evento correspondente é emitido uma vez.
- **CA-05:** `COR:` fundo (`--cor-primaria-clara`), texto (`--cor-texto`), botão de perigo (fundo `--cor-erro`, texto branco), botão secundário (fundo `--cor-superficie`, borda `--cor-borda`), nos dois temas.

## Fora de escopo

Executar as ações, abrir o modal de confirmação (feito pela tela).

## Suposições

- Os três botões ficam fora do `mat-toolbar` (que contém só o texto de contagem), ao lado dele dentro da faixa: dentro da barra o Material recolore o rótulo dos botões secundários e o hover deixaria de usar `--cor-primaria-texto`.
- `quantidade` negativa ou não numérica é tratada como vazio: nada é renderizado.
- A contagem usa o separador de milhar do projeto ("1.248 pedidos selecionados").
