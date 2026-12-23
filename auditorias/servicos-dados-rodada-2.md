# Auditoria: servicos-dados — rodada 2

**Spec:** `specs/servicos-dados.md`
**Veredito:** aprovado

Nenhum achado crítico, alto ou médio. Ficam em aberto 2 achados de severidade baixa, um deles vindo da rodada 1.

## Execução

- Testes: 98/98, ignorados: 0, em 8 arquivos. Três execuções de `npm run teste:componente -- core/dados`, com o mesmo resultado.
- Cobertura: linhas 100% (176/176), ramos 100% (99/99) (mínimo: 80%)
- Lint e tipos: ok. ESLint e Prettier na pasta `core/dados`; `tsc` com `tsconfig.app.json` e `tsconfig.spec.json`. O `ng lint` e a suíte do projeto inteiro não foram rodados nesta rodada; cabem ao fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | `pedidos.service.spec.ts:65` | coberto |
| CA-02 | `pedidos.service.spec.ts:160, 168, 175, 192` | coberto |
| CA-03 | `pedidos.service.spec.ts:200` | coberto |
| CA-04 | `pedidos.service.spec.ts:213` (4 colunas × 2 direções, 1.248 itens) | coberto |
| CA-05 | `pedidos.service.spec.ts:241, 268` (inclui o limite do início do dia) | coberto |
| CA-06 | `pedidos.service.spec.ts:328, 348, 355` | coberto |
| CA-07 | `pedidos.service.spec.ts:377` | coberto |
| CA-08 | `pedidos.service.spec.ts:393, 401` | coberto |
| CA-09 | `produtos.service.spec.ts:23, 120, 128` | coberto |
| CA-10 | `produtos.service.spec.ts:149` | coberto |
| CA-11 | `painel.service.spec.ts:19` (valores exatos em 30 e 93) | coberto |
| CA-12 | `sessao.service.spec.ts:28, 38` | coberto |
| CA-13 | `sessao.service.spec.ts:55, 68` | coberto |
| CA-14 | `contratos.spec.ts:69` (os 13 métodos assíncronos), 92 | coberto |
| CA-15 | `contratos.spec.ts:79` (os 13 métodos, 399 ms e 400 ms) | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todos os CAs têm teste efetivo. Lacuna menor em regra de geração de produtos (A-05). |
| 2. Estados | atende | Falha simulada e atraso são exercitados em todos os métodos. |
| 3. Entradas e saídas | atende | Cobre página além do fim, busca vazia de resultado ou com espaços, número inexistente ou repetido, limite 0 e negativo, e-mails inválidos e sessão gravada inválida. |
| 4. Qualidade das asserções | atende | Distribuição, rodízio e intervalos dos pedidos agora são verificados na lista toda. |
| 5. Comportamento, não implementação | atende | Os testes usam só os contratos, os tokens e `provideDadosMock()`. |
| 6. Isolamento | atende | Injetor recriado por teste; `sessionStorage` e temporizadores restaurados. |
| 7. Acessibilidade | não se aplica | Sem interface. |
| 8. Legibilidade | atende | Nomes citam o CA, a regra ou a suposição; exceção em A-04. |
| 9. Uso da biblioteca de componentes | atende | Serviços do Angular e `date-fns`. |
| 10. Cores do mockup | não se aplica | Sem interface. |
| 11. Execução | atende | Sem `skip`, `only` ou `eslint-disable`; resultado estável nas 3 execuções. |

## Conferência de cores

Não se aplica: serviços sem interface; não há testes `COR:` nem são exigidos.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-04 | Baixa | `projeto/src/app/core/dados/config.spec.ts:5` | Continua da rodada 1: o nome do teste não cita a seção da spec que cobre. | Citar "Contratos" ou "Tokens de configuração" no nome. |
| A-05 | Baixa | `projeto/src/app/core/dados/produtos.service.spec.ts:88` | Novo: a spec pede que os 323 produtos sejam gerados de forma determinística, mas nenhum teste compara duas instâncias do serviço, como já se faz para pedidos. O código atual é determinístico (constatado por leitura). | Falta verificar que um serviço recriado devolve a mesma lista de produtos. |

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 (média) | Sim | `ultimosPedidos` sai de todos os pedidos, sem filtro de período. O teste em `painel.service.spec.ts:124` usa `DATA_ATUAL` em 2028 e falharia com o recorte antigo. |
| A-02 (baixa) | Sim | A distribuição inteira da suposição é verificada em `pedidos.service.spec.ts:123-129`. |
| A-03 (baixa) | Sim | Rodízio de clientes e pagamentos e intervalo entre datas são verificados na lista toda. |
| A-04 (baixa) | Não | Nome do teste inalterado (o arquivo é da fase 3; correção a cargo do orquestrador). |

A observação da rodada 1 sobre espaços na busca também foi tratada: suposição registrada, implementação e teste em `pedidos.service.spec.ts:182`.

## Observações sobre a spec

- `provideDadosMock()` ainda não é chamada em `projeto/src/app/app.config.ts`. A spec atribui isso ao orquestrador.
- A suposição sobre cópias cita os métodos de consulta e `criar`. `SessaoService.entrar` devolve o mesmo objeto guardado no sinal `usuario`; a spec não proíbe, mas o caso não está descrito.
- Os percentuais do gráfico (14% de 1.248 em separação) não correspondem aos 12 pedidos `em-separacao` da lista. Ambos vêm do mockup e a spec fixa os dois; registro apenas para ciência.
