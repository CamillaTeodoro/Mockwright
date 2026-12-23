# Spec: Barra superior

**Status:** concluído
**Seletor:** `app-barra-superior`
**Local:** `projeto/src/app/shared/ui/barra-superior/`
**Referência no mockup:** `.topo` (busca, notificações, avatar e usuário)
**Base:** Angular Material `mat-toolbar`, com `mat-form-field` + `matInput` (classe global `campo-busca`), `mat-icon-button` e `mat-icon`

## Propósito

Barra do topo com a busca global, o botão de notificações, o alternador de tema e o menu do usuário.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| usuario | `Usuario` | sim | — | Usuário logado |
| tema | `'claro' \| 'escuro'` | sim | — | Tema atual (define ícone e rótulo do alternador) |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| buscar | `string` | Enter no campo de busca, com o termo sem espaços nas pontas e não vazio. O campo é limpo após emitir |
| notificacoes | `void` | Clique no botão de notificações |
| alternarTema | `void` | Clique no alternador de tema |
| sair | `void` | "Sair" no menu do usuário |

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Fundo `--cor-superficie`, borda inferior `--cor-borda`, padding 12px 28px, 16px entre blocos, altura automática. À esquerda, campo de busca (largura máxima 420px, ocupa o espaço disponível): pílula com fundo `--cor-fundo`, borda `--cor-borda`, ícone `search` em `--cor-texto-suave`, placeholder "Buscar pedido, produto ou cliente", nome acessível "Buscar". À direita, com 12px entre eles: botão de ícone `notifications` ("Notificações"), botão de ícone do tema, `app-menu-usuario` |
| Alternador de tema | conforme `tema` | `tema="claro"`: ícone `dark_mode`, nome acessível "Ativar tema escuro". `tema="escuro"`: ícone `light_mode`, nome acessível "Ativar tema claro" |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Elemento `header`. Campo dentro de `form` com `role="search"`. Ordem de foco: busca, notificações, tema, menu do usuário. Ícones em `--cor-texto`; foco com `--cor-foco`; campo em foco como os demais campos do projeto.

## Responsividade

Até 760px: padding 10px 16px; nome e cargo do usuário ocultos (comportamento de `app-menu-usuario`).

## Dependências

`MatToolbarModule`, `MatFormFieldModule`, `MatInputModule`, `MatButtonModule`, `MatIconModule`, `app-menu-usuario`, `core/modelos`.

## Critérios de aceite

- **CA-01:** Dado o usuário Marina Rocha, então aparecem o campo "Buscar", os botões "Notificações" e de tema e o menu do usuário com o nome.
- **CA-02:** Quando o usuário digita " café " e pressiona Enter, então `buscar` é emitido com "café" e o campo fica vazio.
- **CA-03:** Quando o usuário pressiona Enter com o campo vazio ou só com espaços, então nada é emitido.
- **CA-04:** Quando o usuário clica em "Notificações", então `notificacoes` é emitido.
- **CA-05:** Dado `tema="claro"`, então o botão de tema tem o nome "Ativar tema escuro"; dado `tema="escuro"`, "Ativar tema claro"; o clique emite `alternarTema`.
- **CA-06:** Quando o usuário escolhe "Sair" no menu do usuário, então `sair` é emitido.
- **CA-07:** `COR:` fundo da barra (`--cor-superficie`), borda inferior (`--cor-borda`), fundo do campo de busca (`--cor-fundo`), ícone da busca (`--cor-texto-suave`), ícones dos botões (`--cor-texto`), nos dois temas.

## Fora de escopo

Painel de notificações, resultados de busca, aplicação do tema (feita por `TemaService`).

## Suposições

- Enter com o campo só com espaços não emite e mantém o que foi digitado (a limpeza descrita em `buscar` vale só após emitir).
- Os botões de ícone e o `app-menu-usuario` ficam fora do `mat-toolbar` (que envolve só a busca), porque dentro dele o Material recolore os botões; fundo, borda e padding da barra ficam no `header`.
- O ícone da busca tem 15px, como no mockup, com 12px antes e 8px até o texto; usa `matIconPrefix` (variante de ícone do `matPrefix`).
- O recuo à direita do texto da busca é de 16px (mínimo fixo do `mat-form-field` outline), e não os 12px do mockup.
- No celular não há largura mínima para a busca: ela encolhe até o espaço restante (ainda utilizável em 320px) e o placeholder pode ser cortado.
