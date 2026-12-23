# Spec: Lista de atividades

**Status:** concluído
**Seletor:** `app-lista-atividades`
**Local:** `projeto/src/app/shared/ui/lista-atividades/`
**Referência no mockup:** `.lista-atividades` (Ajuda, "Atividade recente")
**Base:** Angular Material `mat-list` com `mat-list-item` (não interativo)

## Propósito

Lista as atividades recentes, cada uma com um ponto colorido pelo tipo.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| atividades | `Atividade[]` | sim | — | Itens, já na ordem e na quantidade a exibir |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | há atividades | Itens com 14px entre eles. Cada item: ponto de 10px (cor `--cor-sucesso`, `--cor-destaque` para alerta, `--cor-erro` ou `--cor-info`, conforme `tom`) alinhado à primeira linha, 12px de espaço, `titulo` em negrito (`--cor-texto`) e `detalhe` abaixo (`--cor-texto-suave`). Todos de uma vez, sem paginação |
| Carregando | não se aplica (controlado pela tela) | — |
| Vazio | lista vazia | `app-mensagem-estado` tipo `vazio`: "Nenhuma atividade recente" |
| Erro | não se aplica (controlado pela tela) | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Não interativa. Lista semântica (`list`/`listitem`). O ponto tem `aria-hidden`; títulos e detalhes quebram linha.

## Responsividade

Igual em todos os breakpoints.

## Dependências

`MatListModule`, `app-mensagem-estado`.

## Critérios de aceite

- **CA-01:** Dadas 4 atividades, então 4 itens de lista aparecem, na ordem, com título e detalhe.
- **CA-02:** Dada lista vazia, então aparece "Nenhuma atividade recente" e nenhum item.
- **CA-03:** O ponto não é exposto a leitores de tela.
- **CA-04:** `COR:` ponto de cada tom (sucesso, alerta = `--cor-destaque`, erro, info), título (`--cor-texto`) e detalhe (`--cor-texto-suave`), nos dois temas.

## Fora de escopo

Paginação, links, busca dos dados.

## Suposições

- Tamanho do `detalhe`: 12px (`--fonte-tamanho-12`); o mockup usa `small` (cerca de 11,7px), fora da escala do projeto. O `titulo` usa o tamanho base (14px) e peso 700.
- Altura de linha e espaçamento entre letras são os normais da fonte, como no mockup (não os do tema do Material para itens de lista). Os itens têm a altura do conteúdo, sem os 48px nem o recuo lateral padrão do `mat-list-item`.
- Texto longo sem espaços também quebra (`overflow-wrap: anywhere`).
- `tom` fora do tipo `Tom`: o item aparece normalmente e o ponto fica sem cor.
- O texto de vazio não tem botão de ação.
