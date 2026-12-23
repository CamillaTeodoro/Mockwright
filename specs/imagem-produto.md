# Spec: Imagem de produto

**Status:** concluído
**Seletor:** `app-imagem-produto`
**Local:** `projeto/src/app/shared/ui/imagem-produto/`
**Referência no mockup:** `.produto-imagem svg` (cartão de produto) e `.miniatura` (tabela de reposição)
**Base:** elemento nativo (mídia) `<img>`, com `mat-icon` no espaço reservado

## Propósito

Mostra a foto de um produto, com espaço reservado quando não há imagem ou quando ela falha.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| url | `string \| null` | sim | — | Endereço da imagem |
| descricao | `string` | sim | — | Texto alternativo, ex.: "Foto do produto: café torrado" |
| formato | `'cartao' \| 'miniatura'` | não | `'cartao'` | cartão: largura total, proporção 4:3; miniatura: 36px por 36px, raio 8px |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | `url` informada e carregada | `<img>` com `loading="lazy"`, `object-fit: cover`, ocupando o formato |
| Carregando | imagem ainda não carregou | Fundo `--cor-primaria-clara` no formato (sem ícone) |
| Vazio | `url` é `null` | Fundo `--cor-primaria-clara` com ícone `inventory_2` centralizado em `--cor-primaria-texto` (24px no cartão, 18px na miniatura); `role="img"` com nome = `descricao` |
| Erro | a imagem falha ao carregar | Igual ao estado vazio |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Não interativa. `alt` = `descricao`.

## Responsividade

O formato cartão acompanha a largura do contêiner mantendo 4:3.

## Dependências

`MatIconModule`.

## Critérios de aceite

- **CA-01:** Dada `url`, então existe uma imagem com nome acessível igual a `descricao` e `loading="lazy"`.
- **CA-02:** Dada `url=null`, então não há `<img>` e existe um elemento com papel `img` e nome igual a `descricao`.
- **CA-03:** Dada uma `url` que falha (evento `error`), então o espaço reservado substitui a imagem.
- **CA-04:** Dado `formato="miniatura"`, então o elemento mede 36px por 36px.
- **CA-05:** `COR:` espaço reservado com fundo `--cor-primaria-clara` e ícone `--cor-primaria-texto`, nos dois temas.

## Fora de escopo

Zoom, galeria, vários tamanhos de imagem.

## Suposições

- `url` vazia (`''`) é tratada como `null` (estado vazio).
- Após uma falha, uma nova `url` é tentada novamente.
- O fundo `--cor-primaria-clara` permanece atrás da imagem já carregada (só aparece em áreas transparentes dela).
