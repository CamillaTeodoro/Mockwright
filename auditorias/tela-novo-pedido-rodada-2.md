# Auditoria: tela-novo-pedido — rodada 2

**Spec:** `specs/tela-novo-pedido.md`
**Veredito:** aprovado

Não há achado crítico, alto nem médio. Os cinco achados da rodada 1 estão resolvidos. Fica um achado novo, de severidade baixa.

## Execução

- Testes: 44/44 em 6 de 6 execuções seguidas, ignorados: 0
- Cobertura: linhas 100%, ramos 97,05% (mínimo: 80%)
- Lint e tipos: ok. ESLint e Prettier foram rodados na pasta do componente; a checagem de tipos, no projeto inteiro (`tsconfig.app.json` com `ngc` e `tsconfig.spec.json` com `tsc`).
- A suíte completa e o build de produção não foram rodados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

As linhas são de `tela-novo-pedido.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 200 | coberto |
| CA-02 | l. 242 (pendente) e l. 260 (rejeição e nova tentativa), cada um para clientes e para produtos; l. 653 (cargas em paralelo) | coberto |
| CA-03 | l. 284 (acrescenta e soma), l. 299 (voltar) | coberto |
| CA-04 | l. 311 | coberto |
| CA-05 | l. 339 (confirmar), l. 356 (voltar) | coberto |
| CA-06 | l. 365 | coberto |
| CA-07 | l. 387, l. 406 | coberto |
| CA-08 | l. 406, l. 415, l. 598 | coberto |
| CA-09 | l. 433, l. 617 (clique duplo) | coberto |
| CA-10 | l. 469, l. 530 (navegação recusada e com falha), l. 577 (saída durante o envio) | coberto |
| CA-11 | l. 481 (resolve), l. 495 (rejeita) | coberto |
| CA-12 | l. 507, l. 589 (saída durante o envio) | coberto |
| CA-13 | l. 632, l. 645 | coberto |
| CA-14 | l. 753, l. 768, l. 776, nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todos os critérios e as suposições de comportamento têm teste. Complemento em A-01. |
| 2. Estados | atende | Padrão, carregando, erro, vazio e desabilitado são exercitados. |
| 3. Entradas e saídas | atende | A tela não tem entradas nem saídas. Chamadas aos serviços e avisos são conferidos com valores exatos; o desconto é testado nos limites e com valores inválidos. |
| 4. Qualidade das asserções | atende | Textos, totais, foco, rota e argumentos são comparados com valores concretos. |
| 5. Comportamento, não implementação | atende | Predominam papel, nome acessível e harness. |
| 6. Isolamento | atende | Serviços de dados e `AvisoService` são dublês; `DATA_ATUAL` é substituída no teste que depende dela; ponteiro, tema e janela são restaurados. |
| 7. Acessibilidade | atende | Ordem de foco, `h1` e `h2`, `role="alert"`, `aria-busy` e retorno de foco dos dois modais. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção. |
| 9. Uso da biblioteca de componentes | atende | `mat-card`, botões do Material e `MatDialog`, compostos com os componentes do projeto; testes com harnesses. |
| 10. Cores do mockup | atende | Tokens iguais à paleta nos dois temas, nenhuma cor fixa no componente. O valor esperado vem de `src/testing/paleta.ts`. |
| 11. Execução | atende | 6 execuções sem falha, cobertura acima do mínimo. |

## Conferência de cores

"Igual" significa que o teste no navegador passou comparando a cor exibida com a paleta, nos dois temas.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste (linha) | Situação |
|----------------|-------------------------------|-------------|---------------|----------|
| Títulos "Dados do pedido" e "Itens" | `--cor-texto` #1E2A2A / #E6EFED | igual | 753; 776 (carga) | ok |
| Cartão, fundo | `--cor-superficie` #FFFFFF / #0E2828 | igual | 753 | ok |
| Cartão, borda | `--cor-borda` #E2DED5 / #274746 | igual | 753 | ok |
| Primeiro topo, borda inferior | `--cor-borda` | igual | 753; 776 | ok |
| Segundo topo, bordas superior e inferior | `--cor-borda` | igual | 753 | ok |
| Rodapé, borda superior | `--cor-borda` | igual | 753 | ok |
| Mensagem "Adicione pelo menos um item." | `--cor-erro-texto` #B83F28 / #D78171 | igual | 768 | ok |
| Botões secundários, repouso (fundo, texto, borda) | `--cor-superficie`, `--cor-texto`, `--cor-borda` | igual | 784 | ok |
| Botões secundários, hover (texto e borda) | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | 784, nos dois botões | ok |
| Botão primário, repouso (fundo, texto) | #0F5C5C e #FFFFFF nos dois temas | igual | 784 | ok |
| Botão primário, hover (fundo) | #0A4242 nos dois temas | igual | 784 | ok |
| "Cancelar", texto | `--cor-primaria-texto` | igual | 784 | ok |
| Foco por teclado, contorno | `--cor-foco` #0F5C5C / #7CC9C0, 2px sólido | igual | 784, medido em "Cancelar" (a regra é global) | ok |
| Desabilitado durante o envio | cores do repouso, opacidade .45 | igual | 813 | ok |
| Cabeçalho, aviso, formulário, tabela, skeleton e mensagem de estado | definidas nas próprias specs | não medidas nesta tela | testes dos componentes de origem | fora do escopo desta tela |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `tela-novo-pedido.spec.ts:552-557` | Nos casos de navegação recusada ou com falha, a suposição diz que os dados são mantidos, mas o teste só confere os itens e se o e-mail está habilitado; não confere os valores do formulário. Pela leitura do código, eles são mantidos. | Conferir também o cliente e o e-mail preenchidos, como já faz o teste de CA-12 (l. 507). Opcional. |

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 | sim | (a) navegação recusada e com falha: l. 530; (b) saída durante o envio, com a tela destruída antes de `criar` resolver (l. 577) e rejeitar (l. 589); (c) remoção do último item: l. 598. |
| A-02 | sim | Ausência do topo no estado de erro: l. 271-273. Fonte de 12px e padding da mensagem: l. 707-710. |
| A-03 | sim | O teste da l. 227 fornece `DATA_ATUAL` em 10/03/2030 e confere a véspera e o próprio dia. |
| A-04 | sim | Espessura e estilo do contorno, hover dos dois secundários e fundo dos secundários desabilitados são lidos (l. 799-810 e 820-825). |
| A-05 | sim | A guarda de `confirmar()` é exercitada por dois cliques antes de o botão ser desabilitado (l. 617). Sem ela, `criar` seria chamado duas vezes. |

## Observações sobre a spec

- **Falha na navegação após criar.** A spec agora diz que a tela é reabilitada com os dados mantidos, e o código faz isso. A própria spec registra que uma nova confirmação nessa situação criaria outro pedido; convém o usuário confirmar essa escolha no encerramento.
- **Sair durante o envio.** Se o usuário já estiver em outra tela, por exemplo `/painel`, o sucesso o leva a `/pedidos`. Está em "Suposições" e testado; também convém confirmar no encerramento.
