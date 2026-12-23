# Spec: Barra de estoque

**Status:** concluído
**Seletor:** `app-barra-estoque`
**Local:** `projeto/src/app/shared/ui/barra-estoque/`
**Referência no mockup:** `.barra-estoque` + texto "412 un." (cartão de produto, tabela de reposição)
**Base:** Angular Material `mat-progress-bar` (modo `determinate`)

## Propósito

Mostra o nível de estoque de um produto como barra colorida pela situação, seguida da quantidade.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| percentual | `number` | sim | — | Preenchimento de 0 a 100; valores fora do intervalo são limitados a ele |
| situacao | `SituacaoEstoque` | sim | — | Define a cor do preenchimento |
| quantidade | `number` | sim | — | Unidades, exibidas como "1.280 un." |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Barra de 90px por 6px, raio 99px, trilho `--cor-borda`; preenchimento `--cor-sucesso` (em-estoque) ou `--cor-destaque` (estoque-baixo); sem preenchimento em em-falta. À direita (8px), a quantidade com separador de milhar e " un." |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Não interativa. A barra tem nome acessível "Nível de estoque" e o valor do `progressbar` é o percentual.

## Responsividade

Igual em todos os breakpoints; barra e quantidade ficam na mesma linha.

## Dependências

`MatProgressBarModule`.

## Critérios de aceite

- **CA-01:** Dado `percentual=82`, então o `progressbar` informa valor 82.
- **CA-02:** Dado `quantidade=1280`, então o texto "1.280 un." aparece.
- **CA-03:** Dado `percentual=150` ou `-5`, então o valor informado é 100 ou 0.
- **CA-04:** Dada `situacao="em-falta"` e `percentual=0`, então não há preenchimento visível e o texto é "0 un.".
- **CA-05:** `COR:` preenchimento `--cor-sucesso` (em-estoque), `--cor-destaque` (estoque-baixo) e trilho `--cor-borda`, nos dois temas.

## Fora de escopo

Cálculo do percentual ou da situação (vêm do serviço).

## Suposições

- O raio de 99px recorta o elemento `mat-progress-bar` inteiro, o que arredonda o trilho e o início do preenchimento (e a ponta direita quando ele chega a 100%). Abaixo de 100%, a ponta direita do preenchimento é reta, diferente do mockup: o Material não oferece meio oficial de arredondá-la.
- A quantidade não define cor nem fonte próprias: herda as do contêiner (`--cor-texto` por padrão).
- Em `em-falta`, o preenchimento fica transparente mesmo que `percentual` seja maior que zero; o valor do `progressbar` continua sendo o percentual recebido.
