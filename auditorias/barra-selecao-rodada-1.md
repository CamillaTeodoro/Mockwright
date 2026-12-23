# Auditoria: barra-selecao — rodada 1

**Spec:** `specs/barra-selecao.md`
**Veredito:** aprovado

## Execução

- Testes: 21/21, ignorados: 0. Três execuções seguidas em Chromium, todas com o mesmo resultado.
- Cobertura: linhas 100%, ramos 90,9% (mínimo: 80%). O ramo não coberto é apontado na linha 22 de `barra-selecao.ts` (declaração da classe). Os ramos de `contagem` estão cobertos.
- Lint e tipos: ok. ESLint na pasta do componente, incluindo o template; `tsc --noEmit` em `tsconfig.app.json` e `tsconfig.spec.json`; Prettier também sem diferenças.
- Build completo e suíte inteira não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

Todos os testes estão em `barra-selecao.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | "CA-01: com quantidade 2 mostra a contagem no plural e os três botões" (l. 36): texto exato, rótulos em ordem, aparência e habilitação | coberto |
| CA-02 | "CA-02: com quantidade 1 mostra a contagem no singular" (l. 51) | coberto |
| CA-03 | "CA-03: com quantidade 0 nada é renderizado" (l. 57) e "CA-03: some quando a seleção é zerada e volta..." (l. 67) | coberto |
| CA-04 | "CA-04: clicar em "%s" emite só o evento correspondente, uma vez" (l. 90, 3 casos) | coberto |
| CA-05 | Quatro testes `COR: CA-05` (l. 182, 192, 205, 222), cada um nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 5 critérios têm teste que os verifica de fato. |
| 2. Estados | atende | Padrão e Vazio exercitados, inclusive a transição entre eles. |
| 3. Entradas e saídas | atende | `quantidade` testada com 0, 1, 2, 3, 5, 1248, -1 e `NaN`. Cada saída é verificada junto com a não emissão das outras. |
| 4. Qualidade das asserções | atende | Textos, medidas e contagens exatos; nenhuma asserção vazia. |
| 5. Comportamento, não implementação | atende | Consultas por papel, nome acessível e harness. Acesso a parte interna do Material só no `.spec.ts`. |
| 6. Isolamento | atende | Sem dependências externas além dos provedores de teste. O tema é restaurado após cada teste de cor. |
| 7. Acessibilidade | atende | Região nomeada, `aria-live="polite"` com o mesmo elemento mantido entre atualizações, ordem de tabulação, Enter e Espaço, e foco visível. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-toolbar`, `mat-stroked-button` e `mat-flat-button` com `botao-perigo`; `MatButtonHarness` e `MatToolbarHarness` nos testes. Botões fora do `mat-toolbar`, conforme a suposição registrada na spec. |
| 10. Cores do mockup | atende | Ver a tabela abaixo. Nenhuma cor fixa no componente. |
| 11. Execução | atende | Tudo passa, sem teste ignorado, com cobertura acima do mínimo. |

## Conferência de cores

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-------------------------------|-------------|------------------------|----------|
| Faixa, fundo | `--cor-primaria-clara` #DCEDEA / #164A48 | igual | l. 182 | ok |
| Faixa, borda inferior | `--cor-borda` #E2DED5 / #274746 | igual | l. 182 | ok |
| Contagem, texto | `--cor-texto` #1E2A2A / #E6EFED | igual | l. 182 | ok |
| `mat-toolbar`, fundo | transparente (deixa ver a faixa) | transparente | l. 182 | ok |
| Secundário, fundo (repouso, hover, foco) | `--cor-superficie` #FFFFFF / #0E2828 | igual | l. 192, 205, 222 | ok |
| Secundário, borda (repouso) | `--cor-borda` #E2DED5 / #274746 | igual | l. 192 | ok |
| Secundário, texto (repouso, foco) | `--cor-texto` #1E2A2A / #E6EFED | igual | l. 192, 222 | ok |
| Secundário, borda e texto (hover) | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | l. 205 | ok |
| Perigo, fundo (repouso, hover, foco) | `--cor-erro` #C4432B / #C4432B | igual | l. 192, 205, 222 | ok |
| Perigo, texto (repouso, hover, foco) | `--cor-texto-sobre-primaria` #FFFFFF / #FFFFFF | igual | l. 192, 205, 222 | ok |
| Contorno de foco dos três botões | `--cor-foco` #0F5C5C / #7CC9C0, 2px sólido | igual | l. 222 | ok |
| Camada de estado do Material (hover, foco) | opacidade 0 | 0 | l. 205, 222 | ok |

O mockup não define estado pressionado para esses botões, por isso ele não foi exigido.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `barra-selecao.spec.ts`, l. 152-166 | O teste de responsividade estreita só o contêiner (320px) e mantém a janela em 1280px. A altura automática da `mat-toolbar` em janela de celular (`mobile-height` em `barra-selecao.scss`, l. 23) não é exercitada. | Falta verificar a altura automática da faixa com a janela em largura de celular, restaurando 1280×800 ao final. |

Nenhum achado crítico, alto ou médio.

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- O elemento com `aria-live` só existe quando `quantidade` ≥ 1, porque a spec manda não renderizar nada em 0. Leitores de tela costumam não anunciar uma região viva inserida já com texto. Assim, a primeira seleção (0 para 1) pode não ser anunciada, e a volta a 0 não é. O componente cumpre a spec. Se esse anúncio for desejado, a decisão é de spec, aqui ou em `tela-pedidos`.
