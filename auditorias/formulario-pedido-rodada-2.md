# Auditoria: formulario-pedido — rodada 2

**Spec:** `specs/formulario-pedido.md`
**Veredito:** aprovado (sem achado crítico, alto ou médio; 2 baixos)

## Execução

- Testes: 97/97 em três execuções seguidas, ignorados: 0
- Cobertura: linhas 100%, ramos 97,5% (mínimo: 80%)
- Lint e tipos: ok (`eslint` e `prettier --check` na pasta; `tsc --noEmit` com `tsconfig.app.json` e `tsconfig.spec.json`)
- Build completo e suíte completa não foram rodados; ficam para o fechamento da onda. A correção de A-01 alterou `src/styles/_botoes.scss`, que é compartilhado, então a suíte completa é necessária.

## Matriz de critérios de aceite

Linhas de `formulario-pedido.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | 101, 123 | coberto |
| CA-02 | 198; vazio 213; rótulo 608 | coberto |
| CA-03 | 225; descrição dos erros 268; nomes e obrigatórios 574 | coberto |
| CA-04 | 136, 238 | coberto |
| CA-05 | 249; Enter 638 | coberto |
| CA-06 | 150, 284, 299, 306, 331, 352 | coberto |
| CA-07 | 367, 384 | coberto |
| CA-08 | 388 | coberto |
| CA-09 | 394, 419, 439 | coberto |
| CA-10 | 445, 459 | coberto |
| CA-11 | 466, 476, 490, 510, 615 | coberto |
| CA-12 | 519, 559 | coberto |
| CA-13 | 162, 182 | coberto |
| CA-14 | 666, 688, 699 | coberto |
| CA-15 | 791 a 1095, nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todo critério tem teste efetivo |
| 2. Estados | atende | Padrão, erro, foco, desabilitado e vazio exercitados |
| 3. Entradas e saídas | atende | As três entradas têm teste de efeito; limites de data e desconto testados |
| 4. Qualidade das asserções | atende | O teste de CA-05 agora espera a tela estabilizar com o campo em foco |
| 5. Comportamento, não implementação | atende | Seletores internos do Material só no `.spec.ts` |
| 6. Isolamento | atende | Formulário novo por teste; tema, relógio e janela restaurados |
| 7. Acessibilidade | atende | Nomes, ordem de foco, descrição dos erros nos quatro campos e calendário por teclado testados |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério; duplicação pequena em A-08 |
| 9. Uso da biblioteca de componentes | atende | Base indicada na spec e harnesses do Material usados |
| 10. Cores do mockup | atende | Sem divergência; uma lacuna pequena de teste em A-07 |
| 11. Execução | atende | Sem falhas nem instabilidade em três execuções |

## Conferência de cores

Todos os papéis da tabela da rodada 1 conferem. Os que estavam sem teste ou divergentes agora estão assim (claro / escuro):

| Papel e estado | Cor esperada | Cor exibida | Teste (linha) | Situação |
|----------------|--------------|-------------|---------------|----------|
| Desabilitado (campos, seleção, ajudas, interruptor, rádios, caixas, ícone) | cores normais, opacidade .45 | igual | 932, 962; opacidade 519 | ok |
| Calendário: ícone com o painel aberto | #0F5C5C / #7CC9C0 | igual | 1018 | ok |
| Calendário: setas | #1E2A2A / #E6EFED | igual | 1018 | ok |
| Calendário: contorno do dia de hoje | #0F5C5C / #7CC9C0 | igual | 1018 | ok |
| Calendário: dia ativo por teclado (fundo; contorno) | #FAF9F5 / #133131; #0F5C5C / #7CC9C0 | igual | 1018 | ok |
| "Fechar calendário" em foco: texto; fundo; contorno | #0F5C5C / #7CC9C0; #FFFFFF / #0E2828; #0F5C5C / #7CC9C0 | igual | 1042 | ok |
| Erro: ícone do calendário e seta da seleção | #647070 / #9FB3B1; #1E2A2A / #E6EFED | correto pelo código | nenhum | sem teste (A-07) |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-07 | Baixa | `formulario-pedido.spec.ts:836` | O teste de cor do estado de erro mede borda e mensagem, mas não o ícone do calendário nem a seta da seleção. Pelo código não há divergência conhecida. O mockup não define esses papéis. | Medir o ícone e a seta com os campos em erro (repouso e hover), nos dois temas. |
| A-08 | Baixa | `formulario-pedido.spec.ts:1013-1016` e `1078-1081` | Os auxiliares que localizam o dia no calendário estão duplicados no mesmo bloco. | Usar um só par de auxiliares. |

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 | sim | A variante elevada do botão foi configurada em `src/styles/_botoes.scss` com tokens da paleta. O teste da linha 1042 confirma no navegador texto, fundo e contorno, nos dois temas |
| A-02 | sim | Teste na linha 1018 mede ícone aberto, setas, dia de hoje e dia ativo |
| A-03 | sim | Teste na linha 932 mede todos os papéis listados no achado |
| A-04 | sim | Linhas 255 a 260: espera a estabilização e confirma o foco antes de verificar |
| A-05 | sim | Teste na linha 268 verifica a descrição acessível nos quatro campos |
| A-06 | sim | Usa `calendar_today` em `mat-icon`; teste na linha 322 e registro em "Suposições" |

## Observações sobre a spec

- A prioridade da borda de erro sobre a de foco foi registrada em "Suposições".
- As decisões do projeto não citam a variante elevada de botão, agora configurada no tema global. Convém registrá-la em "Estilos globais de peças do Material".
- Continua em aberto: a opção "Nenhum cliente disponível" usa a opacidade .38 do Material, e as decisões não dizem se a regra de .45 vale para opções de seleção.
- Os campos são transparentes. Na auditoria da tela Novo pedido, conferir se o formulário fica sobre `--cor-superficie`.
