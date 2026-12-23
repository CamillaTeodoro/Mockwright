# Spec: Faixa de destaque

**Status:** concluído
**Seletor:** `app-faixa-destaque`
**Local:** `projeto/src/app/shared/ui/faixa-destaque/`
**Referência no mockup:** `.faixa` (Ajuda: "Novo: inventário por leitura de código de barras")
**Base:** Angular Material `mat-card` (sem borda nem sombra) com `mat-icon` e `mat-flat-button` (classe `botao-destaque`)

## Propósito

Faixa de novidade com ícone, título, descrição e um botão de ação.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| titulo | `string` | sim | — | Texto principal |
| descricao | `string` | sim | — | Texto de apoio |
| rotuloAcao | `string` | sim | — | Texto do botão, "Conhecer" |
| icone | `string` | não | `'deployed_code'` | Material Symbol do círculo |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| acao | `void` | Clique no botão |

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Fundo `--cor-primaria`, raio 10px, padding 18px 20px, 18px entre os elementos, sem borda nem sombra. Círculo de 56px `--cor-primaria-escura` com ícone de 28px em `--cor-destaque`. Título 16px/700 em `--cor-texto-sobre-primaria`; descrição 2px abaixo em `--cor-faixa-texto-suave`. Botão destaque à direita |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Botão operável por teclado, foco visível com `--cor-foco-sobre-escuro`. Ícone com `aria-hidden`. Sem botão de fechar.

## Responsividade

Até 760px: o botão vai para a linha de baixo, alinhado à esquerda.

## Dependências

`MatCardModule`, `MatIconModule`, `MatButtonModule`.

## Critérios de aceite

- **CA-01:** Dadas as entradas, então aparecem o título, a descrição e um botão com `rotuloAcao`.
- **CA-02:** Quando o usuário clica no botão, então `acao` é emitido uma vez.
- **CA-03:** O ícone não é exposto a leitores de tela.
- **CA-04:** `COR:` fundo (`--cor-primaria`), círculo (`--cor-primaria-escura`), ícone (`--cor-destaque`), título (branco), descrição (`--cor-faixa-texto-suave`), botão (fundo `--cor-destaque`, texto `--cor-texto-sobre-destaque`), nos dois temas.

## Fora de escopo

Fechar a faixa, imagem personalizada, link externo.

## Suposições

- Até 760px, "alinhado à esquerda" é a borda interna do cartão (sob o círculo), não a coluna dos textos; o espaço entre as duas linhas é o mesmo de 18px.
- Os elementos são centralizados na vertical, como no mockup.
- Título e descrição longos quebram linha (regra de "Conteúdo longo" das decisões), sem encolher o círculo.
- Título é um parágrafo, não um cabeçalho (`h2`/`h3`): a spec não pede nível de cabeçalho.
- A margem abaixo da faixa (16px no mockup) fica a cargo da tela que a usa.
