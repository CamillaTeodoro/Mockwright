# Auditoria: tela-ajuda — rodada 1

**Spec:** `specs/tela-ajuda.md`
**Veredito:** aprovado

Não há achados críticos nem altos. Há um achado médio e três baixos.

## Execução

- Testes: 20/20 em 6 de 6 execuções completas; ignorados: 0
- Só os testes de cor (`--filter="COR:"`): 6/6 em 1 execução
- Cobertura: linhas 100%, ramos 88,88% (mínimo: 80%). O ramo descoberto é apontado na linha 31 de `tela-ajuda.ts`, dentro do decorador `@Component`, e não em lógica da tela.
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc --noEmit` com `tsconfig.app.json` e `tsconfig.spec.json`)
- Build e suíte completa não foram rodados nesta auditoria; ficam para o fechamento da onda.

## Matriz de critérios de aceite

Os testes são de `tela-ajuda.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | "mostra título, subtítulo, faixa e os dois cartões"; "o cabeçalho não tem trilha nem ações" | coberto |
| CA-02 | "'Conhecer' mostra o aviso" (uma chamada, texto exato) | coberto |
| CA-03 | "o player recebe capa, duração e vídeo nulo, com o texto abaixo" (entradas do player e distância de 12px) | coberto |
| CA-04 | "chama recentes com 10 e lista as atividades devolvidas" | coberto |
| CA-05 | "pendente mostra 4 linhas de skeleton com aria-busy"; "rejeitada mostra a mensagem e 'Tentar de novo' chama recentes outra vez" | coberto |
| CA-06 | "acima de 1100px são 2 colunas iguais" (1101px); "em %ipx os cartões ficam em 1 coluna" (1100 e 390px) | coberto |
| CA-07 | "COR: CA-07 texto descritivo do vídeo"; "COR: CA-07 títulos dos cartões", nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todo critério tem teste com asserção relevante. |
| 2. Estados | atende | Padrão, carregando, erro, nova tentativa (pendente e depois resolvida) e vazio exercitados. |
| 3. Entradas e saídas | atende | A spec não tem entradas nem saídas. O repasse ao player e as chamadas aos serviços são verificados com valores exatos. |
| 4. Qualidade das asserções | atende | Compara textos, argumentos, medidas e cores. Ressalvas em A-02 e A-03. |
| 5. Comportamento, não implementação | atende parcialmente | O localizador dos cartões depende da estrutura interna da faixa (A-01). |
| 6. Isolamento | atende | `AtividadesService` e `AvisoService` são dublês. Tema, janela e ponteiro são restaurados. |
| 7. Acessibilidade | atende | Ordem de foco com e sem erro, ativação por Enter, um `h1` e dois `h2`, `aria-busy`, nome da capa. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-card` com os componentes do projeto. Harnesses de botão, cartão e lista nos testes. |
| 10. Cores do mockup | atende | Testes de cor passam nos dois temas. Nenhuma cor fixa, `::ng-deep` ou classe interna no componente. |
| 11. Execução | atende | 6 execuções completas sem falha; cobertura acima do mínimo. |

## Conferência de cores

"Igual" indica cor lida no navegador por teste rodado nesta auditoria. Nas linhas "não medida nesta tela", a existência do teste de origem foi conferida, mas ele não foi rodado.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-------------------------------|-------------|------------------------|----------|
| Texto descritivo do vídeo | `--cor-texto-suave` #647070 / #9FB3B1 | igual | COR: CA-07 texto descritivo | ok |
| Títulos dos cartões | `--cor-texto` #1E2A2A / #E6EFED | igual | COR: CA-07 títulos | ok |
| Cartões, fundo | `--cor-superficie` #FFFFFF / #0E2828 | igual | COR: Base | ok |
| Cartões, borda | `--cor-borda` #E2DED5 / #274746 | igual | COR: Base | ok |
| Topo do cartão, borda inferior | `--cor-borda` | não medida nesta tela | `tema-global.spec.ts`, "COR: cartão" | coberto no tema |
| Sombra do cartão | `--sombra-cartao` | não medida nesta tela | `tema-global.spec.ts`, "COR: cartão" | coberto no tema |
| Cabeçalho, faixa, player, lista, skeleton e mensagem de estado | conforme a spec de cada um | não medida nesta tela | testes `COR:` de cada componente | coberto no componente de origem |

O texto suave difere do mockup (#6B7878) por decisão aprovada, registrada em `specs/decisoes-projeto.md`.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `tela-ajuda.spec.ts`, função `cartoes` (`slice(1)`) | Os cartões da grade são achados descartando o primeiro `mat-card` da tela, que é um detalhe interno de `app-faixa-destaque`. Se a faixa mudar de estrutura sem mudar de comportamento, vários testes desta tela quebram ou passam a medir o cartão errado. | Localizar cada cartão pelo que o identifica para o usuário (o título), sem depender da posição nem do interior da faixa. |
| A-02 | Baixa | `tela-ajuda.spec.ts`, "COR: Base: fundo e borda dos cartões da grade" | O laço não confere quantos cartões percorre. | Garantir que são 2 cartões antes de percorrer. |
| A-03 | Baixa | `tela-ajuda.spec.ts`, CA-03 | Só o endereço da capa é comparado; nada confirma que a imagem carrega. O arquivo existe em `projeto/public/assets/ajuda/capa-separar-pedido.svg`, então não há defeito hoje. | Verificar o carregamento da capa, se o servidor de testes servir os arquivos de `public`. |
| A-04 | Baixa | `tela-ajuda.spec.ts`, "Estados (vazio)" | O teste não confere `aria-busy="false"` com lista vazia, regra registrada em "Suposições". | Incluir essa verificação no teste de vazio. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- A spec não diz para onde vai o foco depois de "Tentar de novo". O botão focado sai da tela quando o carregamento recomeça, e quem usa teclado pode perder a posição. A mesma observação foi feita na auditoria de `tela-painel`; vale uma decisão única para as telas com esse padrão.
- `projeto/src/app/app.routes.ts` está vazio, então a tela ainda não é acessível em `/ajuda`. O registro da rota cabe ao orquestrador (onda 5).

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. O desenvolvedor corrigiu em seguida os quatro achados (A-01 a A-04), só em `tela-ajuda.spec.ts`: cartões localizados pelo título, contagem de cartões no teste de cor, carregamento da capa conferido e `aria-busy="false"` no estado vazio. 20/20 testes em 5 execuções seguidas, linhas 100%, ramos 88,88%, lint sem erros. O comportamento não mudou. Sem nova auditoria, por se tratar de componente já aprovado.
