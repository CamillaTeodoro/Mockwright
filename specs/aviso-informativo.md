# Spec: Aviso informativo

**Status:** concluído
**Seletor:** `app-aviso-informativo`
**Local:** `projeto/src/app/shared/ui/aviso-informativo/`
**Referência no mockup:** `.aviso` (Novo pedido: "Pedidos confirmados até as 14h saem para entrega no mesmo dia.")
**Base:** Angular Material `mat-card` (`appearance="outlined"`, sem borda nem sombra) com `mat-icon`

## Propósito

Faixa estática com uma informação de contexto.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| texto | `string` | sim | — | Mensagem |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Fundo `--cor-info-fundo`, ícone `info` (18px) e texto em `--cor-info-texto`, alinhados ao topo com espaço de 10px, padding 12px 14px, raio 6px, sem sombra e sem borda |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Não interativo. Papel `note`. O ícone tem `aria-hidden`.

## Responsividade

Ocupa a largura disponível; o texto quebra linha.

## Dependências

`MatCardModule`, `MatIconModule`.

## Critérios de aceite

- **CA-01:** Dado `texto`, então a mensagem aparece dentro de um elemento com papel `note`.
- **CA-02:** O ícone não é exposto a leitores de tela.
- **CA-03:** `COR:` fundo `--cor-info-fundo`, texto e ícone `--cor-info-texto`, sem borda visível, nos dois temas.

## Fora de escopo

Outros tons, botão de fechar, ações.

## Suposições

- Entrada `texto` vazia: a faixa é exibida só com o ícone (o valor é mostrado como recebido, sem ocultar o componente).
- Palavra maior que a largura disponível é quebrada em qualquer ponto, para não transbordar.
- Fonte da mensagem: a base do projeto, herdada (14px, peso 400), como `.aviso` no mockup, que não define tamanho.
- A margem inferior de 16px de `.aviso` no mockup é espaçamento de layout e fica com a tela que usa o componente.
