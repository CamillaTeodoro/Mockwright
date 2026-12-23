# Auditoria: servicos-dados — rodada 1

**Spec:** `specs/servicos-dados.md`
**Veredito:** aprovado

Nenhum achado crítico ou alto. Ficam em aberto 1 achado médio e 3 baixos.

## Execução

- Testes: 94/94, ignorados: 0, em 8 arquivos. Três execuções (`npm run teste:componente -- core/dados`), com o mesmo resultado.
- Cobertura: linhas 100% (175/175), ramos 100% (99/99) (mínimo: 80%)
- Lint e tipos: ok para `core/dados` (ESLint na pasta, `tsc -p tsconfig.app.json` e Prettier sem erros). O `ng lint` do projeto inteiro falha com 2 erros em `projeto/src/app/features/novo-pedido/dialogo-adicionar-item/dialogo-adicionar-item.html` (linha 6). São de outro componente e não contam aqui, mas precisam estar resolvidos no fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | `pedidos.service.spec.ts:65` (todos os campos dos 7 pedidos e total) | coberto |
| CA-02 | `pedidos.service.spec.ts:142, 150, 157, 164` | coberto |
| CA-03 | `pedidos.service.spec.ts:172` | coberto |
| CA-04 | `pedidos.service.spec.ts:185` (4 colunas × 2 direções, 1.248 itens) | coberto |
| CA-05 | `pedidos.service.spec.ts:213, 240` (inclui o limite do início do dia) | coberto |
| CA-06 | `pedidos.service.spec.ts:300, 320, 327` | coberto |
| CA-07 | `pedidos.service.spec.ts:349` | coberto |
| CA-08 | `pedidos.service.spec.ts:365, 373` | coberto |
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
| 1. Cobertura da spec | atende | Todos os CAs têm teste efetivo. Lacunas só em regras de geração dos dados (A-02, A-03). |
| 2. Estados | atende | A spec não define estados visuais. Falha simulada e atraso são exercitados em todos os métodos. |
| 3. Entradas e saídas | atende | Cobre página além do fim, busca sem resultado, número inexistente ou repetido, lista vazia, limite 0 e negativo, e-mails inválidos e JSON inválido. |
| 4. Qualidade das asserções | atende parcialmente | Asserções por valor exato na maioria; exceções em A-02 e A-03. |
| 5. Comportamento, não implementação | atende | Os testes usam só os contratos e `provideDadosMock()`, sem acessar `mock/`. |
| 6. Isolamento | atende | Injetor recriado por teste; `sessionStorage` e temporizadores restaurados. |
| 7. Acessibilidade | não se aplica | Sem interface. |
| 8. Legibilidade | atende | Nomes citam o CA, a regra ou a suposição; exceção em A-04. |
| 9. Uso da biblioteca de componentes | atende | Base da spec respeitada: serviços do Angular e `date-fns`, sem dependência extra. |
| 10. Cores do mockup | não se aplica | Sem interface. Nenhum valor de cor na pasta. |
| 11. Execução | atende | Sem `skip`, `only` ou `eslint-disable`; sem instabilidade nas 3 execuções. |

## Conferência de cores

Não se aplica: serviços sem interface; não há testes `COR:` nem são exigidos.

Os dados foram conferidos contra o mockup: pedidos, produtos, reposição, indicadores, percentuais por situação e atividades batem. As diferenças de `imagemUrl` do açúcar são decisão registrada.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `projeto/src/app/core/dados/mock/painel-mock.service.ts:118` | `ultimosPedidos` é obtido com o filtro de período `este-ano`. A spec pede "os 5 mais recentes", sem recorte. Com a `DATA_ATUAL` padrão o resultado é correto; se o token for configurado para outro ano, a lista sai vazia. Constatado por leitura do código. Nenhum teste do painel varia `DATA_ATUAL`. | Fazer `ultimosPedidos` não depender do período e acrescentar teste do painel com `DATA_ATUAL` em outro ano. |
| A-02 | Baixa | `projeto/src/app/core/dados/pedidos.service.spec.ts:123-125` | A distribuição registrada em "Suposições" (11 mais recentes `em-separacao`, 20 seguintes `em-transporte`, `cancelado` nos múltiplos de 25) só é verificada por "existe ao menos um", mais o total de 12 em separação. | Verificar a distribuição descrita na suposição. |
| A-03 | Baixa | `projeto/src/app/core/dados/pedidos.service.spec.ts:119-128` | A distribuição uniforme das datas não é verificada (só extremos e ordem decrescente). O rodízio é verificado só em parte. | Verificar o intervalo constante entre datas e o rodízio na lista toda. |
| A-04 | Baixa | `projeto/src/app/core/dados/config.spec.ts:5` | O nome do teste não cita a seção da spec que cobre. | Citar "Contratos" ou "Tokens de configuração" no nome. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- `provideDadosMock()` ainda não é chamada em `projeto/src/app/app.config.ts`. A spec atribui isso ao orquestrador; falta aplicar no fechamento da onda.
- A regra de busca não diz o que fazer com espaços no início ou no fim do termo. Hoje `" #10482"` não encontra o pedido, porque o "#" só é ignorado na primeira posição. Convém definir se quem remove os espaços é a tela ou o serviço.
- A suposição sobre cópias cita só os métodos de consulta e `criar`. `SessaoService.entrar` devolve o mesmo objeto guardado no sinal `usuario`; a spec não proíbe, mas o caso não está descrito.
- Os percentuais do gráfico (14% em separação de 1.248) não correspondem aos 12 pedidos `em-separacao` da lista. Ambos vêm do mockup e a spec fixa os dois; registro apenas para ciência.
