# Auditoria: etiqueta — rodada 1

**Spec:** `specs/etiqueta.md`
**Veredito:** aprovado

Nenhum achado crítico, alto ou médio. Há dois achados de severidade baixa, opcionais.

## Execução

- Testes: 12/12 passaram, ignorados: 0 (`npm run teste:componente -- shared/ui/etiqueta --coverage`)
- Suíte completa do projeto: 84/84 passaram (11 arquivos)
- Cobertura do componente: linhas 100%, ramos 100% (mínimo: 80%)
- Lint e tipos: ok (`npm run lint`, `ngc` com `tsconfig.app.json`, `tsc` com `tsconfig.spec.json`); Prettier ok
- Build de produção: não executado, porque gravaria em `dist/`

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: mostra o texto recebido"; "CA-01: acompanha a troca de texto e tom" | coberto |
| CA-02 | "COR: CA-02 tom sucesso / alerta / erro / info", nos temas claro e escuro (8 casos) | coberto |
| CA-03 | "CA-03: não é alcançável por Tab nem tem papel de botão" | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 3 critérios têm teste que os verifica de fato. |
| 2. Estados | atende | Só existe o estado Padrão. Raio, fonte, peso, padding, ausência de quebra e ausência de recuo são verificados. |
| 3. Entradas e saídas | atende | `tom` testado nos 4 valores e na troca; `texto` testado no valor inicial e na troca. Não há eventos. As duas entradas são obrigatórias e tipadas. |
| 4. Qualidade das asserções | atende | Comparam valores exatos; não há teste que só verifica a criação. |
| 5. Comportamento, não implementação | atende | O seletor `mat-chip` serve para ler estilo computado, o que `decisoes-projeto.md` permite em `.spec.ts`. |
| 6. Isolamento | atende | Cada teste cria o próprio fixture; o tema volta a claro no `afterEach`. |
| 7. Acessibilidade | atende | O teste usa Tab real entre dois botões e confere que só esses dois têm papel de botão. |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério. O teste da pílula não cita CA porque a spec não tem um para isso. |
| 9. Uso da biblioteca de componentes | atende | `mat-chip` (variante básica) dentro de `mat-chip-set`, conforme a spec e suas suposições. Usa `MatChipHarness` e `MatChipSetHarness`. Sem `::ng-deep` nem classes internas. |
| 10. Cores do mockup | atende | Ver a conferência abaixo. Nenhuma cor fixa no componente. |
| 11. Execução | atende | Tudo passou nas duas execuções (isolada e suíte completa), sem testes ignorados. |

## Conferência de cores

O valor esperado nos testes vem de `src/testing/paleta.ts`, não dos tokens. Os valores da tabela são iguais em `specs/decisoes-projeto.md`, `src/styles/tokens.scss` e `paleta.ts`. A coluna "Cor exibida" se apoia nos testes `COR:`, que comparam a cor computada no Chromium com a paleta.

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Texto sucesso, claro | #28794C (mockup: #2E8B57, alteração aprovada) | igual à esperada | COR: CA-02 tom sucesso, claro | ok |
| Fundo sucesso, claro | #E3F3EA | igual à esperada | COR: CA-02 tom sucesso, claro | ok |
| Texto alerta, claro | #976002 (mockup: #B87503, alteração aprovada) | igual à esperada | COR: CA-02 tom alerta, claro | ok |
| Fundo alerta, claro | #FBF0D9 | igual à esperada | COR: CA-02 tom alerta, claro | ok |
| Texto erro, claro | #B83F28 (mockup: #C4432B, alteração aprovada) | igual à esperada | COR: CA-02 tom erro, claro | ok |
| Fundo erro, claro | #FBE6E1 | igual à esperada | COR: CA-02 tom erro, claro | ok |
| Texto info, claro | #2E6CAB (mockup: #2F6FB0, alteração aprovada) | igual à esperada | COR: CA-02 tom info, claro | ok |
| Fundo info, claro | #E3EEF9 | igual à esperada | COR: CA-02 tom info, claro | ok |
| Texto sucesso, escuro | #6FAF8B | igual à esperada | COR: CA-02 tom sucesso, escuro | ok |
| Fundo sucesso, escuro | #153E32 | igual à esperada | COR: CA-02 tom sucesso, escuro | ok |
| Texto alerta, escuro | #CA9842 | igual à esperada | COR: CA-02 tom alerta, escuro | ok |
| Fundo alerta, escuro | #333920 | igual à esperada | COR: CA-02 tom alerta, escuro | ok |
| Texto erro, escuro | #D78171 | igual à esperada | COR: CA-02 tom erro, escuro | ok |
| Fundo erro, escuro | #362E29 | igual à esperada | COR: CA-02 tom erro, escuro | ok |
| Texto info, escuro | #78A1CC | igual à esperada | COR: CA-02 tom info, escuro | ok |
| Fundo info, escuro | #153846 | igual à esperada | COR: CA-02 tom info, escuro | ok |

O mockup não define borda, ícone, hover nem foco para `.etiqueta`. A camada de estado do Material fica com `display: none` no chip básico, então nenhuma cor padrão da biblioteca aparece.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `projeto/src/app/shared/ui/etiqueta/etiqueta.spec.ts:44-52` | O teste de troca de entradas cita só CA-01, mas também verifica a cor do texto (CA-02), e não confere o fundo depois da troca. Os testes `COR:` já cobrem o fundo na renderização inicial. | Citar também CA-02 no nome e conferir o fundo após a troca. |
| A-02 | Baixa | `projeto/src/app/shared/ui/etiqueta/etiqueta.spec.ts:73-85` | Tamanho e peso da fonte são lidos no `mat-chip`, não no elemento que contém o texto. Se o chip passasse à variante padrão, que define fonte própria no rótulo interno, essas duas asserções não perceberiam. | Ler tamanho e peso no elemento do texto, como os testes `COR:` já fazem para a cor. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- A aparência da pílula (raio, fonte, padding, sem quebra de linha) está em "Estados" e "Responsividade", mas não tem critério de aceite. O teste existe; falta só o identificador para citar.
- O Material aplica `user-select: none` ao rótulo do chip, então o texto da etiqueta não pode ser selecionado com o mouse, ao contrário do `<span>` do mockup. A spec não trata disso.
