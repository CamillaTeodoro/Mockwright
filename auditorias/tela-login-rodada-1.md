# Auditoria: Tela de login — rodada 1

**Spec:** `specs/tela-login.md`
**Veredito:** aprovado (nenhum achado crítico ou alto; 2 médios e 3 baixos)

## Execução

- Testes: 48/48, ignorados: 0. Cinco execuções seguidas, todas com 48/48.
- Cobertura: linhas 100%, ramos 100% (mínimo: 80%)
- Lint e tipos: ok. `npm run lint` sem erros no projeto inteiro; tipos verificados na compilação dos testes; Prettier sem diferenças na pasta. `ng build` não foi executado.

## Matriz de critérios de aceite

Linhas de `tela-login.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 123 (conteúdo), 138 (base), 148 (tipos e asterisco), 158 (medidas), 174 (centralização), 182 (tela estreita), 190 (janela baixa), 199 e 205 (nome, foco inicial, ordem de foco) | coberto |
| CA-02 | l. 216, 224, 233, 243, 251 | coberto |
| CA-03 | l. 259 e 270 (5 formatos inválidos) | coberto |
| CA-04 | l. 283, 299, 307 | coberto |
| CA-05 | l. 316 (6 valores de `retorno`, com `//` e `http://`) | coberto |
| CA-06 | l. 334 e 349 | coberto |
| CA-07 | l. 360, 378, 389 | coberto |
| CA-08 | l. 408 e 426 | coberto |
| CA-09 | l. 452 a 530, nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todos os critérios têm teste que os verifica. |
| 2. Estados | atende | Padrão, senha visível, erro de campo, carregando e erro são exercitados. |
| 3. Entradas e saídas | atende | Sem entradas nem saídas. O parâmetro `retorno` é testado com valores válidos, inválidos, vazio e ausente. |
| 4. Qualidade das asserções | atende | Conferem valores enviados, destino da navegação, foco e textos. |
| 5. Comportamento, não implementação | atende | Sem acesso a membros privados. Partes internas do Material só para leitura de cor. |
| 6. Isolamento | atende | `SessaoService`, `ActivatedRoute` e a navegação são dublês. Ponteiro, tema e janela são restaurados a cada teste. |
| 7. Acessibilidade | atende | Foco inicial, ordem de foco, Enter, foco no primeiro inválido, nomes acessíveis e papel `alert` são verificados. |
| 8. Legibilidade | atende | Todos os nomes citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | Usa as peças do campo "Base" e os harnesses de cartão, campo, entrada e botão. |
| 10. Cores do mockup | atende parcialmente | Sem divergência de cor e sem cor fixa no componente. Faltam medições de campo desabilitado e em hover (A-01) e da sombra do cartão (A-03). |
| 11. Execução | atende | Sem falha, sem teste ignorado e sem instabilidade em cinco execuções. |

## Conferência de cores

A tela não existe no mockup; a referência é CA-09 e a paleta aprovada. Valores no formato claro / escuro.

| Papel e estado | Cor esperada | Cor exibida | Teste (linha) | Situação |
|----------------|--------------|-------------|---------------|----------|
| Fundo da página | `--cor-fundo` #F5F3EE / #081C1C | igual | 452 | ok |
| Fundo do cartão | `--cor-superficie` #FFFFFF / #0E2828 | igual | 452 | ok |
| Borda do cartão | `--cor-borda` #E2DED5 / #274746 | igual | 452 | ok |
| Sombra do cartão | `--sombra-cartao` | não medida; tema correto no código | nenhum | A-03 |
| Marca, título e rótulos | `--cor-texto` #1E2A2A / #E6EFED | igual | 452 | ok |
| Subtítulo | `--cor-texto-suave` #647070 / #9FB3B1 | igual | 452 | ok |
| Asterisco | `--cor-erro-texto` #B83F28 / #D78171 | igual | 452 | ok |
| Botão "Entrar", repouso e foco | `--cor-primaria` #0F5C5C, texto #FFFFFF | igual | 468 | ok |
| Botão "Entrar", hover | `--cor-primaria-escura` #0A4242, texto #FFFFFF | igual, camada de estado com opacidade 0 | 468 | ok |
| Botão "Entrar", desabilitado | #0F5C5C e #FFFFFF, opacidade .45 | igual | 520, 334 | ok |
| Contorno de foco dos botões | `--cor-foco` #0F5C5C / #7CC9C0 | igual | 468, 495 | ok (espessura: A-04) |
| Campo, repouso (borda e texto) | `--cor-borda` e `--cor-texto` | igual | 486 | ok |
| Campo, foco (borda e contorno) | `--cor-primaria-texto` e `--cor-primaria-clara` | igual | 486 | ok |
| Campo, erro (borda e mensagem) | `--cor-erro` #C4432B e `--cor-erro-texto` | igual | 510 | ok |
| Campo, hover (borda) | `--cor-borda`; com erro, `--cor-erro` | não medida; tema correto no código | nenhum | A-01 |
| Campo, desabilitado (borda e texto) | `--cor-borda` e `--cor-texto`, opacidade .45 | cores não medidas; opacidade medida só no campo Senha | nenhum `COR:` | A-01 |
| Botão de senha, repouso | `--cor-texto`, fundo transparente | igual | 495 | ok |
| Botão de senha, hover | fundo `--cor-fundo`, borda `--cor-borda` | igual, camada de estado com opacidade 0 | 495 | ok |
| Botão de senha, desabilitado | `--cor-texto`, sem opacidade própria | igual | 520, 334 | ok |
| Mensagem de erro do envio | `--cor-erro-texto` #B83F28 / #D78171 | igual | 520 | ok |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `tela-login.spec.ts:486` e `:520` | O teste do carregamento mede a cor dos dois botões, mas não a borda nem o texto dos campos desabilitados. A borda dos campos em hover também não é medida, nem em repouso nem com erro. | Falta teste `COR:`, nos dois temas, para borda e texto dos campos desabilitados, com a opacidade nos dois campos, e para a borda em hover, normal e com erro. |
| A-02 | Média | `tela-login.html:64`; origem em `src/styles/_botoes.scss` (regra de `[mat-icon-button]`) | O ícone de mostrar/ocultar senha tende a ficar fora do centro do botão. É o mesmo desvio global de A-02 em `auditorias/barra-superior-rodada-1.md`. Não medido na tela real: em uma página isolada, o ícone ficou com 24px (o tema declara 18px) e deslocado 3px quando os estilos do Material carregam depois dos globais. Os testes da tela não medem o ícone. | Correção global, em arquivo compartilhado, a cargo do orquestrador: ícone de 18px centralizado. Depois, falta teste nesta tela que compare os centros do ícone e do botão e o tamanho do ícone. |
| A-03 | Baixa | `tela-login.spec.ts:452` | A sombra do cartão, definida nas decisões, não é medida. | Incluir a sombra no teste do cartão, nos dois temas, ou deixar a verificação só no teste do tema. |
| A-04 | Baixa | `tela-login.spec.ts:483`, `:490` e `:507` | Os testes de foco leem só a cor do contorno, não o estilo nem a espessura de 2px. | Verificar também estilo e espessura do contorno nos três casos. |
| A-05 | Baixa | `tela-login.spec.ts:158` | A forma dos rótulos (acima do campo, 13px/600) e a posição do botão de senha no fim do campo não são verificadas. | Incluir os dois pontos no teste de medidas. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- As suposições registradas descrevem o comportamento implementado, e as que mudam o comportamento têm teste.
- A spec não informa o tamanho do ícone do botão de senha. O tema declara 18px.

## Nota para o orquestrador

- A-02 depende de mudança em `src/styles/_botoes.scss`. Uma única correção global atende também a `barra-superior` e aos demais usos de `mat-icon-button`.
- A rota `/login` ainda não existe em `src/app/app.routes.ts`. Isso cabe à spec de navegação.

## Após a rodada 1 (registro do orquestrador)

Veredito aprovado. A causa de A-02 (ícone fora do centro) foi corrigida pelo orquestrador no tema global (`_botoes.scss`). O desenvolvedor tratou em seguida A-01, A-02, A-04 e A-05 só em `tela-login.spec.ts` (A-03 fica coberto pelo teste do tema): 54/54 testes em 5 execuções seguidas, linhas e ramos 100%, lint sem erros. O comportamento não mudou. Sem nova auditoria, por se tratar de componente já aprovado.
