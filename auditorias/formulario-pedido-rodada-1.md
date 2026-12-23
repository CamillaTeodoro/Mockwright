# Auditoria: formulario-pedido — rodada 1

**Spec:** `specs/formulario-pedido.md`
**Veredito:** reprovado (1 achado alto: A-01)

## Execução

- Testes: 89/89 em três execuções seguidas, ignorados: 0
- Cobertura: linhas 100%, ramos 97,5% (mínimo: 80%)
- Lint e tipos: ok (`eslint` e `prettier --check` na pasta; `tsc --noEmit` com `tsconfig.app.json` e `tsconfig.spec.json`)
- Build completo e suíte completa não foram rodados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

Linhas de `formulario-pedido.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | 99, 121 | coberto |
| CA-02 | 196; vazio 211; rótulo 580 | coberto |
| CA-03 | 223; nomes e obrigatórios 546 | coberto |
| CA-04 | 134, 236 | coberto |
| CA-05 | 247; Enter 610 | coberto, com fragilidade (A-04) |
| CA-06 | 148, 265, 280, 287, 303, 324 | coberto |
| CA-07 | 339, 356 | coberto |
| CA-08 | 360 | coberto |
| CA-09 | 366, 391, 411 | coberto |
| CA-10 | 417, 431 | coberto |
| CA-11 | 438, 448, 462, 482, 587 | coberto |
| CA-12 | 491, 531 | coberto |
| CA-13 | 160, 180 | coberto |
| CA-14 | 638, 660, 671 | coberto |
| CA-15 | 763 a 981, dois temas | coberto para os papéis que o critério cita; faltam papéis complementares (A-01 a A-03) |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todo critério tem teste efetivo |
| 2. Estados | atende | Padrão, erro, foco, desabilitado e vazio exercitados |
| 3. Entradas e saídas | atende | As três entradas têm teste de efeito; limites de data e desconto testados. Não há saídas |
| 4. Qualidade das asserções | atende parcialmente | A-04 |
| 5. Comportamento, não implementação | atende | Seletores internos do Material só no `.spec.ts` |
| 6. Isolamento | atende | Formulário novo por teste; tema e janela restaurados |
| 7. Acessibilidade | atende parcialmente | Nomes, ordem de foco e calendário por teclado testados. A-01 é falha de contraste; A-05 é lacuna de teste |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério |
| 9. Uso da biblioteca de componentes | atende | Base indicada na spec e harnesses do Material usados |
| 10. Cores do mockup | não atende | A-01, A-02, A-03 |
| 11. Execução | atende | Sem falhas nem instabilidade |

## Conferência de cores

Valores no formato claro / escuro. Não há cor fixa nos arquivos do componente.

| Papel e estado | Cor esperada | Cor exibida | Teste (linha) | Situação |
|----------------|--------------|-------------|---------------|----------|
| Rótulos | #1E2A2A / #E6EFED | igual | 763 | ok |
| Asterisco | #B83F28 / #D78171 | igual | 763 | ok |
| Ajudas (desconto e urgente) | #647070 / #9FB3B1 | igual | 763 | ok |
| Borda do campo, repouso e hover | #E2DED5 / #274746 | igual | 774 | ok |
| Texto e placeholder | #1E2A2A / #E6EFED; #647070 / #9FB3B1 | igual | 774 | ok |
| Fundo do campo | #FFFFFF / #0E2828 | transparente, deixa ver o cartão | nenhum | ok, conforme suposição da fase 3 |
| Campo em foco: borda | #0F5C5C / #7CC9C0 | igual | 792 | ok |
| Campo em foco: contorno | #DCEDEA / #164A48 | igual | 792 | ok |
| Erro: borda (repouso, hover, foco) | #C4432B | igual | 808 | ok |
| Erro: mensagem | #B83F28 / #D78171 | igual | 808 | ok |
| Interruptor: trilho desligado e ligado | #E2DED5 / #274746; #0F5C5C / #7CC9C0 | igual | 828 | ok |
| Interruptor: marcador desligado e ligado | #FFFFFF; #FFFFFF / #1E2A2A | igual | 828 | ok |
| Rádios e caixas, repouso e hover | marcado #0F5C5C / #7CC9C0; desmarcado #E2DED5 / #274746 | igual | 844, 864 | ok |
| Foco de rádio, caixa e interruptor | #0F5C5C / #7CC9C0 | igual | 882 | ok |
| Desabilitado (bordas, e-mail, trilho ligado, rádio e caixa marcados, rótulo, ícone do calendário) | cores normais, opacidade .45 | igual | 904, 491 | ok |
| Desabilitado, demais papéis | cores normais | correto pelo código | nenhum | sem teste (A-03) |
| Painel da seleção | conforme decisões | igual | 921 | ok |
| Calendário (fundo, borda, dia escolhido, comum, bloqueado e em hover, cabeçalho, período) | conforme decisões | igual | 945 | ok |
| Calendário: ícone do botão com o painel aberto, setas, dia de hoje, dia ativo por teclado | tokens da paleta | pelo código | nenhum | sem teste (A-02) |
| "Fechar calendário" em foco: texto | #0F5C5C / #7CC9C0 | #0F5C5C nos dois temas, pelo código | nenhum | divergente no escuro (A-01) |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Alta | `formulario-pedido.html:61`; origem em `src/styles/_botoes.scss` e `_material-sistema.scss:7` | O calendário tem um botão "Fechar calendário", oculto até receber foco por teclado. É um `matButton="elevated"`, variante que o tema não configura, e por isso usa `--mat-sys-primary`, que vale `--cor-primaria`. No tema escuro o texto sai #0F5C5C sobre #0E2828, contraste de 2,0:1 (mínimo 4,5:1). O esperado é `--cor-primaria-texto` (#7CC9C0). Conclusão tirada da cadeia de tokens do Material e do CSS compilado; não medida no navegador. | Configurar as cores dessa variante de botão com os tokens da paleta, pelos meios oficiais. Se for no tema global, é mudança em arquivo compartilhado, a cargo do orquestrador. Falta teste `COR:` do botão focado (texto e fundo), nos dois temas. |
| A-02 | Média | `formulario-pedido.spec.ts:945` | O teste de cor do calendário não mede o ícone do botão com o painel aberto, as setas de navegação, o contorno do dia de hoje nem o dia ativo por teclado. | Ampliar o teste para esses papéis, nos dois temas. |
| A-03 | Média | `formulario-pedido.spec.ts:904` | O teste de desabilitado não mede: interruptor desligado, marcador do interruptor, rádio e caixa desmarcados, sinal da caixa, texto, placeholder e seta da seleção, ajuda do desconto. | Ampliar o teste para esses papéis, nos dois temas. |
| A-04 | Média | `formulario-pedido.spec.ts:254-257` | O teste de CA-05 confere a ausência de `mat-error` logo após digitar, sem esperar a tela estabilizar. | Esperar a estabilização, ainda com o campo em foco, antes de verificar. |
| A-05 | Baixa | `formulario-pedido.spec.ts:230` | A ligação da mensagem de erro por `aria-describedby` só é verificada no Cliente. | Verificar também em E-mail, Data de entrega e Desconto. |
| A-06 | Baixa | `formulario-pedido.html:60` | O ícone do calendário é o SVG padrão do Material. As decisões definem Material Symbols Outlined (`mat-icon`). | Usar o ícone do projeto no botão do calendário ou registrar a exceção em "Suposições". |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- A spec não define qual borda prevalece com o campo em erro e em foco. A implementação mantém `--cor-erro`, coerente com o tema global. Convém registrar.
- Os campos são transparentes por suposição da fase 3. A cor do mockup só aparece se a tela puser o formulário sobre `--cor-superficie`; vale conferir na auditoria da tela Novo pedido.
- A opção desabilitada "Nenhum cliente disponível" usa a opacidade .38 do Material, não .45. As decisões não citam opções de seleção na regra de desabilitado.
