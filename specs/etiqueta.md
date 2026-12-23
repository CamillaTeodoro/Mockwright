# Spec: Etiqueta de situação

**Status:** concluído
**Seletor:** `app-etiqueta`
**Local:** `projeto/src/app/shared/ui/etiqueta/`
**Referência no mockup:** `.etiqueta` (tabelas de pedidos, cartão de produto)
**Base:** Angular Material `mat-chip` (chip estático, não interativo, dentro de `mat-chip-set`)

## Propósito

Mostra uma situação (de pedido ou de estoque) como pílula colorida conforme o tom.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| tom | `Tom` | sim | — | Define as cores: sucesso, alerta, erro ou info |
| texto | `string` | sim | — | Texto exibido |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Pílula (raio 99px, 12px/600, padding 2px 9px) com texto `--cor-<tom>-texto` e fundo `--cor-<tom>-fundo` |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Não é interativa nem focável. O texto é lido normalmente; a cor não é o único indicador (o texto diz a situação).

## Responsividade

Igual em todos os breakpoints. Não quebra linha (`white-space: nowrap`).

## Dependências

`MatChipsModule`.

## Critérios de aceite

- **CA-01:** Dado `texto="Entregue"`, quando renderizada, então o texto "Entregue" aparece.
- **CA-02:** Dado cada valor de `tom`, quando renderizada, então o texto usa `--cor-<tom>-texto` e o fundo `--cor-<tom>-fundo` (testes `COR:` para os 4 tons, nos temas claro e escuro).
- **CA-03:** Dada a etiqueta renderizada, então ela não é alcançável por Tab e não tem papel de botão.

## Fora de escopo

Ícone, remoção, clique, mapeamento de situação para tom (feito por quem usa, com `core/modelos/rotulos.ts`).

## Suposições

- Usada a variante básica do `mat-chip` (atributo `mat-basic-chip`): o chip padrão tem padding interno fixo de 12px, que só se muda por classes internas; a básica deixa padding, raio, fonte e cores no próprio elemento.
- O `mat-chip-set` recua o conteúdo em 8px; o componente compensa com margem de `--espaco-8` no chip, para a pílula começar na borda do componente.
- O host é `inline-block`: a etiqueta ocupa só a largura do texto. A altura de linha é a herdada da página.
