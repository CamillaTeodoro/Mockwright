# Spec: Tela Ajuda e treinamento

**Status:** concluído
**Seletor:** `app-tela-ajuda`
**Local:** `projeto/src/app/features/ajuda/tela-ajuda/`
**Referência no mockup:** `#ajuda`
**Base:** composição de componentes do projeto dentro de `mat-card`

## Propósito

Mostra a novidade em destaque, um vídeo de treinamento e as atividades recentes.

## Entradas

Nenhuma (componente de rota).

## Saídas (eventos)

Nenhuma.

## Comportamento

- Cabeçalho: título "Ajuda e treinamento"; subtítulo "Vídeos e novidades da plataforma"; sem trilha e sem ações.
- `app-faixa-destaque`: título "Novo: inventário por leitura de código de barras", descrição "Conte o estoque pelo celular e sincronize em tempo real.", botão "Conhecer"; `acao` mostra o aviso "Funcionalidade em breve.". 16px abaixo.
- Grade de 2 colunas iguais (16px):
  - Cartão "Como separar um pedido" (`h2`): `app-player-video` com `urlVideo=null` (não há arquivo de vídeo neste corte), `urlCapa="assets/ajuda/capa-separar-pedido.svg"` (ilustração do mockup, criada na fase 3), `descricaoCapa="Capa do vídeo: prateleiras de um depósito"`, `duracao="4:32"`; abaixo (12px), o texto "Passo a passo da separação, da impressão da lista até a conferência final." em `--cor-texto-suave`.
  - Cartão "Atividade recente" (`h2`): ao iniciar, chama `AtividadesService.recentes(10)` e mostra `app-lista-atividades`.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | atividades carregadas | Como descrito |
| Carregando | `recentes` pendente | No corpo do cartão "Atividade recente": 4 linhas de `app-skeleton`; `aria-busy="true"` no corpo. Faixa e vídeo aparecem normalmente |
| Erro | `recentes` rejeita | No corpo do cartão: `app-mensagem-estado` tipo `erro` "Não foi possível carregar." + "Tentar de novo" |
| Vazio | lista vazia | Tratado por `app-lista-atividades` ("Nenhuma atividade recente") |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Ordem de foco: "Conhecer", (botão do vídeo, quando houver vídeo), "Tentar de novo" (em erro). Um `h1` e dois `h2`.

## Responsividade

Até 1100px: os dois cartões em 1 coluna.

## Dependências

`MatCardModule`, `app-cabecalho-pagina`, `app-faixa-destaque`, `app-player-video`, `app-lista-atividades`, `app-skeleton`, `app-mensagem-estado`, `AtividadesService`, `AvisoService`.

## Critérios de aceite

- **CA-01:** Ao abrir, então aparecem o título, o subtítulo, a faixa com seu título e botão "Conhecer", e os cartões "Como separar um pedido" e "Atividade recente".
- **CA-02:** Quando o usuário clica em "Conhecer", então o aviso "Funcionalidade em breve." é mostrado.
- **CA-03:** O player recebe a capa, a duração "4:32" e `urlVideo` nulo; o texto descritivo aparece abaixo dele.
- **CA-04:** `recentes` é chamado com 10 e as atividades devolvidas aparecem na lista.
- **CA-05:** Enquanto `recentes` está pendente, então há skeletons no cartão de atividades; quando rejeita, aparece "Não foi possível carregar." e "Tentar de novo" chama `recentes` de novo.
- **CA-06:** Em largura de 1100px ou menos, os cartões ficam em 1 coluna.
- **CA-07:** `COR:` texto descritivo do vídeo (`--cor-texto-suave`), títulos dos cartões (`--cor-texto`), nos dois temas.

## Fora de escopo

Arquivo de vídeo real, lista de vídeos, paginação de atividades.

## Suposições

- Em 2 colunas, os dois cartões têm a mesma altura (a do mais alto), como na grade do mockup.
- Fora do estado "Carregando", o corpo do cartão "Atividade recente" fica com `aria-busy="false"`, como na tela do Painel.
