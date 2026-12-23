# Auditoria: tela-novo-pedido — rodada 1

**Spec:** `specs/tela-novo-pedido.md`
**Veredito:** aprovado

Não há achado crítico nem alto. Ficam um achado médio (três suposições de comportamento sem teste) e quatro baixos.

## Execução

- Testes: 38/38 em 8 de 8 execuções seguidas, ignorados: 0
- Cobertura: linhas 98,61%, ramos 93,75% (mínimo: 80%)
- Lint e tipos: ok (`ng lint`, `tsc` de app e de testes, e Prettier na pasta do componente)
- A suíte completa e o build de produção não foram rodados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

As linhas são de `tela-novo-pedido.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 199 | coberto |
| CA-02 | l. 240 (pendente) e l. 258 (rejeição e nova tentativa), cada um para clientes e para produtos; l. 546 (cargas em paralelo) | coberto |
| CA-03 | l. 279 (acrescenta e soma), l. 294 (voltar não altera e devolve o foco) | coberto |
| CA-04 | l. 306 | coberto |
| CA-05 | l. 334 (confirmar), l. 351 (voltar) | coberto |
| CA-06 | l. 360 (0 a 30, 31, negativo, decimal e vazio, pelo total exibido) | coberto |
| CA-07 | l. 382, l. 401 | coberto |
| CA-08 | l. 410, l. 401 | coberto |
| CA-09 | l. 428 | coberto |
| CA-10 | l. 464 | coberto |
| CA-11 | l. 476 (resolve), l. 490 (rejeita) | coberto |
| CA-12 | l. 502 | coberto |
| CA-13 | l. 525, l. 538 | coberto |
| CA-14 | l. 641, l. 656, l. 664, nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende parcialmente | Todos os critérios estão cobertos; três suposições de comportamento não têm teste (A-01). |
| 2. Estados | atende | Padrão, carregando, erro, vazio e desabilitado são exercitados. |
| 3. Entradas e saídas | atende | A tela não tem entradas nem saídas. Chamadas aos serviços e argumentos dos avisos são conferidos com valores exatos. |
| 4. Qualidade das asserções | atende | Textos, valores, foco, chamadas e rota são comparados com valores concretos. Exceção pontual em A-03. |
| 5. Comportamento, não implementação | atende | Consultas por papel, nome acessível e harness. |
| 6. Isolamento | atende | Os três serviços de dados e o `AvisoService` são dublês. O ponteiro volta a um ponto neutro antes de cada teste. |
| 7. Acessibilidade | atende | Ordem de foco, `h1` e `h2`, `role="alert"`, `aria-busy` e retorno de foco dos dois modais. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção. |
| 9. Uso da biblioteca de componentes | atende | `mat-card`, botões do Material e `MatDialog`, compostos com os componentes do projeto. |
| 10. Cores do mockup | atende | Cores corretas, sem valor fixo no componente. Complemento em A-04. |
| 11. Execução | atende | 8 execuções sem falha e cobertura acima do mínimo. |

## Conferência de cores

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste (linha) | Situação |
|----------------|-------------------------------|-------------|---------------|----------|
| Títulos "Dados do pedido" e "Itens" | `--cor-texto` #1E2A2A / #E6EFED | igual | 641; 664 | ok |
| Cartão, fundo | `--cor-superficie` #FFFFFF / #0E2828 | igual | 641 | ok |
| Cartão, borda | `--cor-borda` #E2DED5 / #274746 | igual | 641 | ok |
| Primeiro topo, borda inferior | `--cor-borda` | igual | 641, 664 | ok |
| Segundo topo, bordas superior e inferior | `--cor-borda` | igual | 641 | ok |
| Rodapé, borda superior | `--cor-borda` | igual | 641 | ok |
| Mensagem "Adicione pelo menos um item." | `--cor-erro-texto` #B83F28 / #D78171 | igual | 656 | ok |
| Botões secundários, repouso | `--cor-superficie`, `--cor-texto`, `--cor-borda` | igual | 672 | ok |
| Botão secundário, hover | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | 672, só em "Salvar rascunho" | ok |
| Botão primário, repouso | #0F5C5C e #FFFFFF | igual | 672 | ok |
| Botão primário, hover | #0A4242 | igual | 672 | ok |
| "Cancelar", texto | `--cor-primaria-texto` | igual | 672 | ok |
| Foco por teclado, contorno | `--cor-foco` #0F5C5C / #7CC9C0 | igual | 672 (só a cor) | ok (ver A-04) |
| Desabilitado durante o envio | cores do repouso, opacidade .45 | igual | 697 | ok (ver A-04) |
| Cabeçalho, aviso, formulário, tabela, skeleton e mensagem de estado | definidas nas próprias specs | não medidas nesta tela | testes dos componentes de origem | fora do escopo desta tela |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `tela-novo-pedido.spec.ts` (ausência) | Três suposições registradas na spec descrevem comportamento e não têm teste: (a) falha na navegação para `/pedidos` não é tratada como falha do envio; (b) ao sair por "Cancelar" ou outro link durante o envio, o resultado ainda é tratado; (c) remover o último item não exibe "Adicione pelo menos um item.". Pela leitura do código os três parecem atendidos. | Faltam testes para os três casos. Em (b), a tela deve ser de fato destruída antes de `criar` resolver e antes de rejeitar. |
| A-02 | Baixa | `tela-novo-pedido.spec.ts:258` e `:581` | Duas suposições de aparência não são verificadas: a ausência do topo "Dados do pedido" no estado de erro, e a fonte de 12px com padding 8px 18px 12px na mensagem de itens. | Verificar as duas. |
| A-03 | Baixa | `tela-novo-pedido.spec.ts:226` | O nome do teste cita `DATA_ATUAL`, mas o token não é substituído. O valor padrão dele (23/12/2026) coincide com a data de hoje. | Fornecer no teste uma `DATA_ATUAL` diferente da data real e ajustar as datas digitadas a ela. |
| A-04 | Baixa | `tela-novo-pedido.spec.ts:672` e `:697` | O foco verifica a cor do contorno, mas não espessura ou estilo. O hover de "+ Adicionar item" e o fundo dos secundários desabilitados não são lidos. | Completar as asserções nos testes de cor existentes. |
| A-05 | Baixa | `tela-novo-pedido.ts:130-132` | A saída antecipada de `confirmar()` quando já há envio em curso não é exercitada. O botão desabilitado já impede esse caminho pela interface. | Avaliar se a guarda é necessária; se for, cobri-la com teste. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- **Falha na navegação após criar.** A suposição diz que ela não é falha do envio, mas não diz como a tela fica. Pelo código, permaneceria bloqueada em "Confirmando…" com o pedido já criado, e a rejeição da navegação não é capturada. Não reproduzido em execução.
- **Sair durante o envio.** Se o usuário já estiver em outra tela, por exemplo `/painel`, o sucesso o leva a `/pedidos`. Está registrado em "Suposições", mas convém o usuário confirmar no encerramento.
