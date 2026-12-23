# Auditoria: barra-superior — rodada 1

**Spec:** `specs/barra-superior.md`
**Veredito:** reprovado (1 achado alto, 2 médios, 1 baixo)

## Execução

- Testes: 34/34, ignorados: 0. Três execuções seguidas de `teste:componente`, todas com 34/34.
- Cobertura: linhas 100%, ramos 93,33% (mínimo: 80%). O ramo descoberto é apontado na linha 25 (declaração da classe), sem lógica do componente.
- Lint e tipos: ok (ESLint e Prettier na pasta; `tsc` com `tsconfig.app.json` e `tsconfig.spec.json`, e `ngc` com `tsconfig.app.json`, sem erros).
- Build completo e suíte completa não executados; ficam para o fechamento da onda.
- Verificação extra: em uma cópia do projeto fora do repositório, o código foi alterado de propósito para ver se os testes acusavam, o layout foi medido em 8 larguras e capturas foram comparadas com o mockup. Nada foi editado em `projeto/`.

| Alteração na cópia | Os testes acusaram? |
|--------------------|---------------------|
| Emitir sem remover os espaços | sim (2 falhas) |
| Limpar o campo quando só há espaços | sim (1) |
| Retirar a borda do botão de ícone | sim (4) |
| Camada de estado do Material com opacidade 0,1 | sim (4) |
| Borda do campo de busca vermelha no hover | não (A-03) |
| Afastamento do contorno de foco igual a 0 | não (A-04) |

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | `CA-01: mostra o campo "Buscar", os botões e o menu do usuário com o nome` e `CA-01: a troca da entrada usuario atualiza o menu` | coberto |
| CA-02 | `CA-02: Enter emite o termo sem espaços nas pontas e limpa o campo`, `...uma segunda busca...`, `...não recarrega a página` | coberto |
| CA-03 | `CA-03: Enter com o campo vazio não emite` e `CA-03: Enter só com espaços não emite e mantém o que foi digitado` | coberto |
| CA-04 | `CA-04: clicar em "Notificações" emite notificacoes uma vez` | coberto |
| CA-05 | `CA-05: com tema="%s" o botão se chama...` (claro e escuro) e `CA-05: a troca da entrada tema atualiza o nome e o ícone` | coberto |
| CA-06 | `CA-06: escolher "Sair" no menu do usuário emite sair` | coberto |
| CA-07 | `COR: CA-07 fundo e borda da barra, campo de busca e ícones`, nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 7 critérios têm teste que os verifica. |
| 2. Estados | atende parcialmente | Padrão e alternador exercitados. Em tela estreita, o teste não percebe que o campo fica sem área útil (A-01). A posição do ícone nos botões não é verificada (A-02). |
| 3. Entradas e saídas | atende | As duas entradas têm teste de efeito e de troca. As quatro saídas têm contagem, valor e ausência de emissão cruzada. |
| 4. Qualidade das asserções | atende parcialmente | Concretas em geral. O teste de responsividade passa com a busca quase inutilizável (A-01). |
| 5. Comportamento, não implementação | atende | Consultas por papel e nome. Classes internas do Material só no `.spec.ts`. |
| 6. Isolamento | atende | `provedoresDeTeste()`, fixture novo por teste; janela, tema e hover restaurados. |
| 7. Acessibilidade | atende parcialmente | Papéis, nomes, ordem de foco e teclado verificados. Em 320px o campo de busca tem largura zero (A-01). |
| 8. Legibilidade | atende | Todos os nomes citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | Base da spec em uso, com harnesses. Sem `::ng-deep` nem classe interna no componente. |
| 10. Cores do mockup | atende parcialmente | Todos os papéis e estados que o mockup define têm teste e conferem. Falta o hover do campo de busca, que o mockup não define (A-03). |
| 11. Execução | atende | Sem falhas, sem ignorados, sem instabilidade. |

## Conferência de cores

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-------------------------------|-------------|------------------------|----------|
| Fundo da barra | `--cor-superficie` #FFFFFF / #0E2828 | igual | CA-07 | ok |
| Borda inferior | `--cor-borda` #E2DED5 / #274746 | igual | CA-07 | ok |
| Fundo do campo de busca | `--cor-fundo` #F5F3EE / #081C1C | igual | CA-07 e foco | ok |
| Borda do campo, padrão | `--cor-borda` #E2DED5 / #274746 | igual | CA-07 | ok |
| Borda do campo, hover | `--cor-borda` #E2DED5 / #274746 | igual, medida na cópia | nenhum | ok na tela; ver A-03 |
| Borda do campo, foco | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | `COR: ...campo em foco como os demais campos` | ok |
| Contorno do campo, foco | `--cor-primaria-clara` #DCEDEA / #164A48 | igual, 2px sólido | idem | ok |
| Ícone da busca e placeholder | `--cor-texto-suave` #647070 / #9FB3B1 | igual | CA-07, foco, placeholder | ok |
| Texto digitado e cursor | `--cor-texto` #1E2A2A / #E6EFED | igual | `COR: ...placeholder e texto digitado` | ok |
| Ícones dos botões, padrão e hover | `--cor-texto` #1E2A2A / #E6EFED | igual | CA-07 e hover | ok |
| Fundo e borda dos botões, padrão | transparente | igual | CA-07 | ok |
| Fundo dos botões, hover | `--cor-fundo` #F5F3EE / #081C1C | igual | `COR: ...hover dos botões de ícone` | ok |
| Borda dos botões, hover | `--cor-borda` #E2DED5 / #274746 | igual, 1px sólida | idem | ok |
| Contorno de foco dos botões e do menu | `--cor-foco` #0F5C5C / #7CC9C0 | igual, 2px sólido | `COR: ...foco dos botões com --cor-foco` | ok |
| Camada de estado do Material | nenhuma cor | opacidade 0 | hover e foco | ok |
| Menu do usuário (nome, cargo, avatar) | `--cor-texto`, `--cor-texto-suave`, `--cor-destaque` | igual | `COR: ...o menu do usuário mantém as cores do tema` | ok |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Alta | `barra-superior.spec.ts:293-307`; origem no raio de pílula em `src/styles/_campos.scss:184` | O campo de busca perde quase toda a área de digitação no celular. O Material usa o raio do contorno (99px) também como recuo direito, então sobram 99px vazios à direita do texto; no mockup são 12px. Largura útil medida do `input`: 94px em 414, 70px em 390, 55px em 375, 40px em 360, 20px em 340 e 0px em 320. No desktop o recuo também existe (286px úteis em um campo de 420px). WCAG 2.2 AA (1.4.10) exige uso em 320px. O teste em 375px só confere padding, avatar e ausência de rolagem. | O recuo direito do texto não pode acompanhar o raio da pílula; aproximar dos 12px do mockup, por meio oficial e sem seletor de classe interna. Falta teste da largura útil do `input` em tela estreita, incluindo 320px, e do recuo direito no desktop. Se a solução for no tema, é mudança em arquivo compartilhado e cabe ao orquestrador. |
| A-02 | Média | `barra-superior.html:28, 36`; `barra-superior.spec.ts:244-260`; `src/styles/_botoes.scss:57-103` | Os ícones de notificações e tema ficam fora do centro do botão: botão de 32px e ícone de 24px deslocado 4px para a direita e 4px para baixo. O mockup centraliza um ícone de 18px, tamanho que o próprio tema declara, mas que não chega ao `mat-icon`. A centralização global (`display: inline-flex`) perde para o Material. Os testes medem só o botão. | Ícone de 18px centralizado no botão, com teste que compare os centros e o tamanho. A causa é global; conferir os demais usos de `mat-icon-button`. |
| A-03 | Média | `barra-superior.spec.ts:354-395` | Nenhum teste observa a borda do campo de busca em hover. | Falta teste `COR:` do campo em hover (borda e fundo), nos dois temas. |
| A-04 | Baixa | `barra-superior.spec.ts:397-408` | O afastamento de 2px do contorno de foco não é verificado. | Incluir o afastamento na verificação de foco dos botões. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- A spec não define a largura mínima útil do campo de busca no celular nem se o placeholder pode ser cortado. Mesmo com o recuo corrigido, o placeholder completo não caberá em 375px.
- A spec não informa o tamanho dos ícones dos botões. O mockup usa 18px, e o tema também declara 18px.

## Nota para o orquestrador

A-01 e A-02 têm origem em estilos globais que o `desenvolvedor` não pode editar durante a onda. No caso de A-02, os outros usos de `mat-icon-button` (`tela-login`, `tabela-itens-pedido`, `barra-filtros-pedidos`, `tabela-pedidos`, `area-envio`) podem ter o mesmo desvio; não foram medidos.
