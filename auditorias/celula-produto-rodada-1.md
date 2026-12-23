# Auditoria: celula-produto — rodada 1

**Spec:** `specs/celula-produto.md`
**Veredito:** aprovado

Nenhum achado crítico ou alto. Há um achado de severidade média (corrigir, salvo justificativa) e dois de severidade baixa (opcionais).

## Execução

- Testes: 17/17 passaram, ignorados: 0 (`npm run teste:componente -- shared/ui/celula-produto`, duas execuções com o mesmo resultado)
- Cobertura: linhas 100%, ramos 88,88% (mínimo: 80%). O único ramo não coberto é apontado na linha 13 de `celula-produto.ts`, a declaração da classe.
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc` com `tsconfig.spec.json` e `ngc` com `tsconfig.app.json`, sem mensagens)
- Suíte completa, lint do projeto inteiro e build de produção: não executados. Ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: mostra o nome e "SKU 30882"" | coberto (ver A-01 sobre a entrada `sku`) |
| CA-02 | "CA-02: a miniatura tem o nome acessível..."; "CA-02: sem imagem, o espaço reservado mantém o mesmo nome acessível"; "CA-02: trocar o nome atualiza o texto, a descrição da foto e a dica" | coberto |
| CA-03 | "CA-03: nome longo fica em uma linha, com 280px e reticências"; "CA-03: dentro de uma tabela, o nome longo não alarga a célula além do limite" | coberto |
| CA-04 | "COR: CA-04 nome em --cor-texto e SKU em --cor-texto-suave, sem herdar da célula", nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 4 critérios têm teste. As duas suposições e a responsividade também são testadas |
| 2. Estados | atende | Só o estado Padrão se aplica. Miniatura, espaço de 10px, posição e tamanho do SKU, largura máxima e dica são verificados |
| 3. Entradas e saídas | atende parcialmente | `nome` é testado curto, longo e trocado; `imagemUrl`, com valor e nula. `sku` só é exercitado com um valor (A-01). Não há saídas |
| 4. Qualidade das asserções | atende parcialmente | Medidas reais no navegador e consulta por papel e nome acessível. A exceção é a entrada `sku` (A-01) |
| 5. Comportamento, não implementação | atende parcialmente | Uma asserção lê um atributo interno de `app-imagem-produto` (A-02) |
| 6. Isolamento | atende | Imagem em data URL, tema e janela restaurados. A limpeza de alguns testes não ocorre se a asserção falhar (A-03) |
| 7. Acessibilidade | atende | Nome acessível da miniatura com e sem imagem; ausência de elemento interativo ou focável |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec |
| 9. Uso da biblioteca de componentes | atende | Compõe `app-imagem-produto` e `matTooltip`, como na "Base". Os testes usam `MatTooltipHarness` |
| 10. Cores do mockup | atende | Ver a conferência abaixo |
| 11. Execução | atende | Sem falha, teste ignorado ou instabilidade nas duas execuções |

## Conferência de cores

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Nome, padrão, claro / escuro | `--cor-texto` #1E2A2A / #E6EFED | igual à paleta | "COR: CA-04 nome em --cor-texto e SKU em --cor-texto-suave..." | ok |
| SKU, padrão, claro / escuro | `--cor-texto-suave` #647070 / #9FB3B1 | igual à paleta | idem | ok |
| Nome, mouse sobre o nome | `--cor-texto` | igual à paleta | "COR: Estados (Padrão): a linha não pinta fundo, nem com o mouse sobre o nome" | ok |
| Fundo da célula, com o mouse sobre o nome | transparente | transparente | idem | ok |
| Fundo da dica, claro / escuro | `--cor-inversa-fundo` #1E2A2A / #274746 | igual à paleta | "COR: Estados (Padrão): dica com fundo inverso e texto claro" | ok |
| Texto da dica | `--cor-texto-sobre-primaria` #FFFFFF | igual à paleta | idem | ok |

- O valor esperado dos testes vem de `paleta.ts`, não dos tokens. O #647070 do SKU é a alteração de contraste aprovada.
- Não há cor fixa em `celula-produto.ts`, `.html` ou `.scss`. Nenhuma cor padrão da biblioteca em uso.
- As cores do espaço reservado da miniatura pertencem a `app-imagem-produto`.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `celula-produto.spec.ts`, linhas 20 e 40 | A entrada `sku` recebe sempre "30882", e a função `criar` nem permite variá-la. Os testes continuariam passando se o template exibisse "SKU 30882" como texto fixo, sem usar a entrada | Falta teste que mostre o texto acompanhando a entrada `sku` com outro valor, como já é feito com `nome` |
| A-02 | Baixa | `celula-produto.spec.ts`, linha 131 | A asserção sobre `data-formato` depende de um atributo interno de `app-imagem-produto`. O formato miniatura já é verificado pela medida de 36px | Verificar o formato só pelo efeito visível |
| A-03 | Baixa | `celula-produto.spec.ts`, linhas 96–101 e 178–182 | A tabela criada no teste e a cor aplicada ao elemento pai só são desfeitas se todas as asserções passarem | Garantir a limpeza também em caso de falha |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

Nenhuma. A spec não apresenta contradição com `specs/decisoes-projeto.md`.

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. O desenvolvedor corrigiu em seguida os três achados (A-01 a A-03), só em `celula-produto.spec.ts`: 18/18 testes, linhas 100%, ramos 88,88%, lint sem erros. O comportamento não mudou. Sem nova auditoria, por se tratar de componente já aprovado.
