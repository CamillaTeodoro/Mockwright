# Spec: Serviços de dados (mock)

**Status:** concluído
**Seletor:** não se aplica (serviços)
**Local:** `projeto/src/app/core/dados/`
**Referência no mockup:** todos os dados exibidos nas 5 telas
**Base:** recurso do próprio Angular (serviços injetáveis); sem biblioteca de componentes

## Propósito

Fornece os dados das telas por contratos abstratos, com implementação em memória que reproduz o mockup. Trocar por API real depois significa só fornecer outra implementação.

## Contratos

Cada contrato é uma classe abstrata usada como token de injeção; a implementação mock é registrada pela função `provideDadosMock()` (exportada em `core/dados/index.ts`, chamada em `app.config.ts` pelo orquestrador). Todos os métodos assíncronos devolvem `Promise` e rejeitam com `ErroDados`.

| Contrato | Membros |
|----------|---------|
| `PedidosService` | `listar(consulta: ConsultaPedidos): Promise<PaginaDe<Pedido>>`; `obter(numero: number): Promise<Pedido \| null>`; `criar(novo: NovoPedido): Promise<Pedido>`; `desfazerCriacao(numero: number): Promise<void>`; `cancelar(numeros: number[]): Promise<number[]>` (devolve os números efetivamente cancelados); `readonly emSeparacao: Signal<number>` |
| `ProdutosService` | `listar(consulta: ConsultaProdutos): Promise<PaginaDe<Produto>>`; `categorias(): Promise<string[]>`; `reposicaoPendente(): Promise<ReposicaoPendente[]>`; `todos(): Promise<Produto[]>` (para o diálogo de adicionar item) |
| `PainelService` | `carregar(): Promise<DadosPainel>` |
| `ClientesService` | `listar(): Promise<Cliente[]>` |
| `AtividadesService` | `recentes(limite: number): Promise<Atividade[]>` |
| `SessaoService` | `readonly usuario: Signal<Usuario \| null>`; `entrar(email: string, senha: string): Promise<Usuario>`; `sair(): void` |

Tokens de configuração (`core/dados/config.ts`):

- `CONFIG_MOCK: InjectionToken<{ atrasoMs: number; falhar: boolean }>`, padrão `{ atrasoMs: 400, falhar: false }`. Com `falhar: true`, todo método assíncrono rejeita com `{ mensagem: 'Falha simulada.' }` após o atraso.
- `DATA_ATUAL: InjectionToken<() => Date>`, padrão: função que devolve 23/12/2026 12:00 (a data do mockup), para que períodos e a data mínima de entrega sejam coerentes com os dados.

## Regras do mock

**Pedidos**
- 1.248 pedidos. Os 7 mais recentes são exatamente os do mockup (#10482 a #10476, com cliente, data e hora, itens, pagamento, situação e total do mockup). Os demais (#10475 para baixo) são gerados de forma determinística (sem `Math.random`): clientes e pagamentos em rodízio a partir das listas do mockup, datas e horas decrescentes, distribuídas de forma uniforme entre 24/11/2026 00:00 e 19/12/2026 16:00 (todos anteriores ao #10476 do mockup, de 19/12/2026 16:33) (todos os 1.248 pedidos ficam dentro dos últimos 30 dias de `DATA_ATUAL`), totais entre R$ 300 e R$ 6.000, situação `entregue`, exceto o necessário para que existam exatamente 12 pedidos `em-separacao` no total (valor do contador do mockup), alguns `em-transporte` e alguns `cancelado`.
- `listar`: aplica, nesta ordem, filtro de busca (sem diferenciar maiúsculas e acentos; o "#" inicial do termo é ignorado; compara com o número e com o cliente, por "contém"), situação, período (`N-dias`: data maior ou igual ao início do dia de `DATA_ATUAL` menos N−1 dias, ou seja, 17/12/2026 para 7 dias e 24/11/2026 para 30 dias; `este-ano` = ano de `DATA_ATUAL`), ordenação e paginação. `total` é a contagem após os filtros.
- `criar`: número = maior número existente + 1 (primeiro: 10483); situação `em-separacao`; data = `DATA_ATUAL`; `itens` = soma das quantidades; `total` = soma de quantidade × preço, menos o desconto percentual, arredondado a 2 casas; cliente = nome do cliente de `clienteId`; pagamento: pix → "Pix", boleto → "Boleto", cartao → "Cartão de crédito". Entra no início da lista.
- `desfazerCriacao`: remove o pedido; número inexistente rejeita com `ErroDados`.
- `cancelar`: muda para `cancelado` só os pedidos `em-separacao` ou `em-transporte`; ignora os demais e devolve os números alterados.
- `emSeparacao`: contagem de pedidos `em-separacao`, atualizada após `criar`, `desfazerCriacao` e `cancelar`.

**Produtos**
- 328 produtos. Os 4 primeiros são os cartões do mockup (SKU 10231, 20417, 30882, 40105, com nome, categoria, preço, estoque, percentual, situação e `podeRepor`: `false` só no 40105). O quinto é "Açúcar cristal 5 kg" (SKU 10377, Grãos, R$ 21,90, 54 un., 27%, `estoque-baixo`). Os demais 323 são gerados de forma determinística nas categorias Grãos, Laticínios, Bebidas, Limpeza (em rodízio), com `imagemUrl: null`, SKU de 5 dígitos único, nome "<Categoria> item <n>", preço entre R$ 2,00 e R$ 120,00 e `podeRepor: true`. Exatamente 16 deles estão `em-falta` (estoque 0, percentual 0), o que soma 17 em falta com o suco, como no indicador do mockup; os outros estão `em-estoque`, com estoque entre 50 e 1.500 e percentual entre 40 e 100.
- `imagemUrl` dos 4 primeiros: `assets/produtos/cafe.svg`, `leite.svg`, `suco.svg`, `detergente.svg` (ilustrações do mockup, criadas na fase 3). Açúcar: `null`.
- `listar`: filtro `todos`, `em-falta` (situação `em-falta`) ou nome da categoria; depois paginação.
- `categorias`: `['Grãos', 'Laticínios', 'Bebidas', 'Limpeza']`.
- `reposicaoPendente`: as 3 linhas do mockup (suco, leite, açúcar), com fornecedor, mínimo, sugestão e previsão do mockup.

**Painel**: `carregar` devolve os 4 indicadores do mockup (ícones `bar_chart`, `receipt_long`, `inventory_2`, `warning`; o último com `tom: 'erro'`, direção `sobe`, avaliação `ruim`, texto "5 itens", complemento "desde a semana passada"; "Itens em estoque" com direção `desce` e avaliação `ruim`); faturamento 2026: 63.200, 71.600, 86.300, 80.000, 103.200, 111.600, 120.000, 107.400, 134.700, 147.400, 164.000, 184.320; 2025: 44.200, 52.600, 56.800, 63.200, 69.500, 82.100, 75.800, 88.400, 96.800, 111.600, 120.000, 132.600; pedidos por situação: total 1.248, entregue 58, em-transporte 22, em-separacao 14, cancelado 6; vendas: Grãos 42.000, Laticínios 31.000, Limpeza 24.000, Bebidas 48.000, Outros 11.000; `ultimosPedidos`: os 5 mais recentes.

**Clientes**: os 7 clientes do mockup, `id` = `c1` … `c7`.

**Atividades**: as 4 do mockup (tons sucesso, alerta, info, erro), limitadas por `limite`.

**Sessão**
- `entrar`: aceita qualquer e-mail em formato válido com senha não vazia; devolve e guarda `{ nome: 'Marina Rocha', cargo: 'Supervisora de estoque', email }`. Caso contrário rejeita com `{ mensagem: 'E-mail ou senha inválidos.' }`.
- A sessão é gravada em `sessionStorage` (chave `lume-sessao`, JSON do usuário) e relida na criação do serviço. `sair` limpa o sinal e a chave. JSON inválido na chave é tratado como sem sessão.

## Entradas

Não se aplica.

## Saídas (eventos)

Não se aplica.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | não se aplica (sem interface) |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Não se aplica.

## Responsividade

Não se aplica.

## Dependências

`core/modelos`. Nenhuma biblioteca externa (datas com `Date` nativo e `date-fns` quando necessário).

## Critérios de aceite

- **CA-01:** `PedidosService.listar` com página 0, tamanho 7, data decrescente e filtros padrão devolve os 7 pedidos do mockup, na ordem, e `total` 1.248.
- **CA-02:** `listar` com `busca="bela"` devolve só pedidos cujo cliente contém "bela" (sem diferenciar maiúsculas e acentos); com `busca="10482"` ou `busca="#10482"`, o pedido 10482.
- **CA-03:** `listar` com `situacao="em-separacao"` devolve `total` 12.
- **CA-04:** `listar` ordena por número, cliente, data e total nas duas direções.
- **CA-05:** `listar` com período `7-dias` só devolve pedidos de 17/12/2026 em diante.
- **CA-06:** `criar` devolve o pedido 10483 `em-separacao` com o total calculado com desconto; `emSeparacao` passa de 12 para 13; `listar` passa a trazê-lo primeiro.
- **CA-07:** `desfazerCriacao(10483)` remove o pedido e `emSeparacao` volta a 12.
- **CA-08:** `cancelar([10482, 10480])` devolve `[10482]` (10480 está entregue) e o 10482 passa a `cancelado`.
- **CA-09:** `ProdutosService.listar` com filtro `todos`, página 0, tamanho 8 devolve `total` 328 e os 4 produtos do mockup primeiro; com `em-falta`, `total` 17 e só produtos em falta; com "Bebidas", só dessa categoria.
- **CA-10:** `reposicaoPendente` devolve as 3 linhas do mockup.
- **CA-11:** `PainelService.carregar` devolve 4 indicadores, 12 pontos por série, 4 fatias somando 100 e 5 categorias.
- **CA-12:** `SessaoService.entrar` com e-mail válido e senha não vazia define `usuario` e grava a sessão; com e-mail inválido ou senha vazia, rejeita com "E-mail ou senha inválidos.".
- **CA-13:** Um novo `SessaoService` criado com a chave gravada começa com o usuário; após `sair`, `usuario` é `null` e a chave não existe.
- **CA-14:** Com `CONFIG_MOCK.falhar = true`, os métodos rejeitam com `ErroDados`.
- **CA-15:** Os métodos só resolvem depois de `atrasoMs` (temporizadores falsos).

## Fora de escopo

HTTP, cache, autenticação real, persistência de pedidos entre recarregamentos.

## Suposições

- `criar` com `clienteId` inexistente rejeita com `ErroDados` ("Cliente não encontrado.") e não grava nada.
- Empate na ordenação mantém o pedido mais recente primeiro, nas duas direções.
- Os dados devolvidos pelos métodos de consulta e por `criar` são cópias: alterá-los não altera os dados do mock.
- E-mail em formato válido é a regra do formulário de pedido e da tela de login: `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`.
- Valor gravado em `lume-sessao` que não tenha `nome`, `cargo` e `email` textuais é tratado como sem sessão, como o JSON inválido.
- `recentes` com limite negativo devolve lista vazia, como o limite zero.
- Distribuição dos pedidos gerados (determinística): os 11 mais recentes `em-separacao`, os 20 seguintes `em-transporte` e, no restante, `cancelado` nos índices múltiplos de 25 e `entregue` nos demais.
- A busca apara os espaços do início e do fim do termo antes de ignorar o "#" inicial.
