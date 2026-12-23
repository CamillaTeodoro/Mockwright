# Auditoria: Aviso informativo — rodada 1

**Spec:** `specs/aviso-informativo.md`
**Veredito:** aprovado

Nenhum achado crítico, alto ou médio. Dois achados baixos, opcionais.

## Execução

- Testes: 12/12 passaram, ignorados: 0. Três execuções seguidas em Chromium, sem instabilidade.
- Cobertura: linhas 100%, ramos 100% (mínimo: 80%)
- Lint e tipos: ok (`ng lint` do projeto, Prettier na pasta, `tsc` com `tsconfig.spec.json` e `ngc` com `tsconfig.app.json`, todos sem erros)
- Não executados: build completo e suíte completa, que cabem ao fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: mostra a mensagem dentro de um elemento com papel note"; "CA-01: acompanha a troca do texto" | coberto |
| CA-02 | "CA-02: o ícone info não é exposto a leitores de tela" | coberto |
| CA-03 | "COR: CA-03 fundo, texto e ícone de informação, sem borda nem sombra"; "COR: CA-03 passar o mouse não muda as cores" (ambos nos temas claro e escuro) | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todos os critérios têm teste que os verifica. Responsividade e suposições (texto vazio, palavra longa, fonte herdada) também são testadas. |
| 2. Estados | atende | "Padrão" é o único estado aplicável. Ícone 18px, alinhamento ao topo, espaço 10px, padding 12px 14px, raio 6px, borda e sombra são verificados. |
| 3. Entradas e saídas | atende | `texto`: valor inicial, troca, vazio e palavra de 200 caracteres. A spec não tem saídas. |
| 4. Qualidade das asserções | atende | Asserções sobre valores renderizados e medidas exatas. |
| 5. Comportamento, não implementação | atende | Ressalva pontual em A-01. |
| 6. Isolamento | atende | Sem dependências externas. Cada teste cria a própria instância e o tema é restaurado no `afterEach`. |
| 7. Acessibilidade | atende | Papel `note`, `aria-hidden` do ícone e ausência de foco (com Tab real entre dois botões). |
| 8. Legibilidade | atende | Os nomes citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-card` `outlined` e `mat-icon`, ajustados por `mat.card-overrides`. Sem `::ng-deep` nem classes internas. Usa `MatIconHarness` e `MatCardHarness`. |
| 10. Cores do mockup | atende | Ver a conferência abaixo. |
| 11. Execução | atende | Sem falhas, sem testes ignorados, cobertura acima do mínimo. |

## Conferência de cores

A coluna "Cor exibida" vem dos testes `COR:`, que comparam a cor computada no navegador com `src/testing/paleta.ts` e passaram.

| Papel e estado | Cor esperada | Cor exibida | Teste de cor que cobre | Situação |
|----------------|--------------|-------------|------------------------|----------|
| Fundo, claro | #E3EEF9 | #E3EEF9 | COR: CA-03 (padrão e mouse) | confere |
| Fundo, escuro | #153846 | #153846 | COR: CA-03 (padrão e mouse) | confere |
| Texto, claro | #2E6CAB | #2E6CAB | COR: CA-03 (padrão e mouse) | confere |
| Texto, escuro | #78A1CC | #78A1CC | COR: CA-03 (padrão e mouse) | confere |
| Ícone, claro | #2E6CAB | #2E6CAB | COR: CA-03 (padrão) | confere |
| Ícone, escuro | #78A1CC | #78A1CC | COR: CA-03 (padrão) | confere |
| Borda e sombra, dois temas | nenhuma | largura 0px nos quatro lados, sem sombra | COR: CA-03 (padrão) | confere |

- **Mockup e paleta:** o mockup usa `--cor-info` (#2F6FB0) no texto de `.aviso`. O valor #2E6CAB é a alteração de contraste aprovada em `specs/decisoes-projeto.md`, portanto não é divergência.
- **Tokens:** `--cor-info-fundo` e `--cor-info-texto` em `src/styles/tokens.scss` e em `src/testing/paleta.ts` são iguais à paleta aprovada nos dois temas.
- **Origem do valor esperado:** a lista de testes tem valores literais; não lê os tokens.
- **Cor fixa no componente:** nenhuma.
- **Cor padrão da biblioteca:** nenhuma em uso. A borda global do cartão é anulada com largura 0 e a sombra global com `none`.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `projeto/src/app/shared/ui/aviso-informativo/aviso-informativo.spec.ts:43` | O teste de CA-01 exige que o elemento com papel `note` seja a tag `MAT-CARD`. É detalhe de estrutura que o critério não pede; o uso do cartão já é verificado pelo `MatCardHarness` na linha 86. | Retirar a exigência da tag do teste de CA-01. |
| A-02 | Baixa | `projeto/src/app/shared/ui/aviso-informativo/aviso-informativo.spec.ts:153-160` | O teste de mouse confere fundo e texto, mas não a cor do ícone. Nem a spec nem o mockup definem estado de hover, por isso não é lacuna de cor obrigatória. | Incluir o ícone na verificação com o mouse sobre a faixa. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

Nenhuma contradição encontrada. As quatro suposições registradas são compatíveis com o mockup e com as decisões do projeto. A margem inferior de 16px de `.aviso` ficou para a tela que usa o componente; convém conferi-la na auditoria da tela Novo pedido.
