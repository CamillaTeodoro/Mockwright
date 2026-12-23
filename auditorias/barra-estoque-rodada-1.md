# Auditoria: barra-estoque — rodada 1

**Spec:** `specs/barra-estoque.md`
**Veredito:** reprovado (1 achado alto)

## Execução

- Testes: 18/18, ignorados: 0 (`npm run teste:componente -- shared/ui/barra-estoque`, Chromium)
- Cobertura: linhas 100%, ramos 100% (mínimo: 80%)
- Lint e tipos: ok. ESLint e Prettier rodados na pasta do componente; `tsc --noEmit` rodado em `tsconfig.app.json` e `tsconfig.spec.json`, sem erros
- Build e suíte completa não foram executados (ficam para o fechamento da onda)

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | `CA-01: informa no progressbar o percentual recebido` (harness, `aria-valuenow`, nome acessível e largura) | coberto |
| CA-02 | `CA-02: exibe a quantidade com separador de milhar e "un."` | coberto |
| CA-03 | `CA-03: limita o percentual...` (150 para 100, -5 para 0) | coberto |
| CA-04 | `CA-04: em falta não mostra preenchimento e exibe "0 un."` e `CA-04: em falta não pinta preenchimento mesmo com percentual acima de zero` | coberto |
| CA-05 | `COR: CA-05 preenchimento...` e `COR: CA-05 trilho e texto em...`, nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 5 critérios têm teste efetivo |
| 2. Estados | atende parcialmente | As três situações são exercitadas; a forma da barra no estado Padrão não é verificada por completo (A-01) |
| 3. Entradas e saídas | atende | As três entradas têm teste de efeito; limites testados; não há saídas |
| 4. Qualidade das asserções | atende parcialmente | A asserção de raio passa com o preenchimento sem recorte (A-01) |
| 5. Comportamento, não implementação | atende | Os seletores internos do Material só aparecem na spec de teste, para medir e ler cor, como as decisões permitem |
| 6. Isolamento | atende | Tema e janela são restaurados em `afterEach` |
| 7. Acessibilidade | atende | Papel, nome "Nível de estoque" e valor verificados; componente não interativo |
| 8. Legibilidade | atende | Nomes descritivos, com o critério citado |
| 9. Uso da biblioteca de componentes | atende | `mat-progress-bar` em modo `determinate`, `progress-bar-overrides` e `MatProgressBarHarness` |
| 10. Cores do mockup | atende | Ver a conferência abaixo; ressalva baixa em A-02 |
| 11. Execução | atende | Tudo passa, sem testes ignorados |

## Conferência de cores

A cor exibida é a que os testes `COR:` compararam com `src/testing/paleta.ts`, que confere com a paleta aprovada nos papéis abaixo.

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Preenchimento, em-estoque | #2E8B57 (claro e escuro) | igual | `COR: CA-05 preenchimento em-estoque` | ok |
| Preenchimento, estoque-baixo | #E8A33D (claro e escuro) | igual | `COR: CA-05 preenchimento estoque-baixo` | ok |
| Preenchimento, em-falta | nenhum (transparente) | transparente (testado no claro) | `CA-04: em falta não pinta preenchimento...`, sem prefixo `COR:` | ok, ver A-02 |
| Trilho, três situações | #E2DED5 claro / #274746 escuro | igual | `COR: CA-05 trilho e texto` | ok |
| Texto da quantidade (herdado) | #1E2A2A claro / #E6EFED escuro | igual | `COR: CA-05 trilho e texto` | ok |

No código:
- Os valores em `tokens.scss` são iguais aos da paleta.
- O trilho é configurado no tema global (`src/styles/_pecas.scss`, linhas 97 a 104).
- Não há cor com valor fixo no componente. `transparent` é usado só para a ausência de preenchimento prevista na spec.
- Nenhuma cor padrão da biblioteca está em uso.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Alta | `barra-estoque.scss`, bloco `mat-progress-bar` (final do arquivo); `barra-estoque.spec.ts`, linha 96 | A spec exige raio de 99px e afirma, em "Suposições", que o início do preenchimento é recortado pelo trilho. Isso não ocorre: no Material o preenchimento é irmão do trilho, não filho, e o raio do trilho não o recorta. O canto esquerdo do preenchimento fica reto e cobre o canto arredondado do trilho (evidência abaixo). O teste da linha 96 só lê o `borderRadius` do trilho e por isso passa com o defeito. | Fazer o início do preenchimento seguir o raio de 99px, por meio que não use classe interna do Material nem `::ng-deep`. Falta teste que falhe quando o preenchimento não é recortado no início; ler só o raio do trilho não basta. |
| A-02 | Baixa | `barra-estoque.spec.ts`, linhas 70 a 75 | A ausência de preenchimento em `em-falta` só é verificada no tema claro e em teste sem o prefixo `COR:`; fica fora de uma execução filtrada por `COR:`. | Incluir o preenchimento de `em-falta` nos testes `COR:` dos dois temas. |

**Evidência de A-01.** Pixels medidos no Chromium com escala 8x, usando o CSS real do `mat-progress-bar` 22.3.4, uma reprodução da marcação dele e os valores do tema (90x6px, 82%). Foi uma reprodução em memória, não o componente dentro da aplicação.

| Ponto medido | Como implementado | Controle, com recorte no elemento da barra |
|--------------|-------------------|--------------------------------------------|
| Canto superior esquerdo | rgb(46,139,87), verde do preenchimento | branco, cor da página |
| Canto superior direito (trilho) | branco (arredondado) | branco |

Nem o componente nem os estilos globais aplicam raio ou recorte ao elemento `mat-progress-bar`.

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- A primeira suposição descreve como comportamento "do `mat-progress-bar` como é" um recorte que o Material não faz. O texto precisa ser ajustado conforme a solução de A-01. Manter o início reto seria mudar a spec e se afastar mais do mockup, onde trilho e preenchimento são arredondados.
- A mesma suposição diz que a ponta direita reta é inevitável no Material. Não foi tratada como achado, por estar registrada na spec, mas é uma divergência visível do mockup para o usuário confirmar no encerramento.
