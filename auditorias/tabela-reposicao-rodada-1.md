# Auditoria: tabela-reposicao — rodada 1

**Spec:** `specs/tabela-reposicao.md`
**Veredito:** aprovado

Nenhum achado crítico ou alto. Há um achado de severidade média (corrigir, salvo justificativa) e três de severidade baixa (opcionais).

## Execução

- Testes: 26/26, ignorados: 0. Duas execuções em Chromium, com o mesmo resultado.
- Cobertura: linhas 100%, ramos 88,88% (mínimo: 80%). O único ramo não coberto é apontado na linha 26 de `tabela-reposicao.ts` (declaração da classe).
- Lint e tipos: ok. `ng lint` do projeto, ESLint e Prettier na pasta do componente, `tsc --noEmit` com `tsconfig.app.json` e `tsconfig.spec.json`, sem erros.
- Build de produção e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

Todos os testes estão em `tabela-reposicao.spec.ts`.

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: as 3 linhas do mockup mostram produto, SKU e demais colunas" (l. 99), via `MatTableHarness` | coberto |
| CA-02 | "CA-02: mínimo sem unidade e sugestão com "un.", com separador de milhar" (l. 115) | coberto |
| CA-03 | "CA-03: lista vazia mostra a mensagem e nenhuma tabela nem cabeçalho" (l. 127) | coberto |
| CA-04 | "COR: CA-04 cabeçalho, células e bordas de linha" (l. 299), nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende parcialmente | Os 4 critérios têm teste que os verifica de fato. Uma regra das suposições não tem teste (A-01). |
| 2. Estados | atende | Padrão e Vazio exercitados, com a transição nos dois sentidos (l. 135). |
| 3. Entradas e saídas | atende | `itens` testada com 3, 2, 1 e 0 linhas, troca em execução, ordem preservada (l. 188), estoque zero, imagem nula e fornecedor longo. |
| 4. Qualidade das asserções | atende | Textos exatos, medidas reais no navegador, valor da barra por item. A exceção é o caso de 760px (A-02). |
| 5. Comportamento, não implementação | atende | Consultas por papel, nome acessível e harness na maior parte. |
| 6. Isolamento | atende | Componente sem serviços. Tema, janela e ponteiro restaurados. Uma limpeza não ocorre se a asserção falhar (A-04). |
| 7. Acessibilidade | atende | Nome acessível da tabela (l. 198), ausência de elemento interativo e de parada de Tab (l. 206), nome acessível da miniatura sem imagem (l. 176). |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-table` e `matTooltip`; reutiliza `app-celula-produto`, `app-barra-estoque` e `app-mensagem-estado`. |
| 10. Cores do mockup | atende | Ver a tabela abaixo. |
| 11. Execução | atende | Tudo passa, sem teste ignorado, estável nas duas execuções. |

## Conferência de cores

Nenhuma cor fixa, `::ng-deep` ou classe interna do Material nos arquivos do componente.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste (linha) | Situação |
|----------------|-------------------------------|-------------|---------------|----------|
| Cabeçalho, fundo | `--cor-superficie-suave` #FAF9F5 / #133131 | igual | 299 | ok |
| Cabeçalho, texto | `--cor-texto-suave` #647070 / #9FB3B1 | igual | 299 | ok |
| Cabeçalho, borda inferior | `--cor-borda` #E2DED5 / #274746 | igual | 299 | ok |
| Células, nome do produto, fornecedor e quantidade | `--cor-texto` #1E2A2A / #E6EFED | igual | 299 | ok |
| SKU, texto | `--cor-texto-suave` #647070 / #9FB3B1 | igual | 299 | ok |
| Linha, borda inferior (exceto a última) | `--cor-borda` #E2DED5 / #274746 | igual | 299 | ok |
| Tabela, fundo | `--cor-superficie` #FFFFFF / #0E2828 | igual | 299 | ok |
| Linha, fundo (hover) | `--cor-superficie-suave` #FAF9F5 / #133131 | igual | 340 | ok |
| Barra de estoque, trilho | `--cor-borda` #E2DED5 / #274746 | igual | 325 | ok |
| Barra de estoque, preenchimento "estoque baixo" | `--cor-destaque` #E8A33D | igual | 325 | ok |
| Barra de estoque, preenchimento "em falta" | transparente | transparente | 325 | ok |
| Dica do fornecedor, fundo | `--cor-inversa-fundo` #1E2A2A / #274746 | igual | 350 | ok |
| Dica do fornecedor, texto | `--cor-texto-sobre-primaria` #FFFFFF | igual | 350 | ok |
| Estado vazio, ícone e texto | `--cor-texto-suave` #647070 / #9FB3B1 | igual | 361 | ok |
| Miniatura sem imagem, fundo e ícone | tokens de `app-imagem-produto` | não lida nesta tabela | testes de `imagem-produto.spec.ts` | ok; papel de `app-imagem-produto` |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `tabela-reposicao.spec.ts`, l. 229 e 350 | A spec (Suposições) diz que o fornecedor tem `matTooltip` com o texto completo "também quando cabe". Os dois testes da dica usam só o nome longo: continuariam passando se a dica aparecesse apenas em texto truncado. Pela leitura, o código está correto. | Falta teste da dica para um fornecedor curto, que cabe na coluna. |
| A-02 | Baixa | `tabela-reposicao.spec.ts`, l. 251-256 | Os casos de 760px e 375px limitam a largura do componente a 343px. Os dois exercitam a mesma situação. | Deixar a largura vir da janela em cada caso, ou manter um só caso com nome que diga "contêiner estreito". |
| A-03 | Baixa | `tabela-reposicao.spec.ts`, l. 149 e 311 | A ausência de borda na última linha, registrada nas suposições, não é verificada. Os algarismos tabulares das colunas numéricas também não têm teste. | Opcional: acrescentar as verificações aqui ou no teste do tema global. |
| A-04 | Baixa | `tabela-reposicao.spec.ts`, l. 273-283 | A grade criada no teste só é removida do documento se todas as asserções passarem. | Garantir a limpeza também em caso de falha. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- CA-04 não lista hover da linha, barra de estoque, dica nem estado vazio, embora as decisões do projeto definam essas cores. Os testes já as cobrem.
- "Dependências" não cita `MatTooltipModule`, exigido pela suposição sobre o fornecedor.
- O nome completo do fornecedor truncado só aparece ao passar o mouse, pois a célula não recebe foco. Segue a decisão global de conteúdo longo; cabe ao usuário confirmar no encerramento.
- O açúcar aparece sem miniatura ilustrada, diferente do mockup. A divergência já está registrada em `specs/decisoes-projeto.md` (seção "Ativos").

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. O desenvolvedor corrigiu em seguida os quatro achados (A-01 a A-04), só em `tabela-reposicao.spec.ts`: 29/29 testes em 5 execuções seguidas, linhas 100%, ramos 88,88%, lint sem erros. O comportamento não mudou. Sem nova auditoria, por se tratar de componente já aprovado.
