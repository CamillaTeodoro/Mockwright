# Auditoria: Mensagem de estado — rodada 1

**Spec:** `specs/mensagem-estado.md`
**Veredito:** aprovado

Nenhum achado crítico, alto ou médio. Três achados baixos, opcionais.

## Execução

- Testes: 33/33 passaram, ignorados: 0. Três execuções seguidas em Chromium, sem instabilidade.
- Cobertura: linhas 100% (5/5), ramos 100% (10/10) (mínimo: 80%)
- Lint e tipos: ok (`npm run lint` do projeto, Prettier na pasta, `tsc --noEmit` com `tsconfig.spec.json` e `tsconfig.app.json`, todos sem erros)
- Não executados: build de produção e suíte completa, que cabem ao fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: vazio mostra a mensagem em um elemento com papel status e sem botão" | coberto |
| CA-02 | "CA-02: erro mostra a mensagem em um elemento com papel alert" | coberto |
| CA-03 | "CA-03: o clique no botão emite acao uma vez, sem valor" | coberto |
| CA-04 | "COR: CA-04 vazio com ícone e mensagem em texto suave"; "COR: CA-04 erro com ícone em erro-texto e mensagem em texto" (ambos nos temas claro e escuro) | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todos os critérios têm teste que os verifica. As suposições (espaço de 8px, 14px, altura do conteúdo, botão dentro do papel, rótulo vazio, mensagem longa) também são testadas. |
| 2. Estados | atende | Vazio e erro exercitados: ícone, papel, medidas e cores. Carregando e desabilitado não se aplicam. |
| 3. Entradas e saídas | atende | `tipo`, `mensagem` e `rotuloAcao` com valor inicial e troca; `rotuloAcao` com `null` e `''`; mensagem vazia e de 200 caracteres. `acao` verificada com contagem e valor. |
| 4. Qualidade das asserções | atende | Asserções sobre conteúdo, medidas e cores renderizadas. Nenhuma vazia ou tautológica. |
| 5. Comportamento, não implementação | atende | Ressalva pontual em A-03. O seletor interno do Material usado para ler a camada de estado é permitido em `.spec.ts`. |
| 6. Isolamento | atende | Sem dependências externas. Cada teste cria a própria instância; tema e janela são restaurados. |
| 7. Acessibilidade | atende | Papéis, `aria-hidden`, Tab, Enter, Espaço e foco visível verificados. Ressalva em A-01. |
| 8. Legibilidade | atende | Os nomes citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-icon` e `mat-stroked-button`, como a spec indica. Sem `::ng-deep` nem classes internas no componente. Usa `MatButtonHarness` e `MatIconHarness`. |
| 10. Cores do mockup | atende | Ver a conferência abaixo. |
| 11. Execução | atende | Sem falhas, sem testes ignorados, cobertura acima do mínimo. |

## Conferência de cores

O componente não está desenhado no mockup; a referência é a spec e a paleta aprovada. O botão segue `.btn-secundario` do mockup. A coluna "Cor exibida" vem dos testes `COR:`, que comparam a cor computada no navegador com `src/testing/paleta.ts` e passaram.

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-------------------------------|-------------|------------------------|----------|
| Ícone e mensagem, vazio | #647070 / #9FB3B1 | igual | COR: CA-04 vazio | confere |
| Ícone, erro | #B83F28 / #D78171 | igual | COR: CA-04 erro | confere |
| Mensagem, erro | #1E2A2A / #E6EFED | igual | COR: CA-04 erro | confere |
| Fundo e borda do contêiner, vazio e erro | nenhum | transparente, sem borda | COR: Estados sem fundo nem borda próprios | confere |
| Botão, fundo, repouso e hover | #FFFFFF / #0E2828 | igual | COR: Estados botão secundário | confere |
| Botão, texto, repouso | #1E2A2A / #E6EFED | igual | COR: Estados botão secundário | confere |
| Botão, borda, repouso | #E2DED5 / #274746 | igual | COR: Estados botão secundário | confere |
| Botão, texto e borda, hover | #0F5C5C / #7CC9C0 | igual | COR: Estados botão secundário | confere |
| Botão, contorno de foco | #0F5C5C / #7CC9C0 | igual | COR: Interação e acessibilidade, foco do botão | confere |

- **Tokens:** os usados pelo componente e pelo botão têm, em `src/styles/tokens.scss` e em `src/testing/paleta.ts`, os valores da paleta aprovada nos dois temas.
- **Origem do valor esperado:** a lista de testes tem valores literais; não lê os tokens.
- **Tema do Material:** o botão secundário é configurado com os tokens em `src/styles/_botoes.scss`.
- **Cor fixa no componente:** nenhuma.
- **Cor padrão da biblioteca:** nenhuma em uso. A camada de estado do botão tem opacidade 0 em hover e foco, verificada nos testes.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `projeto/src/app/shared/ui/mensagem-estado/mensagem-estado.spec.ts:269-271` | O teste de foco confere cor, estilo e espessura do contorno, mas não o afastamento de 2px definido em `specs/decisoes-projeto.md`. A regra é global e está correta em `src/styles/_base.scss`. | Incluir o afastamento na verificação do foco. |
| A-02 | Baixa | `projeto/src/app/shared/ui/mensagem-estado/mensagem-estado.spec.ts:188-199` | O teste de medidas por largura de janela só exercita o tipo `vazio`. O componente não tem regra de estilo por breakpoint, portanto o risco é pequeno. | Exercitar também o tipo `erro`. |
| A-03 | Baixa | `projeto/src/app/shared/ui/mensagem-estado/mensagem-estado.spec.ts:194` | A verificação de `flexDirection` prende o teste à técnica de layout. O empilhamento já é medido por posição nas linhas 166-172, mas só em 1280px. | Verificar o empilhamento pela posição dos elementos em cada largura. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- Nenhuma contradição encontrada. As suposições registradas são compatíveis com as decisões do projeto.
- `role="status"` é uma região dinâmica: alguns leitores de tela não anunciam o conteúdo quando a região é inserida já preenchida, que é o uso previsto nas telas. A spec foi cumprida; convém verificar o anúncio do estado vazio na auditoria das telas.
