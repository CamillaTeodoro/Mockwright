# Auditoria: tabela-produtos — rodada 1

**Spec:** `specs/tabela-produtos.md`
**Veredito:** aprovado

Nenhum achado crítico ou alto. Há um achado de severidade média (corrigir, salvo justificativa) e três de severidade baixa (opcionais).

## Execução

- Testes: 41/41, ignorados: 0. Três execuções em Chromium, com o mesmo resultado.
- Cobertura: linhas 100%, ramos 88,88% (mínimo: 80%). O relatório aponta só a linha 32 de `tabela-produtos.ts` (declaração da classe).
- Lint e tipos: ok. ESLint e Prettier na pasta do componente, `tsc --noEmit` com `tsconfig.app.json` e `tsconfig.spec.json`, sem erros.
- Build de produção e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

Todos os testes estão em `tabela-produtos.spec.ts`.

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: 4 produtos geram 4 linhas..." (l. 109) e "CA-01: a barra de estoque e a imagem recebem os dados..." (l. 127) | coberto, com ressalva na precisão das asserções (A-01) |
| CA-02 | "CA-02: "Editar" emite editar com o produto da linha" (l. 140) | coberto |
| CA-03 | "CA-03: com podeRepor=true..." (l. 150) e "CA-03: com podeRepor=false..." (l. 160) | coberto |
| CA-04 | "COR: CA-04 cabeçalho, células e borda de linha" (l. 363), nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 4 critérios têm teste. As três suposições também: categoria longa (l. 288), lista vazia (l. 235) e ações à direita (l. 217-220). |
| 2. Estados | atende | Padrão e Desabilitado exercitados. A lista vazia é testada mesmo sem ser estado da spec. |
| 3. Entradas e saídas | atende | `produtos` testada com 4, 2, 1 e 0 itens, troca em execução e ordem preservada. `editar` e `repor` conferidos pela identidade do objeto e pela não emissão do outro evento. |
| 4. Qualidade das asserções | atende parcialmente | Asserções reais, com medidas no navegador. A exceção é o teste principal de CA-01 (A-01). |
| 5. Comportamento, não implementação | atende | Consultas por papel, nome acessível e harness na maior parte. Os seletores internos do Material servem só para ler cor e camada de estado, o que as decisões permitem em `.spec.ts`. |
| 6. Isolamento | atende | Componente sem serviços. Tema, janela e ponteiro restaurados. Uma limpeza não ocorre se a asserção falhar (A-04). |
| 7. Acessibilidade | atende | Nome da tabela (l. 253), nome da coluna "Ações" (l. 187), nomes "Editar/Repor <nome>", ordem de Tab com contorno de foco (l. 259), Enter e Espaço (l. 276). |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-table`, `mat-stroked-button`, `mat-flat-button` e `matTooltip`, com os harnesses correspondentes. Reutiliza `app-celula-produto`, `app-barra-estoque` e `app-etiqueta`. |
| 10. Cores do mockup | atende | Ver a tabela abaixo. |
| 11. Execução | atende | Tudo passa, sem teste ignorado, estável nas três execuções. |

## Conferência de cores

Não há cor fixa, `::ng-deep` nem classe interna do Material nos arquivos do componente. "Igual" significa que o teste `COR:` leu a cor no navegador e ela coincidiu com a paleta, nos dois temas.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste (linha) | Situação |
|----------------|-------------------------------|-------------|---------------|----------|
| Cabeçalho, fundo | `--cor-superficie-suave` #FAF9F5 / #133131 | igual | 363 | ok |
| Cabeçalho, texto | `--cor-texto-suave` #647070 / #9FB3B1 | igual | 363 | ok |
| Cabeçalho, borda inferior | `--cor-borda` #E2DED5 / #274746 | igual | 363 | ok |
| Células e categoria, texto | `--cor-texto` #1E2A2A / #E6EFED | igual | 363 | ok |
| Linha, borda inferior (exceto a última) | `--cor-borda` | igual | 363 | ok |
| Tabela e linha em repouso, fundo | `--cor-superficie` #FFFFFF / #0E2828 | igual | 363 e 450 | ok |
| Linha, fundo (hover) | `--cor-superficie-suave` | igual | 450 | ok |
| Nome do produto e quantidade | `--cor-texto` | igual | 385 | ok |
| SKU | `--cor-texto-suave` | igual | 385 | ok |
| Barra de estoque, trilho | `--cor-borda` | igual | 393 | ok |
| Barra, "em estoque" | `--cor-sucesso` #2E8B57 | igual | 393 | ok |
| Barra, "estoque baixo" | `--cor-destaque` #E8A33D | igual | 393 | ok |
| Barra, "em falta" | transparente | transparente | 393 | ok |
| Etiqueta "Em estoque", texto e fundo | #28794C / #6FAF8B; #E3F3EA / #153E32 | igual | 411 | ok |
| Etiqueta "Estoque baixo", texto e fundo | #976002 / #CA9842; #FBF0D9 / #333920 | igual | 411 | ok |
| Etiqueta "Em falta", texto e fundo | #B83F28 / #D78171; #FBE6E1 / #362E29 | igual | 411 | ok |
| "Editar" em repouso (fundo, borda, texto) | `--cor-superficie`, `--cor-borda`, `--cor-texto` | igual | 424 | ok |
| "Editar" em hover, borda e texto | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | 460 | ok |
| "Repor", fundo (repouso / hover) | #0F5C5C / #0A4242 | igual | 424 e 472 | ok |
| "Repor", texto (repouso e hover) | #FFFFFF | igual | 424 e 472 | ok |
| "Repor" desabilitado, também com o ponteiro em cima | mesmas cores, opacidade .45 | igual | 436 | ok |
| Botões, contorno de foco | `--cor-foco` #0F5C5C / #7CC9C0 | igual | 483 | ok |
| Dica da categoria, fundo e texto | #1E2A2A / #274746; #FFFFFF | igual | 494 | ok |
| Miniatura sem imagem, fundo e ícone | tokens de `app-imagem-produto` | não lida nesta tabela | testes de `imagem-produto.spec.ts` | ok; papel de `app-imagem-produto` |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `tabela-produtos.spec.ts`, l. 109-125 | O teste de CA-01 junta as células da linha em um texto e procura cada parte com `toContain`. (a) Trechos parciais passam: "0 un." do produto em falta também seria aceito com "640 un." ou "1.240 un.". (b) A coluna não é conferida: se o conteúdo de Categoria e Situação fosse trocado sob os títulos, este teste e o de ordem dos cabeçalhos (l. 175) continuariam passando. Pela leitura, o código está correto. | Conferir o texto de cada célula na coluna correspondente, com a quantidade exata. |
| A-02 | Baixa | `tabela-produtos.spec.ts`, l. 376-380 | O comentário diz que a última linha não tem borda própria, mas o teste só a exclui da verificação. | Opcional: verificar a ausência de borda na última linha. |
| A-03 | Baixa | `tabela-produtos.spec.ts`, l. 315-332 | Os casos de 760px e 375px limitam o componente a 343px. Os dois exercitam quase a mesma situação. | Deixar a largura vir da janela em cada caso, ou manter um só caso com nome que diga "contêiner estreito". |
| A-04 | Baixa | `tabela-produtos.spec.ts`, l. 334-344 | A grade criada no teste só é removida do documento se todas as asserções passarem. | Garantir a limpeza também em caso de falha. |

A-02, A-03 e A-04 repetem achados já registrados em `auditorias/tabela-reposicao-rodada-1.md`.

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- CA-04 não lista hover da linha, botões, barra, etiquetas nem dica, embora as decisões do projeto definam essas cores. Os testes já as cobrem.
- "Dependências" não cita `MatTooltipModule`, exigido pela suposição sobre categoria longa.
- A categoria truncada só mostra a dica ao passar o mouse, pois a célula não recebe foco. O texto completo continua no DOM para leitores de tela. Segue a decisão global de conteúdo longo; cabe ao usuário confirmar no encerramento.

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. O desenvolvedor corrigiu em seguida os quatro achados (A-01 a A-04), só em `tabela-produtos.spec.ts`: texto exato por coluna em CA-01, última linha sem borda, largura vinda da janela em 760px e 375px e limpeza em `finally`. 41/41 testes em 5 execuções seguidas, linhas 100%, ramos 88,88%, lint sem erros. O comportamento não mudou. Sem nova auditoria, por se tratar de componente já aprovado.
