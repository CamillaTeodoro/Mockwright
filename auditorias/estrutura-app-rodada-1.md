# Auditoria: estrutura-app — rodada 1

**Spec:** `specs/estrutura-app.md`
**Veredito:** aprovado (nenhum achado crítico, alto ou médio; 2 baixos)

## Execução

- Testes: 26/26, ignorados: 0. Três execuções seguidas de `npm run teste:componente -- core/estrutura`, todas com 26/26.
- Cobertura: linhas 100% (21/21), ramos 100% (10/10) (mínimo: 80%)
- Lint e tipos: ok. `ng lint` no projeto; Prettier na pasta; `tsc` com `tsconfig.app.json` sem erros; `tsc` com `tsconfig.spec.json` sem erros nos arquivos da pasta.
- Não executados: build completo e suíte completa, que ficam para o fechamento da onda.
- A capacidade dos testes de detectar regressões foi avaliada por leitura das asserções, sem alterar código. Não houve conferência por captura de tela.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | `CA-01: mostra a navegação Principal, a barra com o usuário e o marco main`; `CA-01: mostra a marca, o título do grupo, o rodapé e a tela da rota dentro do main` | coberto |
| CA-02 | `CA-02: o item Pedidos mostra o total em separação e acompanha o sinal` (12 e depois 13) | coberto |
| CA-03 | `CA-03: buscar navega para /pedidos com o parâmetro busca` (compara o parâmetro decodificado) | coberto |
| CA-04 | `CA-04: sair encerra a sessão e navega para /login` | coberto |
| CA-05 | `CA-05: o botão de tema chama TemaService.alternar e o rótulo segue o tema` | coberto |
| CA-06 | `CA-06: notificações mostra o aviso de funcionalidade em breve` | coberto |
| CA-07 | `CA-07: o link de pular é o primeiro foco e leva o foco ao main (largo)` e `(celular)` | coberto |
| CA-08 | `CA-08: acima de 760px o menu fica à esquerda, com 232px e a altura da janela` (em 761px); `CA-08: em 760px não há sidenav e menu, barra e conteúdo ficam em uma coluna` | coberto, nos dois lados do limite |
| CA-09 | `COR: CA-09 fundo do conteúdo no tema claro/escuro em 1280px/390px` (4 testes) | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 9 critérios têm teste que verifica o resultado. |
| 2. Estados | atende | Padrão e vazio (sem usuário) exercitados. Menu fixo ao rolar também testado. |
| 3. Entradas e saídas | atende | O componente não tem entradas nem saídas. As ligações com os quatro serviços e o roteador são testadas pela interface. |
| 4. Qualidade das asserções | atende | Posições, URL, chamadas e textos exatos. |
| 5. Comportamento, não implementação | atende parcialmente | Um ponto acoplado à estrutura do Material (A-02). |
| 6. Isolamento | atende | Serviços substituídos por dublês, rotas falsas; sinais, tema, janela e ponteiro reiniciados a cada teste. |
| 7. Acessibilidade | atende | Marcos, ordem de foco completa, link de pular visível só em foco, `tabindex="-1"` e Escape verificados. |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-sidenav-container`, `mat-sidenav` em modo `side` e `mat-sidenav-content`; `BreakpointObserver`; marcação própria só até 760px, como na spec. |
| 10. Cores do mockup | atende | Ver tabela. Cores do sidenav aplicadas por `mat.sidenav-overrides`; nenhuma cor fixa; sem `::ng-deep`. |
| 11. Execução | atende | Sem teste ignorado e sem instabilidade em três execuções. |

## Conferência de cores

| Papel e estado | Cor esperada | Cor exibida | Teste de cor que cobre | Situação |
|----------------|--------------|-------------|------------------------|----------|
| Fundo do conteúdo (`main`) e da página (`app-estrutura`) | claro #F5F3EE; escuro #081C1C | igual | `COR: CA-09 ...`, em 1280px e 390px | ok |
| Fundo da moldura (`mat-sidenav-container`) | claro #F5F3EE; escuro #081C1C | igual | `COR: Estados, área do menu e do conteúdo` | ok |
| Fundo da área do menu (`mat-sidenav`) | #0A4242 nos dois temas | igual | idem | ok |
| Texto do conteúdo | claro #1E2A2A; escuro #E6EFED | igual | idem | ok |
| Divisória do menu | nenhuma no mockup | borda de 0px | idem | ok |
| Link de pular em foco: fundo | claro #FFFFFF; escuro #0E2828 | igual | `COR: CA-07 link de pular em foco` | ok |
| Link de pular em foco: texto | claro #0F5C5C; escuro #7CC9C0 | igual | idem | ok |
| Link de pular em foco: borda | claro #E2DED5; escuro #274746 | igual | idem | ok |
| Link de pular em foco: contorno | #E8A33D nos dois temas | igual | idem | ok |
| Contorno do `main` ao receber o foco do link de pular | não definido; pela regra global seria `--cor-foco` | não medida | nenhum | ver A-01 |

As cores internas do menu e da barra pertencem às specs `menu-lateral` e `barra-superior`.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `estrutura.spec.ts:206`; `estrutura.scss:52` | Após ativar o link de pular pelo teclado, o `main` recebe o foco e, pela regra global `:focus-visible`, deve exibir o contorno de foco. Nenhum teste confere esse contorno. Acima de 760px, o contorno fica por fora do `main` e pode aparecer cortado (não confirmado no navegador). | Decidir se o `main` exibe contorno ao receber o foco, registrar em "Suposições" e acrescentar um teste para a decisão. |
| A-02 | Baixa | `estrutura.spec.ts:359` | O teste exige que `mat-sidenav-content` tenha fundo transparente. Isso é detalhe de como o Material pinta o fundo. | Verificar só a cor vista pelo usuário, já coberta pelas asserções da moldura e do `main`. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- **Rolagem ao trocar de tela (relevante para o usuário):** no mockup, `irPara` chama `window.scrollTo(0, 0)`, ou seja, cada página abre no topo. A spec não menciona isso. Como acima de 760px a rolagem fica no `mat-sidenav-content`, que permanece montado entre as rotas filhas, a posição tende a ser mantida ao navegar, e a nova tela pode abrir no meio. A restauração de rolagem do roteador do Angular atua por padrão na janela, não nesse contêiner. Conclusão por leitura do código, sem reprodução. Convém decidir e registrar o comportamento esperado, acima e abaixo de 760px.
- O foco do `main` após o link de pular não tem aparência definida (ver A-01).
