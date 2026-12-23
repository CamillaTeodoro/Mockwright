# Auditoria: Faixa de destaque — rodada 1

**Spec:** `specs/faixa-destaque.md`
**Veredito:** aprovado

Nenhum achado crítico, alto ou médio. Dois achados baixos, opcionais.

## Execução

- Testes: 22/22 passaram, ignorados: 0. Três execuções seguidas em Chromium, sem instabilidade.
- Cobertura: linhas 100%, ramos 100% (mínimo: 80%)
- Lint e tipos: ok (`ng lint` do projeto, Prettier na pasta, `tsc` com `tsconfig.spec.json` e `ngc` com `tsconfig.app.json`, todos sem erros)
- Não executados: build de produção e suíte completa, que cabem ao fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: mostra o título, a descrição e um botão com o rótulo da ação"; "CA-01: acompanha a troca das entradas" | coberto |
| CA-02 | "CA-02: o clique no botão emite acao uma vez"; "CA-02: clicar fora do botão não emite acao" | coberto |
| CA-03 | "CA-03: o ícone não é exposto a leitores de tela" | coberto |
| CA-04 | "COR: CA-04 fundo, círculo, ícone, título, descrição e botão"; "COR: CA-04 sem borda nem sombra no cartão"; "COR: CA-04 o botão mantém as cores ao passar o mouse, sem camada de estado" (todos nos temas claro e escuro) | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os quatro critérios têm teste que os verifica. Responsividade, foco e as suposições de layout também são testados. |
| 2. Estados | atende | "Padrão" é o único estado aplicável. São verificados: raio, padding, espaço de 18px, círculo de 56px, ícone de 28px, tipografia do título, 2px entre os textos, ausência de borda e sombra, botão à direita. |
| 3. Entradas e saídas | atende | `titulo`, `descricao` e `rotuloAcao`: valor inicial e troca, com textos de 200 caracteres. `icone`: padrão e valor informado. `acao`: uma emissão, sem valor. |
| 4. Qualidade das asserções | atende | Medidas e cores renderizadas, com valores exatos. |
| 5. Comportamento, não implementação | atende | Ressalva pontual em A-01. |
| 6. Isolamento | atende | Sem dependências externas. Janela e tema são restaurados ao final. |
| 7. Acessibilidade | atende | Tab, Enter e espaço reais, foco visível, `aria-hidden` do ícone e nome acessível do botão. |
| 8. Legibilidade | atende | Os nomes citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-card`, `mat-icon` e `mat-flat-button` com `botao-destaque`, ajustados por `mat.card-overrides`. Sem `::ng-deep` nem classes internas. Ver A-02 para o cartão. |
| 10. Cores do mockup | atende | Ver a conferência abaixo. |
| 11. Execução | atende | Sem falhas, sem testes ignorados, cobertura acima do mínimo. |

## Conferência de cores

As cores abaixo são iguais nos dois temas.

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Fundo da faixa | #0F5C5C | #0F5C5C | CA-04 fundo, círculo, ícone... | ok |
| Círculo | #0A4242 | #0A4242 | CA-04 fundo, círculo, ícone... | ok |
| Ícone | #E8A33D | #E8A33D | CA-04 fundo, círculo, ícone... | ok |
| Título | #FFFFFF | #FFFFFF | CA-04 fundo, círculo, ícone... | ok |
| Descrição | rgba(255,255,255,.85) | rgba(255,255,255,.85), opacidade 1 | CA-04 fundo, círculo, ícone... | ok |
| Botão, fundo | #E8A33D | #E8A33D | CA-04 fundo, círculo, ícone... | ok |
| Botão, texto | #1E2A2A | #1E2A2A | CA-04 fundo, círculo, ícone... | ok |
| Botão em hover | sem mudança (o mockup não define hover) | #E8A33D / #1E2A2A, camada de estado 0 | CA-04 o botão mantém as cores ao passar o mouse | ok |
| Botão em foco, contorno | #E8A33D (derivada, em `decisoes-projeto.md`) | #E8A33D, 2px, afastamento 2px | Interação e acessibilidade: foco visível | ok |
| Borda e sombra do cartão | nenhuma | nenhuma | CA-04 sem borda nem sombra no cartão | ok |

Pelo código: os tokens usados têm os valores da paleta aprovada; `src/testing/paleta.ts` tem valores próprios; o botão destaque é configurado em `src/styles/_botoes.scss`; nenhuma cor com valor fixo nos arquivos do componente.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `faixa-destaque.spec.ts`, linhas 36 a 38, 127, 128, 160 e 184 | Título, descrição, círculo e bloco de textos são localizados pela estrutura (`p`, `p + p`, `parentElement`). Trocar a marcação sem mudar o visual quebraria os testes. | Localizar título e descrição pelo texto exibido, como já é feito em CA-01. |
| A-02 | Baixa | `faixa-destaque.spec.ts`, linha 33 | O cartão é localizado só pela tag `mat-card`. Nenhum teste usa o harness de cartão do Material. | Verificar a presença do cartão pelo harness da biblioteca. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

Nenhuma contradição encontrada. A figura do mockup (caixa desenhada em SVG) foi trocada pelo Material Symbol `deployed_code`, conforme a própria spec; não é divergência.
