# Spec: Menu lateral

**Status:** concluído
**Seletor:** `app-menu-lateral`
**Local:** `projeto/src/app/shared/ui/menu-lateral/`
**Referência no mockup:** `.lateral` (marca, grupo "Operação", 5 itens, contador, rodapé)
**Base:** Angular Material `mat-nav-list` com `a mat-list-item` (links do roteador). Marca, contador e rodapé são marcação própria (composição).

## Propósito

Navegação principal da aplicação.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| nomeMarca | `string` | sim | — | "Lume Estoque" |
| tituloGrupo | `string` | sim | — | "Operação" |
| itens | `ItemMenu[]` | sim | — | `ItemMenu { rotulo: string; rota: string; contador?: number }` (interface exportada na pasta do componente) |
| rodape | `string` | sim | — | "Unidade Contagem · v2.4" |

## Saídas (eventos)

Nenhuma (a navegação é feita por `routerLink`).

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Coluna com fundo `--cor-primaria-escura`, padding 20px 14px, 24px entre blocos. Marca: logotipo SVG do mockup (28px, quadrado `--cor-destaque` com "L" em `--cor-primaria-escura`, arquivo em `assets/marca.svg`) + nome 17px/700 em branco. Título do grupo: 11px, maiúsculas, `--cor-menu-texto-suave`. Item: padding 9px 10px, raio 6px, texto `--cor-menu-texto`. Rodapé no fim: 12px, `--cor-menu-rodape`, borda superior `--cor-menu-borda` |
| Hover de item | ponteiro sobre item inativo | Fundo `--cor-menu-hover`, texto branco |
| Item ativo | o caminho da rota atual é exatamente a rota do item, ignorando parâmetros de consulta e fragmento (`routerLinkActive` com caminho exato e `queryParams: 'ignored'`). Em `/pedidos/10482` nenhum item fica ativo | Fundo `--cor-primaria`, texto branco, peso 600, `aria-current="page"` |
| Contador | `contador` maior que 0 | Pílula à direita do item: fundo `--cor-destaque`, texto `--cor-texto-sobre-destaque`, 11px/700. Com 0 ou ausente, não aparece |
| Carregando | não se aplica | — |
| Vazio | `itens` vazia | Marca, título e rodapé, sem itens |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

`nav` com nome acessível "Principal". Itens são links alcançáveis por Tab, ativados com Enter. Foco visível com `--cor-foco-sobre-escuro`. O contador é lido junto do item como "<rotulo>, <n> pendentes".

## Responsividade

Até 760px: vira barra horizontal (padding 10px, itens em linha com rolagem horizontal); título do grupo e rodapé ficam ocultos.

## Dependências

`MatListModule`, `RouterLink`, `RouterLinkActive`.

## Critérios de aceite

- **CA-01:** Dados 5 itens, então 5 links aparecem dentro da navegação "Principal", na ordem informada, com `href` igual à rota.
- **CA-02:** Dada a rota atual `/pedidos` ou `/pedidos?busca=x`, então só o item "Pedidos" tem `aria-current="page"`; dada `/pedidos/novo`, só "Novo pedido"; dada `/pedidos/10482`, nenhum.
- **CA-03:** Dado um item com `contador=12`, então "12" aparece no item; com `contador=0` ou sem contador, nenhuma pílula aparece.
- **CA-04:** Em largura de 760px ou menos, título do grupo e rodapé não estão visíveis e os itens ficam em linha.
- **CA-05:** `nomeMarca`, `tituloGrupo` e `rodape` aparecem com os textos informados.
- **CA-06:** `COR:` fundo do menu (`--cor-primaria-escura`), item inativo (`--cor-menu-texto`), item ativo (fundo `--cor-primaria`, texto branco), contador (fundo `--cor-destaque`, texto `--cor-texto-sobre-destaque`), título do grupo e rodapé, nos dois temas.

## Fora de escopo

Submenus, recolher o menu, ícones nos itens.

## Suposições

- O número do contador segue o formato do projeto (`1.248`), na pílula e no nome acessível. O texto é "<rotulo>, <n> pendentes" também com 1. Contador negativo, `NaN` ou ausente equivale a 0.
- Rótulo maior que o espaço é truncado em uma linha com reticências, sem tooltip; o contador continua visível.
- Medidas não definidas: item de 38px de altura (padding do mockup com a linha do projeto); contador de 17px de altura com padding lateral de 6px (o mockup usa 1px 7px, sem token de espaçamento); espaçamento entre letras do mockup na marca (0,2px) e no título (1px).
- Até 760px, a barra inteira (marca e itens) rola na horizontal, como no mockup.
- A largura da coluna (232px) é definida por quem posiciona o menu; o componente ocupa ao menos toda a altura disponível.
