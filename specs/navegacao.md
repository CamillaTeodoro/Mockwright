# Spec: Navegação (rotas e guardas)

**Status:** concluído
**Seletor:** não se aplica (configuração de rotas e guardas)
**Local:** `projeto/src/app/core/navegacao/` (`rotas.ts`, `guardas.ts`)
**Referência no mockup:** função `irPara` e atributos `data-pagina` / `data-ir` (navegação entre as 5 páginas); login e detalhe definidos na fase 2
**Base:** recurso do próprio Angular (`@angular/router`); sem biblioteca de componentes

## Propósito

Define as rotas da aplicação, carregadas sob demanda, e protege as telas que exigem sessão.

## Conteúdo

`rotas.ts` exporta `ROTAS: Routes`:

| Caminho | Componente (carregado com `loadComponent`) | Guardas / observações |
|---------|--------------------------------------------|------------------------|
| `login` | `app-tela-login` | `canActivate: [guardaVisitante]`; título "Entrar" |
| `` (vazio) | `app-estrutura` | `canActivate: [guardaSessao]`; pai das rotas abaixo |
| ↳ `` | redireciona para `painel` (`pathMatch: 'full'`) | |
| ↳ `painel` | `app-tela-painel` | título "Painel" |
| ↳ `pedidos` | `app-tela-pedidos` | título "Pedidos" |
| ↳ `pedidos/novo` | `app-tela-novo-pedido` | título "Novo pedido"; declarada antes de `pedidos/:numero` |
| ↳ `pedidos/:numero` | `app-tela-detalhe-pedido` | `canMatch: [numeroDePedidoValido]`; título "Pedido" |
| ↳ `produtos` | `app-tela-produtos` | título "Produtos" |
| ↳ `ajuda` | `app-tela-ajuda` | título "Ajuda e treinamento" |
| `**` | redireciona para `painel` | |

Títulos de página no formato "<título> · Lume Estoque" (`TitleStrategy` exportada como `EstrategiaTitulo`), marcados para tradução.

`guardas.ts` exporta:

- `guardaSessao: CanActivateFn`: com `SessaoService.usuario()` definido, permite; senão, devolve a `UrlTree` de `/login` com `retorno=<url pedida>`.
- `guardaVisitante: CanActivateFn`: sem sessão, permite; com sessão, devolve a `UrlTree` de `/painel`.
- `numeroDePedidoValido: CanMatchFn`: só casa quando o segmento `:numero` tem apenas dígitos (caso contrário, a rota `**` redireciona para `/painel`).

O orquestrador liga `ROTAS` em `app.routes.ts` e `app.config.ts` (`provideRouter(ROTAS, withComponentInputBinding())`, `EstrategiaTitulo`), que são arquivos compartilhados.

## Entradas

Não se aplica.

## Saídas (eventos)

Não se aplica.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | não se aplica (sem interface própria) |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

O título do documento muda a cada rota, para que leitores de tela anunciem a navegação.

## Responsividade

Não se aplica.

## Dependências

`@angular/router`, `SessaoService`, e as telas e a estrutura (referenciadas só por `loadComponent`).

## Critérios de aceite

Testes com `RouterTestingHarness`, `SessaoService` substituído por dublê e componentes de tela substituídos por componentes vazios quando necessário.

- **CA-01:** Sem sessão, quando se navega para `/produtos`, então a URL final é `/login?retorno=%2Fprodutos`.
- **CA-02:** Com sessão, quando se navega para `/login`, então a URL final é `/painel`.
- **CA-03:** Com sessão, quando se navega para `/`, então a URL final é `/painel`.
- **CA-04:** Com sessão, `/pedidos/novo` ativa a tela de novo pedido e `/pedidos/10482` ativa a tela de detalhe com `numero="10482"`.
- **CA-05:** Com sessão, `/pedidos/abc` e `/qualquer-coisa` terminam em `/painel`.
- **CA-06:** Com sessão, em `/pedidos`, o título do documento é "Pedidos · Lume Estoque".
- **CA-07:** Todas as rotas de tela usam `loadComponent` (nenhuma tela é importada estaticamente em `rotas.ts`).

## Fora de escopo

Permissões por perfil, pré-carregamento, animações de transição.

## Suposições

- `EstrategiaTitulo` fica em `rotas.ts` (não há arquivo próprio para ela no campo "Local").
- Rota sem título (nenhuma das atuais) não altera o título do documento: fica o anterior.
- `guardaSessao` guarda em `retorno` a URL já resolvida pelos redirecionamentos, com os parâmetros de consulta: `/` e caminhos desconhecidos, sem sessão, terminam em `/login?retorno=%2Fpainel`.
- As guardas só agem na navegação: a perda da sessão sem navegar não muda de tela (hoje a sessão só é encerrada por "Sair", que navega para `/login`).
- Sem testes `COR:`: não há interface própria.
