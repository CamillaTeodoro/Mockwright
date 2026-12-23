# Spec: Estrutura da aplicação

**Status:** concluído
**Seletor:** `app-estrutura`
**Local:** `projeto/src/app/core/estrutura/`
**Referência no mockup:** `.app` (menu lateral + `.principal` com `.topo` e `.conteudo`)
**Base:** Angular Material `mat-sidenav-container` com `mat-sidenav` (modo `side`, sempre aberto) e `mat-sidenav-content`, acima de 760px; até 760px, marcação própria em coluna (o `mat-sidenav` é uma gaveta lateral e não vira barra no topo pelos meios oficiais). A largura é observada com `BreakpointObserver` do `@angular/cdk/layout`

## Propósito

Moldura das telas autenticadas: menu lateral, barra superior e a área onde o roteador mostra a tela. Liga os componentes de navegação aos serviços.

## Entradas

Nenhuma (componente de rota, pai das telas protegidas).

## Saídas (eventos)

Nenhuma.

## Comportamento

- Menu lateral: `nomeMarca="Lume Estoque"`, `tituloGrupo="Operação"`, `rodape="Unidade Contagem · v2.4"`, itens: Painel (`/painel`), Pedidos (`/pedidos`, `contador` = `PedidosService.emSeparacao()`), Produtos (`/produtos`), Novo pedido (`/pedidos/novo`), Ajuda e treinamento (`/ajuda`).
- Barra superior: `usuario` = `SessaoService.usuario()`; `tema` = `TemaService.tema()`.
  - `buscar` → navega para `/pedidos` com o parâmetro de consulta `busca=<termo>`.
  - `notificacoes` → `AvisoService.mostrar('Funcionalidade em breve.')`.
  - `alternarTema` → `TemaService.alternar()`.
  - `sair` → `SessaoService.sair()` e navega para `/login`.
- Conteúdo: `<main>` com `<router-outlet>`, padding 24px 28px 40px, fundo `--cor-fundo`.
- Link "Pular para o conteúdo" como primeiro elemento focável, visível só em foco, que leva o foco ao `<main>`.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | usuário com sessão | Grade de duas colunas: menu lateral de 232px (altura total da janela, fixo ao rolar) e, à direita, barra superior e conteúdo |
| Carregando | não se aplica | — |
| Vazio | `SessaoService.usuario()` é `null` | A barra superior não é renderizada (a guarda de rota impede o acesso; ver `specs/navegacao.md`) |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Marcos: `nav` (menu), `header` (barra) e `main` (conteúdo, `tabindex="-1"` para receber o foco do link de pular). Ordem de foco: pular para o conteúdo, menu, barra superior, conteúdo.

## Responsividade

Até 760px (`BreakpointObserver` com `(max-width: 760px)`): o `mat-sidenav-container` não é renderizado; `app-menu-lateral`, `app-barra-superior` e o `<main>` ficam em coluna, nessa ordem, com o conteúdo em padding de 16px. Acima de 760px: `mat-sidenav-container`. Ao cruzar 760px com a aplicação aberta, a tela ativa é recriada e o estado local dela (por exemplo, um formulário preenchido) se perde; isso é aceito.

## Dependências

`MatSidenavModule`, `BreakpointObserver`, `RouterOutlet`, `Router`, `app-menu-lateral`, `app-barra-superior`, `PedidosService`, `SessaoService`, `TemaService`, `AvisoService`.

## Critérios de aceite

- **CA-01:** Dado um usuário com sessão, então aparecem a navegação "Principal" com os 5 itens nas rotas indicadas, a barra superior com o nome do usuário e o marco `main`.
- **CA-02:** Dado `emSeparacao` igual a 12, então o item "Pedidos" mostra "12"; quando o sinal muda para 13, o item mostra "13".
- **CA-03:** Quando a barra emite `buscar` com "café", então o roteador navega para `/pedidos` com o parâmetro de consulta `busca` igual a "café" (comparar o parâmetro, não a URL codificada).
- **CA-04:** Quando a barra emite `sair`, então `SessaoService.sair` é chamado e o roteador navega para `/login`.
- **CA-05:** Quando a barra emite `alternarTema`, então `TemaService.alternar` é chamado.
- **CA-06:** Quando a barra emite `notificacoes`, então `AvisoService.mostrar` é chamado com "Funcionalidade em breve.".
- **CA-07:** O primeiro elemento focável é o link "Pular para o conteúdo" e, ao ativá-lo, o foco vai para o `main`.
- **CA-08:** Em largura de 760px ou menos, não há `mat-sidenav-container` e o menu fica acima da barra superior, em uma coluna; acima de 760px, o menu fica à esquerda, com 232px.
- **CA-09:** `COR:` fundo do conteúdo (`--cor-fundo`), nos dois temas.

## Fora de escopo

Recolher o menu, rodapé de página, definição das rotas.

## Suposições

- O mockup não define o link "Pular para o conteúdo": fora de foco fica acima da área visível; em foco aparece no canto superior esquerdo, sobre o menu, com fundo `--cor-superficie`, texto `--cor-primaria-texto`, borda `--cor-borda` e contorno `--cor-foco-sobre-escuro` (fundo escuro atrás).
- Ativar o link leva o foco ao `main` sem alterar o endereço (o `href` seria resolvido pelo `base href` e sairia da rota atual).
- Acima de 760px a rolagem acontece dentro do `mat-sidenav-content` (o `mat-sidenav-container` tem a altura da janela); a barra superior rola junto com o conteúdo, como no mockup.
- O menu lateral não fecha com a tecla Esc (`disableClose`), por ser sempre aberto.
- (Comportamento vindo do mockup, `irPara` chama `window.scrollTo(0, 0)`.) A cada navegação concluída para outro caminho, a área que rola volta ao topo: o `mat-sidenav-content` acima de 760px e a janela até 760px. Mudança só de parâmetros de consulta ou de fragmento (como a retirada de `?busca=`) mantém a posição.
- O `main` não exibe contorno ao receber o foco programático do link de pular: não é interativo e o contorno ficaria cortado.
