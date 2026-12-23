# Auditoria: menu-lateral — rodada 1

**Spec:** `specs/menu-lateral.md`
**Veredito:** aprovado (nenhum achado crítico, alto ou médio; 4 baixos)

## Execução

- Testes: 40/40, ignorados: 0. Três execuções completas de `teste:componente`, todas com 40/40.
- Cobertura: linhas 100%, ramos 92,85% (mínimo: 80%). O único ramo descoberto é apontado na linha 22 de `menu-lateral.ts` (declaração da classe), sem lógica do componente.
- Lint e tipos: ok. ESLint e Prettier na pasta do componente e `tsc` com `tsconfig.app.json` passaram sem erros. Com `tsconfig.spec.json`, foi conferido apenas que nenhum erro cita `menu-lateral`.
- Build completo e suíte completa não executados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | `CA-01: mostra os 5 links na navegação "Principal", na ordem, com href da rota` | coberto |
| CA-02 | `CA-02: na rota %s os links atuais são %j` (6 rotas, com consulta, fragmento e `/pedidos/10482`) e `CA-02: o item atual acompanha a troca de rota` | coberto |
| CA-03 | `CA-03: mostra o contador 12 só no item que o tem`, `CA-03: contador %s não mostra pílula...` (0, -3, NaN, ausente) e `CA-03: o contador acompanha a troca dos itens` | coberto |
| CA-04 | `CA-04: em 760px vira barra horizontal...`, `CA-04: em tela estreita a barra rola...` (375px) e `CA-04: em 761px continua em coluna...` | coberto |
| CA-05 | `CA-05: mostra a marca, o título do grupo e o rodapé informados` e `CA-05: acompanha a troca de marca, título e rodapé` | coberto |
| CA-06 | `COR: CA-06 fundo, marca, título do grupo e rodapé` e `COR: CA-06 item inativo, item ativo e contador`, nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 6 critérios têm teste que os verifica. |
| 2. Estados | atende | Padrão, hover, item ativo, contador e vazio são exercitados. Carregando, erro e desabilitado não se aplicam. |
| 3. Entradas e saídas | atende | As 4 entradas têm teste de efeito e de troca de valor. Contador testado com 1, 12, 1248, 0, negativo, NaN e ausente. Não há saídas. |
| 4. Qualidade das asserções | atende | Valores concretos de medida, cor, `href` e `aria-current`. Uma suposição de altura sem teste (A-01). |
| 5. Comportamento, não implementação | atende | Consultas por papel e texto na maior parte. Uma contagem usa a classe `.contador` (A-02). |
| 6. Isolamento | atende | Roteador de teste com componente vazio, fixture novo a cada teste; janela, hover e tema restaurados. |
| 7. Acessibilidade | atende | Nome da navegação, Tab em ordem, Enter, `aria-current`, nome "Pedidos, 12 pendentes" e contorno de foco são verificados. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e, em geral, citam o critério, o estado ou a seção da spec. Um auxiliar duplicado (A-03). |
| 9. Uso da biblioteca de componentes | atende | Usa `mat-nav-list` e `a mat-list-item`, ajustados por `mat.list-overrides`; testes com `MatNavListHarness`. Sem `::ng-deep` nem classe interna. |
| 10. Cores do mockup | atende | Papéis e estados do menu cobertos nos dois temas. O esperado vem de `src/testing/paleta.ts`. Nenhuma cor fixa no componente. |
| 11. Execução | atende | Sem falhas, sem testes ignorados, sem instabilidade nas três execuções. |

## Conferência de cores

"Igual" significa que o teste de cor passou no navegador, nos dois temas. Os tokens deste componente têm o mesmo valor nos temas claro e escuro.

| Papel e estado | Cor esperada | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Fundo do menu | `--cor-primaria-escura` #0A4242 | igual | CA-06 fundo, marca, título e rodapé | ok |
| Nome da marca | `--cor-texto-sobre-primaria` #FFFFFF | igual | idem | ok |
| Título do grupo | `--cor-menu-texto-suave` rgba(255,255,255,.55) | igual | idem | ok |
| Rodapé: texto | `--cor-menu-rodape` rgba(255,255,255,.7) | igual | idem | ok |
| Rodapé: borda superior | `--cor-menu-borda` rgba(255,255,255,.12) | igual | idem | ok |
| Item inativo: texto | `--cor-menu-texto` rgba(255,255,255,.78) | igual | CA-06 item inativo, item ativo e contador | ok |
| Item inativo: fundo | transparente | igual | idem | ok |
| Item ativo: fundo | `--cor-primaria` #0F5C5C | igual | idem | ok |
| Item ativo: texto | `--cor-texto-sobre-primaria` #FFFFFF | igual | idem | ok |
| Contador: fundo | `--cor-destaque` #E8A33D | igual | idem | ok |
| Contador: texto | `--cor-texto-sobre-destaque` #1E2A2A | igual | idem | ok |
| Hover do item inativo: fundo | `--cor-menu-hover` rgba(255,255,255,.08) | igual | `COR: hover do item inativo, sem camada de estado do Material` | ok |
| Hover do item inativo: texto | #FFFFFF | igual | idem | ok |
| Hover do item ativo | mantém #0F5C5C e #FFFFFF | igual | `COR: hover do item ativo não altera as cores` | ok |
| Camada de estado do Material (hover e foco) | nenhuma | opacidade 0 | testes de hover e foco | ok |
| Contorno de foco | `--cor-foco-sobre-escuro` #E8A33D | igual, 2px sólido | `COR: foco por teclado com contorno --cor-foco-sobre-escuro` | ok |
| Foco combinado com hover e com item ativo | mesmas cores de hover e de ativo | igual | idem | ok |
| Logotipo (`public/assets/marca.svg`) | #E8A33D e #0A4242 | não medida no navegador; o SVG tem as mesmas formas e cores do mockup | nenhum; o arquivo é ativo da fase 3 | ok por leitura do arquivo |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `menu-lateral.spec.ts:214-223` | A suposição "ocupa ao menos toda a altura disponível" não é verificada: o teste fixa a altura do próprio elemento em 700px, então passaria sem o `min-height: 100%` de `menu-lateral.scss:25`. | Falta verificar a altura do menu dentro de um contêiner com altura definida. |
| A-02 | Baixa | `menu-lateral.spec.ts:115` | A contagem de pílulas usa a classe `.contador`, um detalhe de marcação. | Preferir verificação pelo texto dos itens. |
| A-03 | Baixa | `menu-lateral.spec.ts:53` | `rotuloDe` é só outro nome para `texto`, sem diferença de comportamento. | Manter um único auxiliar. |
| A-04 | Baixa | `menu-lateral.scss:39` | O nome da marca não quebra linha nem trunca. Pelo código, um nome maior que a coluna de 232px ultrapassaria o menu (não medido). A spec não trata o caso e a escolha não está em "Suposições". | Registrar o comportamento esperado para marca longa e alinhar o estilo e o teste a ele. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- Marca, título do grupo e rodapé longos não têm comportamento definido. "Suposições" cobre só o rótulo do item. Com os textos do mockup não há problema.
- A spec descreve o logotipo como quadrado com "L". O SVG do mockup tem também um círculo, e o arquivo segue o mockup. Não há divergência a corrigir no código.
