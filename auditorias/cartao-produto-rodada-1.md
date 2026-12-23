# Auditoria: Cartão de produto — rodada 1

**Spec:** `specs/cartao-produto.md`
**Veredito:** reprovado (1 achado alto: A-01)

## Execução

- Testes: 28/28, ignorados: 0. Três execuções seguidas com o mesmo resultado, em Chromium real.
- Cobertura: linhas 100% (9/9), ramos 88,88% (8/9) (mínimo: 80%)
- Lint e tipos: ok. ESLint e Prettier rodaram na pasta do componente; a checagem de tipos rodou no projeto inteiro (`tsconfig.app.json` e `tsconfig.spec.json`).
- Build completo e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: mostra categoria, SKU, nome, estoque, preço e etiqueta"; "CA-01: sem imagem, mantém a descrição da foto..."; "CA-01: acompanha a troca do produto" | coberto |
| CA-02 | "CA-02: situação %s mostra "%s"" (`estoque-baixo` e `em-falta`) | coberto |
| CA-03 | "CA-03: "Editar" emite o produto" | coberto |
| CA-04 | "CA-04: "Repor" habilitado emite o produto" | coberto |
| CA-05 | "CA-05: sem poder repor, "Repor" fica desabilitado, a 45%, e não emite"; "COR: CA-05..." | coberto |
| CA-06 | "CA-06: é um article com o nome do produto" (papel e nome exato) | coberto |
| CA-07 | "COR: CA-07 cartão, textos e borda do rodapé"; "COR: CA-07 botões primário e secundário"; dois testes de hover; todos nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os sete critérios têm teste que verifica o comportamento. |
| 2. Estados | atende parcialmente | Desabilitado e padrão são exercitados. No padrão, "conteúdo cortado nos cantos" não é verificado de fato (A-01). |
| 3. Entradas e saídas | atende | Efeito e troca de `produto`, `podeRepor` nos dois valores, imagem nula, nome longo e nome sem espaços. As duas saídas são conferidas pela referência do objeto. |
| 4. Qualidade das asserções | atende parcialmente | O teste dos cantos passa mesmo sem o corte (A-01). A sombra só é comparada com `none` (A-02). |
| 5. Comportamento, não implementação | atende | Uso pontual de classe e atributo dos filhos (A-03). |
| 6. Isolamento | atende | Sem serviços. O tema é restaurado após cada teste. |
| 7. Acessibilidade | atende | Nomes dos botões, texto visível, ordem de foco, Enter e Espaço, e contorno de foco são verificados. |
| 8. Legibilidade | atende | Os nomes citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-card` `outlined`, `mat-card-content`, `mat-card-actions`, `mat-stroked-button` e `mat-flat-button`, com `MatCardHarness` e `MatButtonHarness`. Sem `::ng-deep` nem classe interna. |
| 10. Cores do mockup | atende | Nenhuma cor fixa no componente. O valor esperado vem de `src/testing/paleta.ts`. |
| 11. Execução | atende | Tudo passa, sem teste ignorado nem instabilidade observada. |

## Conferência de cores

Valores na ordem claro / escuro.

| Papel e estado | Cor esperada (paleta aprovada) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|--------------------------------|-------------|------------------------|----------|
| Fundo do cartão | #FFFFFF / #0E2828 | igual | COR: CA-07 cartão, textos e borda do rodapé | ok |
| Borda do cartão | #E2DED5 / #274746 | igual | idem | ok |
| Categoria e SKU | #647070 / #9FB3B1 | igual | idem | ok |
| Nome, preço e quantidade em estoque | #1E2A2A / #E6EFED | igual | idem | ok |
| Borda superior do rodapé | #E2DED5 / #274746 | igual | idem | ok |
| "Repor", fundo e texto | #0F5C5C e #FFFFFF | igual | COR: CA-07 botões primário e secundário | ok |
| "Repor" em hover | #0A4242 e #FFFFFF | igual | COR: CA-07 hover do botão primário | ok |
| "Repor" desabilitado | #0F5C5C e #FFFFFF, opacidade .45 | igual | COR: CA-05 | ok |
| "Editar", fundo, borda e texto | #FFFFFF, #E2DED5, #1E2A2A / #0E2828, #274746, #E6EFED | igual | COR: CA-07 botões primário e secundário | ok |
| "Editar" em hover, borda e texto | #0F5C5C / #7CC9C0 | igual | COR: CA-07 hover do botão secundário | ok |
| Contorno de foco dos dois botões | #0F5C5C / #7CC9C0 | igual | COR: Interação foco dos botões | ok |
| Sombra do cartão | `--sombra-cartao` de cada tema | não comparada aqui | só "diferente de `none`"; o valor é conferido em `tema-global.spec.ts` | ok, ver A-02 |
| Etiqueta (sucesso, alerta, erro) | tokens da etiqueta | não medida no cartão | testes `COR:` de `etiqueta.spec.ts` | ok, ver A-03 |
| Barra de estoque e fundo de imagem ausente | tokens dos próprios componentes | não medida no cartão | testes `COR:` dos próprios componentes | ok |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Alta | `cartao-produto.spec.ts`, l. 225-245 (pontos lidos nas l. 242-244) | O teste "o conteúdo é cortado nos cantos arredondados (pixels)" passa mesmo sem o corte. Ele lê os pixels (0,0) e (largura-1,0), que ficam fora da borda arredondada, enquanto a imagem começa em (1,1), depois da borda de 1px. Nenhum outro teste cobre esse comportamento da spec. Em uma reprodução em memória da mesma geometria (260px, borda 1px, raio 10px), com e sem `overflow: hidden` as asserções dão o mesmo resultado; o pixel (1,1) distingue os casos. | Verificar pontos que a imagem ocuparia se não fosse cortada (dentro da borda de 1px e fora da curva), nos dois cantos superiores. Confirmar que o teste falha quando o corte é retirado. |
| A-02 | Baixa | `cartao-produto.spec.ts`, l. 194 | A sombra só é comparada com `none`; uma sombra errada passaria. | Comparar com o valor aprovado de `--sombra-cartao` ou deixar a verificação só no teste do tema. |
| A-03 | Baixa | `cartao-produto.spec.ts`, l. 119-120 | O repasse da situação é verificado por marcas internas dos filhos (`data-tom` e a classe do `app-barra-estoque`), e o tom de "Em estoque" não é verificado. | Preferir o resultado visível (cor da etiqueta e da barra no cartão) e incluir a situação `em-estoque`. |

O `overflow: hidden` existe no componente (`cartao-produto.scss`, l. 20). A-01 é uma falha do teste, não do comportamento atual.

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- A spec diz que as metades do rodapé têm "metade da largura"; a seção "Suposições" já esclarece que é descontado o intervalo de 8px. Sem conflito.
- Nenhuma contradição encontrada.
