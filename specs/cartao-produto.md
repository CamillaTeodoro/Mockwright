# Spec: Cartão de produto

**Status:** concluído
**Seletor:** `app-cartao-produto`
**Local:** `projeto/src/app/features/produtos/cartao-produto/`
**Referência no mockup:** `.cartao.produto` (Produtos, grade de cartões)
**Base:** Angular Material `mat-card` (`appearance="outlined"`, com `mat-card-content` e `mat-card-actions`), `mat-stroked-button` e `mat-flat-button`

## Propósito

Apresenta um produto: imagem, situação de estoque, categoria e SKU, nome, nível de estoque, preço e as ações Editar e Repor.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| produto | `Produto` | sim | — | Produto exibido |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| editar | `Produto` | Clique em "Editar" |
| repor | `Produto` | Clique em "Repor" (só quando habilitado) |

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Cartão do projeto, em coluna, sem padding externo, conteúdo cortado nos cantos. Topo: `app-imagem-produto` formato cartão (descrição "Foto do produto: <nome>") com `app-etiqueta` da situação sobreposta a 10px do topo e da esquerda. Corpo (padding 14px 16px, 6px entre linhas): "<categoria> · SKU <sku>" (12px, `--cor-texto-suave`); nome em `h3` 14px/700 (até 2 linhas, reticências); `app-barra-estoque`; preço em moeda, 18px/700, 4px acima. Rodapé (padding 12px 16px, borda superior `--cor-borda`, 8px entre botões): "Editar" (secundário) e "Repor" (primário), cada um com metade da largura |
| Desabilitado | `produto.podeRepor` é `false` | Botão "Repor" desabilitado (opacidade .45, não emite) |
| Carregando | não se aplica (controlado pela tela) | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |

Etiqueta por situação: rótulo e tom de `core/modelos/rotulos.ts`.

## Interação e acessibilidade

O cartão é um `article` com nome acessível = nome do produto. Botões com nomes "Editar <nome>" e "Repor <nome>" para leitor de tela (texto visível "Editar" e "Repor"). Ordem de foco: Editar, Repor. Foco com `--cor-foco`.

## Responsividade

Ocupa a célula da grade da tela; altura acompanha a linha da grade (corpo cresce, rodapé fica embaixo).

## Dependências

`MatCardModule`, `MatButtonModule`, `app-imagem-produto`, `app-etiqueta`, `app-barra-estoque`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Dado o produto "Café torrado em grãos 1 kg", então aparecem "Grãos · SKU 10231", o nome, "412 un.", "R$ 58,90" e a etiqueta "Em estoque".
- **CA-02:** Dada situação `estoque-baixo` ou `em-falta`, então a etiqueta mostra "Estoque baixo" ou "Em falta".
- **CA-03:** Quando o usuário clica em "Editar", então `editar` é emitido com o produto.
- **CA-04:** Dado `podeRepor=true`, quando o usuário clica em "Repor", então `repor` é emitido com o produto.
- **CA-05:** Dado `podeRepor=false`, então "Repor" está desabilitado e não emite.
- **CA-06:** O cartão é um `article` com nome acessível igual ao nome do produto.
- **CA-07:** `COR:` fundo e borda do cartão, categoria/SKU (`--cor-texto-suave`), nome e preço (`--cor-texto`), borda do rodapé (`--cor-borda`), botão primário (fundo `--cor-primaria`, texto branco) e secundário (fundo `--cor-superficie`, borda `--cor-borda`), nos dois temas.

## Fora de escopo

Edição e reposição em si, favoritar, detalhes do produto.

## Suposições

- Nome com trecho sem espaços maior que o cartão quebra no meio da palavra, dentro do limite de 2 linhas, sem alargar o cartão.
- O `article` envolve o `mat-card`, com o nome do produto em `aria-label`.
- As duas metades do rodapé são iguais descontado o intervalo de 8px (grade de 2 colunas em `mat-card-actions`).
