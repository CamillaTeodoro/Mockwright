# Auditoria: tela-pedidos — rodada 1

**Spec:** `specs/tela-pedidos.md`
**Veredito:** aprovado

Nenhum achado crítico, alto ou médio. Ficam três achados de severidade baixa, opcionais.

## Execução

- Testes: 49/49, ignorados: 0. Foram 13 execuções completas da suíte do componente, todas com 49/49.
- Cobertura: linhas 100%, ramos 97,61% (mínimo: 80%)
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc` dos testes sem erros; `ngc` sem erros na pasta `pedidos`)
- Não executados: suíte completa do projeto e `ng build`, que cabem ao fechamento da onda.

## Matriz de critérios de aceite

As linhas são de `tela-pedidos.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 191 (consulta exata, linhas, total e tamanho), l. 202 (colunas iniciais) | coberto |
| CA-02 | l. 210, l. 216 (outros períodos e singular), l. 232 (trilha e título) | coberto |
| CA-03 | l. 241, l. 257 (mudança da entrada), l. 275 (indefinida e vazia), l. 292 (rota real, mesma busca repetida) | coberto |
| CA-04 | l. 321 | coberto |
| CA-05 | l. 340 (ordenação), l. 358 (página e tamanho) | coberto |
| CA-06 | l. 479 | coberto |
| CA-07 | l. 490 | coberto |
| CA-08 | l. 516, l. 535 (contagem devolvida pelo serviço) | coberto |
| CA-09 | l. 548 (lista vazia), l. 560 (rejeição) | coberto (ver A-02) |
| CA-10 | l. 578, l. 598 (retorno do foco) | coberto |
| CA-11 | l. 667, l. 675, l. 689 | coberto |
| CA-12 | l. 459 | coberto |
| CA-13 | l. 375 (respostas fora de ordem), l. 392 (falha antiga) | coberto |
| CA-14 | l. 698 | coberto |
| CA-15 | l. 714 | coberto |
| CA-16 | l. 787, nos dois temas | coberto |
| CA-17 | l. 619, l. 638 (total 0), l. 653 (fora do cancelamento) | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 17 critérios têm teste com asserção relevante. |
| 2. Estados | atende | Carregando (l. 408), vazio com e sem filtro (l. 425 e 437) e erro (l. 459). |
| 3. Entradas e saídas | atende | `busca` testada ao abrir, ao mudar, vazia, indefinida e pela rota. A tela não tem saídas. |
| 4. Qualidade das asserções | atende | Consultas comparadas por inteiro; textos e contagens exatos. |
| 5. Comportamento, não implementação | atende | Nenhum acesso a membro protegido ou privado da tela. |
| 6. Isolamento | atende | `PedidosService` e `AvisoService` por dublês; tema, ponteiro e janela restaurados; 13 execuções estáveis. |
| 7. Acessibilidade | atende | Ordem de foco (l. 724) e retorno do foco ao voltar do modal, no lote (l. 490) e pela linha com teclado (l. 598). |
| 8. Legibilidade | atende | Os nomes citam o critério ou a seção da spec. Ver A-03. |
| 9. Uso da biblioteca de componentes | atende | `mat-card`, botões do Material e `abrirModalConfirmacao`, como na spec. |
| 10. Cores do mockup | atende | Papéis e estados que o mockup define para as peças próprias da tela estão testados nos dois temas. Ver A-01. |
| 11. Execução | atende | Sem falha, sem teste ignorado, cobertura acima do mínimo. |

## Conferência de cores

Não há cor fixa em `tela-pedidos.ts`, `.html` ou `.scss`.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste (linha) | Situação |
|----------------|-------------------------------|-------------|---------------|----------|
| Cartão, fundo | `--cor-superficie` #FFFFFF / #0E2828 | igual | 787 | ok |
| Cartão, borda | `--cor-borda` #E2DED5 / #274746 | igual | 787 | ok |
| Cartão, sombra | `--sombra-cartao` | não medida nesta tela | `tema-global.spec.ts` | ok, coberta no tema |
| "Importar planilha", repouso (fundo, borda, texto) | `--cor-superficie`, `--cor-borda`, `--cor-texto` | igual | 796 | ok |
| "Importar planilha", hover (borda e texto) | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | 796 | ok |
| "+ Novo pedido", fundo (repouso / hover) | #0F5C5C / #0A4242 | igual | 812 | ok |
| "+ Novo pedido", texto | #FFFFFF | igual | 812 | ok |
| Contorno de foco dos dois botões | `--cor-foco` #0F5C5C / #7CC9C0 | não medida nesta tela | regra global em `tema-global.spec.ts` | correta pelo código (A-01) |
| Cabeçalho, filtros, barra de seleção, tabela e modal | conforme as specs próprias | não medida nesta tela | testes `COR:` de cada componente | cobertos na origem |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `tela-pedidos.spec.ts:796` e `:812` | Os testes de cor dos botões do cabeçalho cobrem repouso e hover, mas não o contorno de foco nem a camada de estado do Material. | Acrescentar teste `COR:` do foco por teclado nos dois botões e verificar que a camada de estado segue sem cor no hover e no foco, nos dois temas. |
| A-02 | Baixa | `tela-pedidos.spec.ts:548` | Com `cancelar` devolvendo lista vazia, o teste confere o aviso e a seleção limpa, mas não a recarga da página. O código recarrega. | Verificar que `listar` é chamado de novo com a consulta atual. |
| A-03 | Baixa | `tela-pedidos.spec.ts:95` e `:771` | O comentário da l. 95 fala em pôr a tela no documento, mas o código abaixo só guarda a raiz. O teste da l. 771 cita "Cabeçalho", mas verifica o cartão. | Ajustar o comentário e o nome do teste. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- **Cancelamento pendente:** a spec não diz o que acontece entre a confirmação e a resposta de `cancelar`. Nesse intervalo a barra de seleção continua ativa, e o código permite abrir o modal e confirmar o mesmo cancelamento outra vez. Conclusão tirada da leitura do código, não testada. Convém decidir se as ações ficam bloqueadas.
- **Busca só com espaços:** a spec não define o tratamento de `?busca=` contendo só espaços. Hoje o valor é tratado como filtro ativo, embora a barra de filtros compare o texto sem os espaços das pontas.
