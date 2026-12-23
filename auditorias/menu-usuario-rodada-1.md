# Auditoria: menu-usuario — rodada 1

**Spec:** `specs/menu-usuario.md`
**Veredito:** aprovado (nenhum achado crítico ou alto; 2 médios e 2 baixos)

## Execução

- Testes: 23/23, ignorados: 0. Três execuções seguidas de `teste:componente`, todas com 23/23.
- Cobertura: linhas 100%, ramos 90,9% (mínimo: 80%). O único ramo descoberto é apontado na linha 14 de `menu-usuario.ts` (declaração da classe), sem lógica do componente.
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc` com `tsconfig.app.json` e `tsconfig.spec.json`, sem erros)
- Build completo e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | `CA-01: mostra as iniciais, o nome e o cargo` | coberto |
| CA-02 | `CA-02: iniciais de "%s" são "%s"` (Carlos, ana maria de souza, espaços extras, acentos) e `CA-02: as iniciais acompanham a troca do nome` | coberto |
| CA-03 | `CA-03: escolher "Sair" no menu emite sair uma vez` e `CA-03: com teclado, %s abre o menu e escolhe "Sair"` (Enter e Espaço) | coberto |
| CA-04 | `CA-04: o botão tem o nome acessível "Menu do usuário: <nome>" e esconde as iniciais` (nome exato) | coberto |
| CA-05 | `CA-05: em %ipx só o círculo fica visível` (760 e 375) e `CA-05: em 761px nome e cargo continuam visíveis` | coberto |
| CA-06 | `COR: CA-06 círculo, nome e cargo`, nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 6 critérios têm teste que os verifica. |
| 2. Estados | atende | Padrão (34px, tipografia, espaço de 12px, cargo abaixo do nome) e Menu aberto (item único, ícone `logout`) são exercitados. Os demais não se aplicam. |
| 3. Entradas e saídas | atende | `nome` e `cargo` têm teste de efeito; `sair` tem a contagem de emissões conferida, inclusive zero ao abrir e ao fechar com Esc. |
| 4. Qualidade das asserções | atende parcialmente | Asserções concretas em geral. O hover do botão não observa a camada de estado do Material (A-02) e há uma asserção redundante (A-03). |
| 5. Comportamento, não implementação | atende | Consultas por papel e texto. Os seletores diretos se limitam a `aria-hidden`, previsto na spec, e ao ícone. |
| 6. Isolamento | atende | Usa `provedoresDeTeste()`, cria o fixture a cada teste e restaura janela, tema e hover. |
| 7. Acessibilidade | atende | Tab, Enter, Espaço, Esc, retorno do foco ao botão, nome acessível, `aria-hidden` e contorno de foco do botão são verificados. |
| 8. Legibilidade | atende parcialmente | Nomes claros, mas alguns não citam critério nem seção da spec (A-04). |
| 9. Uso da biblioteca de componentes | atende | Usa `mat-button`, `mat-menu`, `mat-menu-item` e `mat-icon`, como na spec; testes com `MatMenuHarness`. Sem `::ng-deep` nem classe interna. |
| 10. Cores do mockup | atende parcialmente | Todos os papéis que o mockup define têm teste e conferem. O esperado vem de `src/testing/paleta.ts`. Nenhuma cor fixa. Falta o foco do item do menu, que o mockup não define (A-01). |
| 11. Execução | atende | Sem falhas, sem testes ignorados, sem instabilidade nas três execuções. |

## Conferência de cores

"Igual" significa que o teste de cor passou no navegador, nos dois temas.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Fundo do círculo | `--cor-destaque` #E8A33D / #E8A33D | igual | CA-06 e hover | ok |
| Iniciais | `--cor-texto-sobre-destaque` #1E2A2A / #1E2A2A | igual | CA-06 e hover | ok |
| Nome | `--cor-texto` #1E2A2A / #E6EFED | igual | CA-06 e hover | ok |
| Cargo | `--cor-texto-suave` #647070 / #9FB3B1 | igual | CA-06 e hover | ok |
| Fundo do botão | transparente | igual | CA-06 e hover | ok |
| Contorno de foco do botão | `--cor-foco` #0F5C5C / #7CC9C0 | igual, 2px sólido | `COR: foco por teclado com contorno --cor-foco` | ok |
| Camada de hover do botão (Material) | nenhuma cor | não medida; pelo código, opacidade 0 (`src/styles/_material-sistema.scss:160`) | nenhum teste a observa | ok no código; ver A-02 |
| Fundo do painel do menu | `--cor-superficie` #FFFFFF / #0E2828 | igual | `COR: menu aberto, item "Sair" em repouso e hover` | ok |
| Borda do painel | `--cor-borda` #E2DED5 / #274746 | igual | idem | ok |
| Texto e ícone do item "Sair" | `--cor-texto` #1E2A2A / #E6EFED | igual | idem | ok |
| Fundo do item em repouso | sem fundo próprio | não medida | nenhum, embora o nome do teste cite "repouso" | ver A-01 |
| Fundo do item em hover | `--cor-superficie-suave` #FAF9F5 / #133131 | igual | idem | ok |
| Item com foco de teclado: contorno | `--cor-foco` #0F5C5C / #7CC9C0 | não medida; pelo código, regra global de foco (`src/styles/_base.scss:34`) | nenhum | ver A-01 |
| Item com foco de teclado: fundo | não definido nas decisões; o tema usa `--cor-superficie-suave` (`src/styles/_pecas.scss:72`) | não medida | nenhum | ver A-01 |

Os tokens usados pelo componente são iguais aos da paleta aprovada nos dois temas. Os papéis conferem com `.avatar` e `.usuario` do mockup (linhas 55 a 57), com o escurecimento aprovado de `--cor-texto-suave`.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `menu-usuario.spec.ts:201` | O item "Sair" recebe foco ao abrir o menu por teclado, mas nenhum teste de cor cobre esse estado (contorno `--cor-foco` e fundo). O fundo em repouso também não é conferido, apesar do nome do teste: se o item ficasse sempre com a cor de hover, o teste passaria. Não é alta porque o mockup não desenha este menu, CA-06 não o inclui e o tema está correto no código. | Falta teste `COR:` do item com foco de teclado, nos dois temas, e a conferência do fundo do item antes do hover. |
| A-02 | Média | `menu-usuario.spec.ts:186` | `COR: hover não altera as cores do botão` lê o fundo do próprio botão, do círculo e dos textos. No Material, o hover pinta uma camada sobreposta em outro elemento. Se ela voltasse à opacidade padrão da biblioteca, o teste continuaria passando. | O teste de hover deve observar também a camada de estado do Material no botão. |
| A-03 | Baixa | `menu-usuario.spec.ts:128` | A comparação com nulo nunca falha por si: a consulta já lança erro quando não encontra o botão. A verificação útil (nome acessível em tela pequena) fica escondida. | Deixar explícito que se verifica a permanência do nome acessível até 760px. |
| A-04 | Baixa | `menu-usuario.spec.ts:94, 139, 186, 191, 201` | Os nomes não citam o critério ou a seção da spec que verificam. | Referenciar o critério ou a seção (Estados, Interação e acessibilidade). |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- O nome acessível exigido ("Menu do usuário: <nome>") substitui o conteúdo do botão, então o cargo, visível na tela, não chega a leitores de tela. Convém confirmar se isso é aceitável, já que o projeto adota WCAG 2.2 AA e o critério 2.5.3 pede que o nome acessível contenha o texto visível.
- A spec não diz o que mostrar com `nome` vazio ou só com espaços. Pelo código, o círculo fica sem iniciais. Não há teste nem suposição registrada.
- As cores do menu aberto (painel, item, hover e foco) não estão em CA-06; vêm só das decisões do projeto, que não definem o fundo do item com foco.

## Nota para o orquestrador

A-02 repete A-02 de `auditorias/chips-filtro-rodada-1.md`. Pela rubrica, achado médio deve ser corrigido, salvo justificativa, mesmo sem reprovar.

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. O desenvolvedor corrigiu em seguida os quatro achados (A-01 a A-04) e cobriu com teste o caso de `nome` vazio (suposição registrada na spec), alterando só `menu-usuario.spec.ts`: 27/27 testes, linhas 100%, ramos 90,9%, lint sem erros. Sem nova auditoria, por se tratar de componente já aprovado.
