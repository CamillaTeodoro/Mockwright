# Auditoria: cabecalho-pagina — rodada 1

**Spec:** `specs/cabecalho-pagina.md`
**Veredito:** aprovado

## Execução

- Testes: 21/21, ignorados: 0. Três execuções seguidas com o mesmo resultado, sem instabilidade.
- Cobertura: linhas 100%, ramos 88,88% (mínimo: 80%). O ramo não coberto é apontado na linha 12 de `cabecalho-pagina.ts`, a declaração da classe, sem ramo escrito no código.
- Lint e tipos: ok. ESLint e Prettier rodados só na pasta do componente; `tsc` (specs) e `ngc` (aplicação) no projeto inteiro. `ng build` e a suíte completa não foram rodados nesta auditoria (são do fechamento da onda).

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | "CA-01: mostra o título como cabeçalho de nível 1, o único da tela" (inclui troca do valor) | coberto |
| CA-02 | "mostra o subtítulo quando informado"; "com subtítulo null (padrão), não renderiza o elemento"; "subtítulo vazio também não renderiza o elemento" | coberto |
| CA-03 | "une os níveis por ' / ' dentro da navegação 'Trilha', sem links"; "trilha de um nível aparece sem separador"; "com trilha vazia (padrão), a navegação não é renderizada" | coberto |
| CA-04 | "os elementos projetados com 'acoes' aparecem dentro do cabeçalho" | coberto |
| CA-05 | "COR: CA-05 título, subtítulo, trilha e fundo transparente"; "COR: CA-05 passar o mouse não muda as cores" (temas claro e escuro) | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todos os critérios têm teste que os verifica. |
| 2. Estados | atende | Só existe o estado Padrão. Tamanhos, pesos, espaços, alinhamento e margem são medidos no navegador. |
| 3. Entradas e saídas | atende | As três entradas têm teste de efeito, padrão e limites (`null`, `''`, lista vazia, um nível, título de 120 caracteres). Não há saídas. |
| 4. Qualidade das asserções | atende | Comparam texto, geometria e cor concretos. Ressalva menor em A-01. |
| 5. Comportamento, não implementação | atende | Usa papel e nome acessível na maior parte. Seletores `p`, `nav` e `mat-toolbar` só para ausência e medição. |
| 6. Isolamento | atende | Fixture nova por teste; tema e janela restaurados ao final. Sem dependências externas. |
| 7. Acessibilidade | atende | `h1` único, navegação "Trilha" e ausência de elementos interativos próprios verificados. Rótulo marcado com `i18n`. |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | Usa `mat-toolbar` com `toolbar-overrides`, sem `::ng-deep` nem classes internas. Testes usam `MatToolbarHarness` e `MatButtonHarness`. Ações fora da barra, conforme a suposição registrada. |
| 10. Cores do mockup | atende | Ver a tabela abaixo. |
| 11. Execução | atende | Tudo passa, nada ignorado, cobertura acima do mínimo. |

## Conferência de cores

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-------------------------------|-------------|------------------------|----------|
| Título, texto (padrão e com mouse em cima) | `--cor-texto` #1E2A2A / #E6EFED | igual | CA-05, os dois testes | ok |
| Subtítulo, texto | `--cor-texto-suave` #647070 / #9FB3B1 | igual | CA-05, primeiro teste | ok |
| Trilha, texto (padrão e com mouse em cima) | `--cor-texto-suave` #647070 / #9FB3B1 | igual | CA-05, os dois testes | ok |
| Fundo do componente, da barra e do título | transparente | `rgba(0, 0, 0, 0)` | CA-05, primeiro teste | ok |
| Borda e sombra da barra | nenhuma | nenhuma | CA-05, primeiro teste | ok |
| Botões projetados (secundário, primário, texto) | cores do tema nas decisões | igual nos papéis testados | COR: CA-04 | ok (ver A-02) |

- O mockup usa #6B7878 no texto suave. O valor #647070 é a alteração aprovada para contraste.
- Os 38 tokens `--cor-*` da tabela de decisões foram comparados por script com `tokens.scss` nos dois temas: nenhuma divergência.
- Nenhuma cor fixa no `.html`, `.scss` ou `.ts`.
- A barra tem fundo `--cor-superficie` no tema global; o componente o substitui por transparente, e o teste confirma.

## Achados

Nenhum achado crítico, alto ou médio.

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `cabecalho-pagina.spec.ts:96-100` | O teste do subtítulo vazio só verifica a ausência da tag `p`. Se o subtítulo passasse a usar outra tag, um elemento vazio não seria detectado. | Verificar também algo independente da tag, por exemplo que nada é acrescentado abaixo do título. |
| A-02 | Baixa | `cabecalho-pagina.spec.ts:261-275` | O nome diz que os botões projetados mantêm as cores "inclusive no hover", mas só o secundário é exercitado com o mouse em cima. | Ajustar o nome ao que é verificado ou incluir o hover do botão primário. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

Nenhuma contradição encontrada. As três suposições registradas são coerentes com o código e têm teste: ações fora da barra, `''` tratado como `null` e espaço de 16px na quebra.
