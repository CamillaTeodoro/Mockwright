# Auditoria: Cartão de produto — rodada 2

**Spec:** `specs/cartao-produto.md`
**Veredito:** aprovado (nenhum achado em aberto)

## Execução

- Testes: 35/35, ignorados: 0. Duas execuções seguidas com o mesmo resultado, em Chromium real.
- Cobertura: linhas 100% (9/9), ramos 88,88% (8/9) (mínimo: 80%)
- Lint e tipos: ok. ESLint e Prettier rodaram na pasta do componente; a checagem de tipos rodou no projeto inteiro.
- Build completo e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: mostra categoria, SKU, nome, estoque, preço e etiqueta"; "CA-01: sem imagem, mantém a descrição da foto..."; "CA-01: acompanha a troca do produto" | coberto |
| CA-02 | "CA-02: situação %s mostra "%s"" (três situações); "COR: CA-02 situação %s nas cores da etiqueta e da barra" | coberto |
| CA-03 | "CA-03: "Editar" emite o produto" | coberto |
| CA-04 | "CA-04: "Repor" habilitado emite o produto" | coberto |
| CA-05 | "CA-05: sem poder repor, "Repor" fica desabilitado, a 45%, e não emite"; "COR: CA-05..." | coberto |
| CA-06 | "CA-06: é um article com o nome do produto" (papel e nome exato) | coberto |
| CA-07 | "COR: CA-07 cartão, textos e borda do rodapé"; "COR: CA-07 botões primário e secundário"; dois testes de hover; todos nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os sete critérios têm teste que verifica o comportamento. |
| 2. Estados | atende | Padrão (medidas, fontes, corte nos cantos) e desabilitado são exercitados. |
| 3. Entradas e saídas | atende | Efeito e troca de `produto`, `podeRepor` nos dois valores, as três situações, imagem nula, nome longo e nome sem espaços. |
| 4. Qualidade das asserções | atende | O teste dos cantos agora lê pontos que distinguem o cartão com e sem corte. |
| 5. Comportamento, não implementação | atende | Os testes de cor leem duas classes internas do Material, para a camada de estado e o preenchimento da barra; é o padrão das specs do projeto. |
| 6. Isolamento | atende | Sem serviços. O tema é restaurado após cada teste. |
| 7. Acessibilidade | atende | Nomes dos botões, texto visível, ordem de foco, Enter e Espaço, e contorno de foco são verificados. |
| 8. Legibilidade | atende | Os nomes citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-card` `outlined`, `mat-card-content`, `mat-card-actions`, `mat-stroked-button` e `mat-flat-button`. |
| 10. Cores do mockup | atende | Nenhuma cor fixa no componente. O valor esperado vem da paleta de testes. |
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
| Etiqueta "Em estoque", texto e fundo | #28794C e #E3F3EA / #6FAF8B e #153E32 | igual | COR: CA-02 situação em-estoque | ok |
| Etiqueta "Estoque baixo", texto e fundo | #976002 e #FBF0D9 / #CA9842 e #333920 | igual | COR: CA-02 situação estoque-baixo | ok |
| Etiqueta "Em falta", texto e fundo | #B83F28 e #FBE6E1 / #D78171 e #362E29 | igual | COR: CA-02 situação em-falta | ok |
| Preenchimento da barra: em estoque, baixo, em falta | #2E8B57, #E8A33D, transparente | igual | COR: CA-02 (três situações) | ok |
| "Repor", fundo e texto | #0F5C5C e #FFFFFF | igual | COR: CA-07 botões primário e secundário | ok |
| "Repor" em hover | #0A4242 e #FFFFFF | igual | COR: CA-07 hover do botão primário | ok |
| "Repor" desabilitado | #0F5C5C e #FFFFFF, opacidade .45 | igual | COR: CA-05 | ok |
| "Editar", fundo, borda e texto | #FFFFFF, #E2DED5, #1E2A2A / #0E2828, #274746, #E6EFED | igual | COR: CA-07 botões primário e secundário | ok |
| "Editar" em hover, borda e texto | #0F5C5C / #7CC9C0 | igual | COR: CA-07 hover do botão secundário | ok |
| Contorno de foco dos dois botões | #0F5C5C / #7CC9C0 | igual | COR: Interação foco dos botões | ok |
| Sombra do cartão | `--sombra-cartao` de cada tema | não medida neste componente | "COR: cartão" em `src/app/tema-global.spec.ts` | ok; a sombra vem do tema global |
| Trilho da barra e fundo de imagem ausente | tokens dos próprios componentes | não medida aqui | testes dos próprios componentes | ok |

## Achados

Nenhum.

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 (alta) | sim | O teste (l. 225-248) lê agora (1,1) e (largura-2,1), dentro da borda e fora da curva. Em uma reprodução em memória da mesma geometria, com corte os dois pontos têm a cor do fundo de contraste; sem corte têm a cor do espaço da imagem, e as asserções falhariam. |
| A-02 (baixa) | sim | A comparação com `none` foi retirada e a verificação ficou só no teste do tema, que compara a sombra com os valores exatos nos dois temas. |
| A-03 (baixa) | sim | O repasse da situação é verificado pela cor exibida da etiqueta e da barra, com `em-estoque` incluída, nos dois temas. |

## Observações sobre a spec

- Nenhuma contradição encontrada.
- Fora do componente, para o orquestrador: o comentário em `projeto/src/app/shared/ui/indicador/indicador.scss` (l. 11-12) diz que o Material vence a sombra global. Isso parece desatualizado, porque `projeto/src/styles/_pecas.scss` já aplica a sombra pelo token de elevação. Não afeta este cartão.
