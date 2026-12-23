# Spec: Chips de filtro

**Status:** concluído
**Seletor:** `app-chips-filtro`
**Local:** `projeto/src/app/shared/ui/chips-filtro/`
**Referência no mockup:** `.chips` (Produtos: Todos, Grãos, Laticínios, Bebidas, Limpeza, Em falta)
**Base:** Angular Material `mat-chip-listbox` com `mat-chip-option` (seleção única)

## Propósito

Filtro de seleção única em forma de chips.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| opcoes | `{ valor: string; rotulo: string }[]` | sim | — | Chips, na ordem de exibição |
| valor | `model<string>` | sim | — | Valor do chip ativo (two-way) |
| rotuloAcessivel | `string` | sim | — | Nome do grupo para leitor de tela |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| valorChange | `string` | (do `model`) o usuário escolhe outro chip |

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Chips em linha com quebra, espaço de 8px. Inativo: fundo `--cor-superficie`, borda `--cor-borda`, texto `--cor-texto`. Ativo: fundo e borda `--cor-primaria`, texto `--cor-texto-sobre-primaria`, peso 600. Sem ícone de marcado. Raio 99px, padding 6px 12px |
| Carregando | não se aplica | — |
| Vazio | `opcoes` vazia | Nada é renderizado |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Sempre há exatamente um chip ativo: clicar no ativo não o desmarca. Teclado e papéis (`listbox`/`option`) do `mat-chip-listbox`; nome acessível do grupo = `rotuloAcessivel`. Foco visível com `--cor-foco`.

## Responsividade

Os chips quebram linha em qualquer largura.

## Dependências

`MatChipsModule`.

## Critérios de aceite

- **CA-01:** Dadas 6 opções e `valor="todos"`, então 6 chips aparecem e só "Todos" está selecionado.
- **CA-02:** Quando o usuário clica em um chip inativo, então `valor` passa a ser o valor dele e só ele fica selecionado.
- **CA-03:** Quando o usuário clica no chip ativo, então `valor` não muda.
- **CA-04:** Dada `opcoes` vazia, então nenhum chip é renderizado.
- **CA-05:** `COR:` chip ativo (fundo e borda primária, texto branco) e inativo (fundo superfície, borda `--cor-borda`, texto `--cor-texto`), nos dois temas.

## Fora de escopo

Seleção múltipla, remoção de chip, contadores.

## Suposições

- Se `valor` não corresponder a nenhuma opção, nenhum chip fica selecionado; o componente não escolhe outro nem emite evento (manter `valor` válido é de quem usa).
- O espaço de 8px vale também entre as linhas quando os chips quebram.
- Altura do chip de 32px, a padrão do Material (6px + linha de 20px + 6px).
- O contorno de foco (`--cor-foco`) é desenhado em volta do chip inteiro, porque o botão interno do Material recorta o próprio contorno.
- A borda de 1px do chip ativo é ligada no componente (`flat-selected-outline-width`), pois o Material não a desenha no selecionado.
- Hover não altera as cores do chip (o mockup não define).
