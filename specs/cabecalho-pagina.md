# Spec: Cabeçalho de página

**Status:** concluído
**Seletor:** `app-cabecalho-pagina`
**Local:** `projeto/src/app/shared/ui/cabecalho-pagina/`
**Referência no mockup:** `.trilha` + `.cabecalho` (todas as telas)
**Base:** Angular Material `mat-toolbar` (fundo transparente, altura automática), com título e ações compostos por marcação própria

## Propósito

Abre cada tela com trilha opcional, título, subtítulo e ações à direita.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| titulo | `string` | sim | — | Título da tela (`h1`) |
| subtitulo | `string \| null` | não | `null` | Texto abaixo do título |
| trilha | `string[]` | não | `[]` | Níveis da trilha, exibidos unidos por " / " |

Conteúdo projetado: elementos com o atributo `acoes` (`<ng-content select="[acoes]">`) ficam à direita.

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Trilha (12px, `--cor-texto-suave`, 6px abaixo) quando houver; `h1` 22px/700 em `--cor-texto`; subtítulo em `--cor-texto-suave` 2px abaixo; ações alinhadas à direita e à base, com 8px entre elas; margem inferior de 20px; fundo transparente; sem padding lateral |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

O título é o único `h1` da tela. A trilha é texto simples (sem links), dentro de `nav` com nome acessível "Trilha". Sem elementos interativos próprios.

## Responsividade

As ações quebram para a linha de baixo quando não cabem (`flex-wrap`).

## Dependências

`MatToolbarModule`.

## Critérios de aceite

- **CA-01:** Dado `titulo="Pedidos"`, então existe um cabeçalho de nível 1 com o texto "Pedidos".
- **CA-02:** Dado `subtitulo`, então o texto aparece; com `null`, nenhum elemento de subtítulo é renderizado.
- **CA-03:** Dada `trilha=['Operação','Pedidos']`, então aparece "Operação / Pedidos" dentro da navegação "Trilha"; com trilha vazia, a navegação não é renderizada.
- **CA-04:** Dado um botão projetado com o atributo `acoes`, então ele aparece dentro do cabeçalho.
- **CA-05:** `COR:` título (`--cor-texto`), subtítulo e trilha (`--cor-texto-suave`) e fundo transparente, nos dois temas.

## Fora de escopo

Trilha com links, botão voltar.

## Suposições
- A `mat-toolbar` contém só a trilha, o título e o subtítulo; as ações ficam ao lado dela, dentro do componente. Dentro da barra, o Material recolore os botões projetados de texto e de contorno (verificado nos estilos do `MatToolbar`), o que quebraria as cores do tema.
- Subtítulo vazio (`''`) é tratado como `null`: nenhum elemento é renderizado.
- Espaço de 16px entre o bloco de textos e as ações, inclusive quando elas quebram para a linha de baixo (`gap` de `.cabecalho` no mockup). As ações também quebram entre si quando não cabem numa linha.
