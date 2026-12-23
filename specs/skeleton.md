# Spec: Skeleton

**Status:** concluído
**Seletor:** `app-skeleton`
**Local:** `projeto/src/app/shared/ui/skeleton/`
**Referência no mockup:** não desenhado; definido na fase 2 (padrão global de carregamento)
**Base:** próprio (aprovado pelo usuário na fase 2: o Angular Material não tem skeleton)

## Propósito

Bloco de espaço reservado, no formato do conteúdo que está carregando.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| forma | `'linha' \| 'bloco' \| 'circulo'` | não | `'linha'` | linha: 14px de altura, raio 4px; bloco: raio 10px; círculo: raio 50% |
| largura | `string` | não | `'100%'` | Valor CSS de largura |
| altura | `string \| null` | não | `null` | Valor CSS de altura; `null` usa a altura da forma (linha 14px, bloco 120px, círculo = largura) |
| quantidade | `number` | não | `1` | Número de blocos empilhados, com 10px entre eles |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Blocos com fundo `--cor-borda` e animação de pulso de opacidade (1 a .5, 1,2 s). Com `prefers-reduced-motion: reduce`, sem animação |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

`aria-hidden="true"` no componente: quem o usa marca a região com `aria-busy="true"`.

## Responsividade

Segue a largura informada.

## Dependências

Nenhuma.

## Critérios de aceite

- **CA-01:** Dado `quantidade=3`, então 3 blocos são renderizados.
- **CA-02:** Dados `largura="120px"` e `altura="20px"`, então cada bloco mede 120px por 20px.
- **CA-03:** Dada `forma="circulo"` e `largura="34px"`, então o bloco mede 34px por 34px com raio de 50%.
- **CA-04:** O componente tem `aria-hidden="true"`.
- **CA-05:** `COR:` fundo do bloco `--cor-borda`, nos dois temas.

## Fora de escopo

Skeletons prontos por tela (cada componente monta o seu com este bloco).

## Suposições

- `quantidade` zero, negativa ou `NaN` não renderiza bloco; fracionária é truncada.
- "Pulso (1 a .5, 1,2 s)": o ciclo completo (1, .5, 1) dura 1,2 s e se repete sem parar, com aceleração `ease-in-out`.
- `largura` é aplicada ao elemento do componente e os blocos a preenchem, para que valores percentuais sigam o contêiner também dentro de linhas flexíveis.
- `altura` informada vale em qualquer forma; no círculo sem `altura`, a altura acompanha a largura (proporção 1:1).
- O círculo não encolhe em linhas flexíveis, para manter a largura informada.
