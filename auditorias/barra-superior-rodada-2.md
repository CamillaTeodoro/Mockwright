# Auditoria: barra-superior — rodada 2

**Spec:** `specs/barra-superior.md`
**Veredito:** aprovado (nenhum achado crítico, alto ou médio; 1 baixo)

## Execução

- Testes: 41/41, ignorados: 0. Três execuções seguidas de `teste:componente`, todas com 41/41.
- Cobertura: linhas 100%, ramos 93,33% (mínimo: 80%). O ramo descoberto é apontado na linha 25 (declaração da classe), sem lógica do componente.
- Lint e tipos: ok (ESLint na pasta do componente; Prettier na pasta e em `src/styles`; `tsc` com `tsconfig.app.json` e `tsconfig.spec.json`; `ngc` com `tsconfig.app.json`).
- Build completo e suíte completa não executados; ficam para o fechamento da onda.
- Nesta rodada não foram repetidas as alterações propositais nem as capturas de tela da rodada 1. A capacidade dos testes novos de detectar regressões foi avaliada pela leitura das asserções.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | `CA-01: mostra o campo "Buscar", os botões e o menu do usuário com o nome`; `CA-01: a troca da entrada usuario atualiza o menu` | coberto |
| CA-02 | `CA-02: Enter emite o termo sem espaços nas pontas e limpa o campo`; `...uma segunda busca emite apenas o novo termo`; `...não recarrega a página` | coberto |
| CA-03 | `CA-03: Enter com o campo vazio não emite`; `CA-03: Enter só com espaços não emite e mantém o que foi digitado` | coberto |
| CA-04 | `CA-04: clicar em "Notificações" emite notificacoes uma vez` | coberto |
| CA-05 | `CA-05: com tema="%s" o botão se chama...` (claro e escuro); `CA-05: a troca da entrada tema atualiza o nome e o ícone` | coberto |
| CA-06 | `CA-06: escolher "Sair" no menu do usuário emite sair` | coberto |
| CA-07 | `COR: CA-07 fundo e borda da barra, campo de busca e ícones`, nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 7 critérios têm teste que os verifica. |
| 2. Estados | atende | Padrão, alternador nos dois temas, medidas do mockup e telas estreitas (760, 414, 375 e 320px). |
| 3. Entradas e saídas | atende | As duas entradas têm teste de efeito e de troca. As quatro saídas têm teste de emissão. |
| 4. Qualidade das asserções | atende | Valores concretos. Os testes novos medem área útil, recuo, tamanho e centro dos ícones. |
| 5. Comportamento, não implementação | atende | Consultas por papel e nome. A leitura da pílula por `box-shadow` depende da técnica usada, mas é a forma de ler a cor exibida. |
| 6. Isolamento | atende | `provedoresDeTeste()`, fixture novo por teste; janela, tema e ponteiro restaurados. |
| 7. Acessibilidade | atende | Papéis `banner` e `search`, nomes, ordem de foco, teclado e foco visível. A busca tem ao menos 80px de digitação em 320px. |
| 8. Legibilidade | atende | Todos os nomes citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | Base da spec em uso, com harnesses de campo, botão, menu, barra e form-field. Sem `::ng-deep` nem classe interna no componente. |
| 10. Cores do mockup | atende | Testes `COR:` passam nos dois temas. Nenhuma cor fixa em `.ts`, `.html` ou `.scss`. |
| 11. Execução | atende | Sem falhas, sem ignorados, sem instabilidade em três execuções. |

## Conferência de cores

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-------------------------------|-------------|------------------------|----------|
| Fundo da barra | `--cor-superficie` #FFFFFF / #0E2828 | igual | CA-07 | ok |
| Borda inferior | `--cor-borda` #E2DED5 / #274746 | igual | CA-07 | ok |
| Fundo do campo de busca (padrão, hover, foco) | `--cor-fundo` #F5F3EE / #081C1C | igual | CA-07, hover do campo, foco do campo | ok |
| Borda do campo, padrão e hover | `--cor-borda` #E2DED5 / #274746 | igual, 1px | CA-07; hover do campo | ok |
| Borda do campo, foco | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual, 1px | `COR: ...campo em foco como os demais campos` | ok |
| Contorno do campo, foco | `--cor-primaria-clara` #DCEDEA / #164A48 | igual, 2px sólido | idem | ok |
| Contorno próprio do Material no campo | transparente | igual | CA-07, hover e foco do campo | ok |
| Ícone da busca e placeholder | `--cor-texto-suave` #647070 / #9FB3B1 | igual | CA-07, hover e foco do campo | ok |
| Texto digitado e cursor | `--cor-texto` #1E2A2A / #E6EFED | igual | `COR: ...placeholder e texto digitado` | ok |
| Ícones dos botões, padrão e hover | `--cor-texto` #1E2A2A / #E6EFED | igual | CA-07 e hover dos botões | ok |
| Fundo e borda dos botões, padrão | transparente | igual | CA-07 | ok |
| Fundo dos botões, hover | `--cor-fundo` #F5F3EE / #081C1C | igual | `COR: ...hover dos botões de ícone` | ok |
| Borda dos botões, hover | `--cor-borda` #E2DED5 / #274746 | igual, 1px sólida | idem | ok |
| Contorno de foco dos botões e do menu | `--cor-foco` #0F5C5C / #7CC9C0 | igual, 2px sólido, afastamento 2px | `COR: ...foco dos botões com --cor-foco` | ok |
| Camada de estado do Material | nenhuma cor | opacidade 0 | hover e foco dos botões | ok |
| Nome, cargo e avatar do usuário | `--cor-texto`, `--cor-texto-suave`, `--cor-destaque` | igual | `COR: ...o menu do usuário mantém as cores do tema` | ok |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-05 | Baixa | `src/styles/_campos.scss`, comentário acima de `mat-form-field.campo-busca` (arquivo compartilhado) | O comentário informa "recuo de 12px", mas o recuo real é de 16px, mínimo fixo do Material. Não afeta o comportamento. | Alinhar o comentário ao valor real. Cabe ao orquestrador. |

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 (alta) | sim | O contorno do Material passou a usar raio pequeno e transparente, e a pílula é desenhada no próprio `mat-form-field`. O recuo direito é de 16px, registrado em "Suposições" (o mockup usa 12px; 16px é o mínimo do `mat-form-field` outline). Há testes do recuo no desktop e em 414, 375 e 320px, com largura útil mínima de 80px. |
| A-02 (média) | sim | Ícones de 18px centralizados no botão de 32px; o teste compara tamanho e centros nos dois botões. A correção é global. |
| A-03 (média) | sim | Novo teste `COR:` do campo em hover, nos dois temas. |
| A-04 (baixa) | sim | O afastamento de 2px entrou na verificação de foco dos botões e do menu do usuário. |

## Observações sobre a spec

- As duas lacunas da rodada 1 sobre a busca no celular (largura mínima e placeholder cortado) foram registradas em "Suposições". O usuário deve confirmá-las no encerramento, junto com o recuo de 16px.
- O tamanho de 18px dos ícones dos botões continua fora da spec. O valor implementado é o do mockup.
- `specs/decisoes-projeto.md` descreve o campo de busca só como "raio de pílula, fundo `--cor-fundo`". Convém registrar que a borda é desenhada por sombra interna, com o contorno do Material transparente.
