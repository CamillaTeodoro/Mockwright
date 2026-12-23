# Auditoria: navegacao — rodada 1

**Spec:** `specs/navegacao.md`
**Veredito:** aprovado

## Execução

- Testes: 30/30, ignorados: 0. A pasta foi rodada 4 vezes, com o mesmo resultado. A suíte completa não foi executada (fica para o fechamento da onda).
- Cobertura da pasta: linhas 100%, ramos 93,33% (mínimo: 80%). Por arquivo, `guardas.ts` tem 83,33% de ramos; o ramo não coberto está na linha 19.
- Lint e tipos: ok (`ng lint`, `tsc --noEmit` com `tsconfig.app.json` e `tsconfig.spec.json`). Prettier ok na pasta.
- Build: não executado.

## Matriz de critérios de aceite

Todos os testes estão em `projeto/src/app/core/navegacao/rotas.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 131 (URL exata e tela exibida); l. 138-154 (8 outras URLs, com consulta, `/` e caminho desconhecido); l. 156 (após encerrar a sessão) | coberto |
| CA-02 | l. 172-180 (com e sem `retorno`); l. 165 (caso inverso: visitante abre o login sem a estrutura) | coberto |
| CA-03 | l. 182 | coberto |
| CA-04 | l. 189 (novo pedido); l. 196 (`numero=10482` por entrada do componente); l. 203 (tela de detalhe real) | coberto |
| CA-05 | l. 213-227 (os 2 casos da spec e mais 6: `12a`, `a12`, `-1`, `1.5` e caminhos com segmento extra) | coberto |
| CA-06 | l. 229; l. 237 (títulos das 7 telas); l. 268 (rota sem título) | coberto |
| CA-07 | l. 281 (cada caminho carrega o componente certo por `loadComponent`); l. 300 (sem importação estática de tela) | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 7 critérios, a tabela de rotas, as 3 guardas e a `EstrategiaTitulo` são verificados. |
| 2. Estados | atende | A spec declara todos como "não se aplica". Com e sem sessão são exercitados. |
| 3. Entradas e saídas | atende | Não há entradas nem saídas. Valores inválidos de `:numero` são testados. |
| 4. Qualidade das asserções | atende | Comparam a URL final exata e o conteúdo exibido; os dublês mostram o caminho da rota ativada. |
| 5. Comportamento, não implementação | atende | A leitura do código-fonte (l. 300) decorre do próprio CA-07. Ver A-01. |
| 6. Isolamento | atende | `SessaoService` e telas são dublês; `usuario` é redefinido em `preparar` e o título do documento é restaurado após cada teste. |
| 7. Acessibilidade | atende | A mudança do título a cada rota, única exigência da spec, é verificada. |
| 8. Legibilidade | atende | Todos os nomes citam o critério e descrevem o comportamento. |
| 9. Uso da biblioteca de componentes | atende | Usa `@angular/router`, como na "Base", e os testes usam `RouterTestingHarness`. |
| 10. Cores do mockup | não se aplica | Sem interface própria e sem testes `COR:` (registrado em "Suposições"). |
| 11. Execução | atende | Sem falhas, sem testes ignorados, sem instabilidade em 4 execuções, cobertura acima do mínimo. |

## Conferência de cores

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Nenhum (configuração de rotas e guardas) | não se aplica | não se aplica | não se aplica | sem divergência |

Não há valor de cor nos arquivos da pasta.

## Achados

Nenhum achado crítico, alto ou médio.

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `rotas.spec.ts`, l. 310 | A contagem fixa de 8 importações dinâmicas depende da forma do texto do código e quebra ao acrescentar uma rota. O teste da l. 281 já garante a lista de componentes carregados. | Avaliar a remoção dessa contagem, mantendo a verificação de importações estáticas. |
| A-02 | Baixa | `guardas.ts`, l. 19 | O valor alternativo para segmento ausente não é exercitado. Na rota `pedidos/:numero` o segundo segmento sempre existe, então é código defensivo sem efeito observável. | Opcional: cobrir com chamada direta da guarda ou manter como está. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- **Ligação pendente, a cargo do orquestrador:** `app.routes.ts` ainda exporta uma lista vazia, e `app.config.ts` usa essa lista sem registrar `EstrategiaTitulo`. Até essa ligação, nenhuma rota ou guarda funciona na aplicação, e os testes desta pasta não detectam a falta, pois montam o roteador por conta própria. Convém verificar a aplicação ligada no fechamento da onda.
- **Ordem das rotas:** a spec exige `pedidos/novo` antes de `pedidos/:numero`, e o código cumpre. Como `numeroDePedidoValido` só aceita dígitos, a ordem não altera o resultado, e por isso nenhum teste falharia se fosse invertida.
