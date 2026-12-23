# Auditoria: area-envio — rodada 1

**Spec:** `specs/area-envio.md`
**Veredito:** aprovado

Nenhum achado crítico ou alto. Um achado médio e três baixos.

## Execução

- Testes: 47/47, ignorados: 0 (uma execução, com `npm run teste:componente -- shared/ui/area-envio`, em Chromium; repetição para medir instabilidade não foi feita)
- Cobertura: linhas 100%, ramos 97,22% (mínimo: 80%). Ramo não coberto: `area-envio.ts:52`, valor alternativo de `tamanho` quando `arquivo` é nulo, que o template nunca usa.
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc --noEmit` com `tsconfig.app.json` sem erros; specs compiladas pelo `ng test`)

## Matriz de critérios de aceite

Todos os testes estão em `projeto/src/app/shared/ui/area-envio/area-envio.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | "CA-01: sem arquivo mostra os textos padrão..." (l. 106) | coberto |
| CA-02 | "CA-02: um PDF de 1 MB..." (l. 129) e "CA-02: o campo é limpo..." (l. 151) | coberto |
| CA-03 | "CA-03: um PNG válido solto..." (l. 172) e "arrastar algo que não é arquivo é ignorado" (l. 185) | coberto |
| CA-04 | Testes das l. 203, 215 e 228 (tipo recusado, `tiposAceitos`, arquivo sem tipo) | coberto |
| CA-05 | Testes das l. 243 e 255 (limite exato, limite + 1 byte, valor decimal) | coberto |
| CA-06 | Testes das l. 272 e 288 (nulo, textos, foco, erro apagado) | coberto |
| CA-07 | Testes das l. 310 e 319 | coberto |
| CA-08 | Testes das l. 328 e 345 | coberto |
| CA-09 | "COR: CA-09 padrão", "arrastando" e "mensagem de erro" (l. 543, 554, 566), nos dois temas | coberto |
| CA-10 | "CA-10: arquivo inválido mantém o anterior..." (l. 355) | coberto |
| CA-11 | Testes das l. 370, 393 e 404 | coberto |
| CA-12 | "CA-12: 348.160 bytes..." (l. 430) | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 12 critérios têm teste que verifica o comportamento. |
| 2. Estados | atende | Padrão, arrastando, com arquivo, erro e desabilitado são exercitados. |
| 3. Entradas e saídas | atende parcialmente | As 7 entradas e a emissão de `arquivoChange` são testadas, com limites. Falta a substituição por soltar (A-01). |
| 4. Qualidade das asserções | atende | Valores exatos, contagem de emissões e `defaultPrevented`; sem asserção vazia. |
| 5. Comportamento, não implementação | atende | Consultas por papel e nome na maior parte. Classes próprias só para estilo e texto. |
| 6. Isolamento | atende | Cada teste cria seu componente; tema e janela são restaurados no `afterEach`. |
| 7. Acessibilidade | atende | Grupo com nome, `alert`, Tab, foco visível e foco após remover. Falta Espaço em "Remover arquivo" (A-02). |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | Base "próprio" aprovada; usa `mat-button`, `mat-icon-button` e `mat-icon`, com overrides oficiais. Testes usam `MatButtonHarness` e `MatIconHarness`. |
| 10. Cores do mockup | atende | Testes `COR:` passam nos dois temas; valor esperado vem de `src/testing/paleta.ts`. Lacuna menor em A-03. |
| 11. Execução | atende | Tudo passa, sem teste ignorado, acima do mínimo. |

## Conferência de cores

"Cor exibida" é a comparada pelos testes no navegador, que passaram. Valores: claro / escuro.

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Borda, padrão | `--cor-borda` #E2DED5 / #274746 | igual | CA-09 padrão | ok |
| Fundo, padrão | `--cor-superficie-suave` #FAF9F5 / #133131 | igual | CA-09 padrão | ok |
| Texto e ajuda, padrão | `--cor-texto-suave` #647070 / #9FB3B1 | igual | CA-09 padrão | ok |
| Link, padrão e hover | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | CA-09 padrão; hover | ok |
| Borda, arrastando | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | CA-09 arrastando | ok |
| Fundo, arrastando | `--cor-primaria-clara` #DCEDEA / #164A48 | igual | CA-09 arrastando | ok |
| Texto, ajuda e link, arrastando | `--cor-texto` #1E2A2A / #E6EFED | igual | CA-09 arrastando | ok |
| Mensagem de erro | `--cor-erro-texto` #B83F28 / #D78171 | igual | CA-09 mensagem de erro | ok |
| Nome do arquivo e ícone de remover | `--cor-texto` #1E2A2A / #E6EFED | igual | Estados (Com arquivo) | ok |
| Ícone `description` e tamanho | `--cor-texto-suave` #647070 / #9FB3B1 | igual | Estados (Com arquivo) | ok |
| Ícone `description` e tamanho, arrastando | `--cor-texto` #1E2A2A / #E6EFED | igual | Estados (Com arquivo) | ok |
| Remover, hover (fundo) | `--cor-fundo` #F5F3EE / #081C1C | igual | hover | ok |
| Remover, hover (borda) | `--cor-borda` #E2DED5 / #274746 | igual | hover | ok |
| Foco, link e remover | `--cor-foco` #0F5C5C / #7CC9C0 | igual | foco visível | ok |
| Desabilitado: borda, fundo, texto, link, nome, remover | cores do estado normal, opacidade .45 | igual | desabilitado mantém as cores | ok |
| Desabilitado: ajuda, ícone `description`, tamanho | `--cor-texto-suave` | não medida; pelo código, herdam a cor da área | nenhum | ver A-03 |

Pelo código: os tokens usados têm os valores da paleta aprovada nos dois temas; não há cor com valor fixo em `area-envio.html`, `.scss` ou `.ts`.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Média | `area-envio.spec.ts:161` e `:355` | Substituir um arquivo presente, e recusar um inválido mantendo o anterior, só são testados disparando `change` no campo oculto. Com arquivo presente, o botão "selecione um arquivo" não existe na tela, então o caminho real do usuário é soltar, e ele não é testado com a área habilitada. | Falta teste que solte, com arquivo já presente, um arquivo válido (substitui e emite uma vez) e um inválido (mantém o anterior e mostra o erro). |
| A-02 | Baixa | `area-envio.spec.ts:476` | O teste de teclado de "Remover arquivo" usa só Enter; Espaço não é exercitado. | Exercitar também Espaço. |
| A-03 | Baixa | `area-envio.spec.ts:626` | O teste de cor do desabilitado não mede ajuda, ícone `description` e tamanho. | Incluir os três papéis no teste do estado desabilitado. |
| A-04 | Baixa | `area-envio.spec.ts:80` | O auxiliar `arrastando()` devolve a cor de fundo, não um booleano; o nome confunde a leitura das asserções. | Renomear conforme o que devolve. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

1. **Substituição pelo seletor.** A spec diz "Escolher novo arquivo com um já presente: substitui", mas o estado "Com arquivo" troca os textos e o botão "selecione um arquivo" pelo nome e "Remover arquivo". Assim, a substituição direta só é possível arrastando; por teclado é preciso remover antes. Confirmar se é o desejado.
2. **Foco após escolher.** A spec define o foco só após remover. Ao escolher um arquivo pelo botão, ele sai da tela e, pela leitura do código, o foco do teclado se perde (não verificado em teste). Convém definir o destino, por exemplo "Remover arquivo".
3. **Erro repetido.** Se dois arquivos seguidos são recusados pelo mesmo motivo, a mensagem não muda e o leitor de tela pode não anunciá-la de novo. A spec não trata o caso.
4. **Textos fixos.** `textoAjuda` e a mensagem de tipo não acompanham `tiposAceitos` e `tamanhoMaximoMb`; quem mudar essas entradas precisa ajustar `textoAjuda`, e a mensagem de tipo continuará citando PDF, PNG e JPG (suposição 4 da spec).
