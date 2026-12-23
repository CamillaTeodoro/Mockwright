# Spec: Player de vídeo

**Status:** concluído
**Seletor:** `app-player-video`
**Local:** `projeto/src/app/shared/ui/player-video/`
**Referência no mockup:** `.video` (Ajuda: "Como separar um pedido", 4:32)
**Base:** elemento nativo (mídia) `<video>`; botão tocar em `mat-fab` com `mat-icon`

## Propósito

Mostra a capa de um vídeo com botão de tocar e duração; ao tocar, reproduz com os controles nativos.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| urlVideo | `string \| null` | sim | — | Endereço do vídeo (MP4 ou WebM) |
| urlCapa | `string` | sim | — | Imagem de capa |
| descricaoCapa | `string` | sim | — | Texto alternativo da capa |
| duracao | `string` | sim | — | Duração já formatada, ex.: "4:32" |
| urlLegenda | `string \| null` | não | `null` | Arquivo WebVTT de legendas em português |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão (capa) | antes de tocar, com `urlVideo` | Caixa 16:9, raio 10px, fundo `--cor-primaria-escura`; capa cobrindo a caixa; botão circular de 60px centralizado (fundo `--cor-destaque`, ícone `play_arrow` em `--cor-texto-sobre-destaque`, nome acessível "Reproduzir vídeo"); duração no canto inferior direito (10px das bordas; fundo `--cor-video-duracao-fundo`, texto branco 12px, raio 4px) |
| Reproduzindo | após clicar em tocar | Capa, botão e duração somem; `<video controls>` ocupa a caixa e começa a tocar com som. Sem `autoplay`, sem `loop`, `preload="metadata"`. Com `urlLegenda`, inclui `<track kind="subtitles" srclang="pt-BR" label="Português">` |
| Carregando | não se aplica (os controles nativos indicam o carregamento) | — |
| Vazio | `urlVideo` é `null` | Capa com faixa centralizada "Vídeo indisponível" (fundo `--cor-video-duracao-fundo`, texto branco); sem botão tocar; duração permanece |
| Erro | evento `error` do vídeo | Igual ao estado vazio, com `role="alert"` na faixa |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Botão tocar alcançável por Tab, ativado com Enter ou Espaço, foco visível com `--cor-foco-sobre-escuro`. Ao tocar, o foco vai para o `<video>`. Capa com `alt` = `descricaoCapa`.

## Responsividade

Largura total do contêiner, sempre em 16:9.

## Dependências

`MatButtonModule`, `MatIconModule`.

## Critérios de aceite

- **CA-01:** Dado `urlVideo`, antes de tocar, então aparecem a capa (com `alt`), o botão "Reproduzir vídeo" e a duração "4:32", e não há `<video>` tocando.
- **CA-02:** Quando o usuário clica em "Reproduzir vídeo", então existe um `<video>` com `controls`, sem `autoplay` nem `loop` no atributo, com `src` igual a `urlVideo`, e `play()` foi chamado.
- **CA-03:** Dada `urlLegenda`, após tocar, então o vídeo tem uma faixa de legendas `pt-BR`; sem ela, não há `<track>`.
- **CA-04:** Dado `urlVideo=null`, então aparece "Vídeo indisponível" e não há botão tocar.
- **CA-05:** Quando o vídeo dispara `error`, então aparece "Vídeo indisponível" com papel `alert`.
- **CA-06:** `COR:` fundo da caixa (`--cor-primaria-escura`), botão tocar (fundo `--cor-destaque`, ícone `--cor-texto-sobre-destaque`), duração (fundo `--cor-video-duracao-fundo`, texto branco), nos dois temas.

## Fora de escopo

Controles personalizados, lista de reprodução, tela cheia própria, registro de progresso.

## Suposições

- Se o navegador recusar `play()`, o vídeo permanece com os controles nativos, sem mensagem; falha de mídia chega pelo evento `error` (estado Erro).
- `<video>` tem `playsinline`, para tocar dentro da caixa também no celular (iOS).
- A faixa de legendas não vem ativada (sem `default`); o usuário a liga pelos controles nativos. `urlLegenda` vazia equivale a `null`.
- `urlVideo` vazio ou inválido mostra o botão tocar e passa ao estado Erro quando o vídeo dispara `error`.
- Trocar `urlVideo` depois de tocar ou de falhar volta à capa (ou ao estado Vazio, se `null`).
- No estado Erro o foco não é movido (o `<video>` focado deixa de existir).
- O contorno de foco do `<video>` é desenhado por dentro (`outline-offset: -2px`), porque o recorte da caixa esconderia o contorno externo.
- Ícone `play_arrow` preenchido (`FILL` 1), 24px, como o triângulo cheio do mockup; botão sem sombra.
- Faixa "Vídeo indisponível": largura total, centralizada na vertical, texto no tamanho base (14px), padding 8px 12px. Padding da duração 2px 6px, como no mockup.
