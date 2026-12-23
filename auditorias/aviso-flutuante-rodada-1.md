# Auditoria: aviso-flutuante — rodada 1

**Spec:** `specs/aviso-flutuante.md`
**Veredito:** aprovado

## Execução

- Testes: 28/28, ignorados: 0. Três execuções seguidas de `npm run teste:componente -- src/app/core/aviso`, todas com 28 passando
- Cobertura: linhas 100%, ramos 100% (mínimo: 80%)
- Lint e tipos: ok (`ng lint`, `prettier --check` na pasta, `tsc --noEmit` com `tsconfig.app.json`; `tsconfig.spec.json` sem erros nos arquivos do aviso)
- Não executados: build de produção e suíte completa, que são do fechamento da onda

## Matriz de critérios de aceite

Arquivos: S = `projeto/src/app/core/aviso/aviso.service.spec.ts`; F = `projeto/src/app/core/aviso/aviso-flutuante/aviso-flutuante.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | S:38: mensagem visível, ícone `check`, 16px | coberto |
| CA-02 | S:48: presente em 3,9 s e ausente em até 4,1 s, com temporizadores falsos | coberto |
| CA-03 | S:62 (clique), S:74 (Tab e Enter), S:89 (fechar pelo tempo não chama `aoAcionar`) | coberto |
| CA-04 | S:111: harness e ausência de `button` | coberto |
| CA-05 | S:128: só a segunda mensagem; a ação da primeira não é chamada | coberto |
| CA-06 | S:141: `neutro` explícito e tipo omitido | coberto |
| CA-07 | F:102, F:120, nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todos os critérios têm asserção que falharia se o comportamento quebrasse |
| 2. Estados | atende | Padrão, com ação e erro exercitados; os demais não se aplicam |
| 3. Entradas e saídas | atende | Todas as opções testadas, inclusive `rotuloAcao` vazio, ação sem `aoAcionar` e `aoAcionar` sem rótulo |
| 4. Qualidade das asserções | atende | Limites de tempo dos dois lados, medidas exatas de posição, contagem de chamadas |
| 5. Comportamento, não implementação | atende | O seletor interno do Material (F:123, F:133) só lê estilo computado, permitido em `.spec.ts` pelas decisões |
| 6. Isolamento | atende | `MatSnackBar` real, coerente com teste de integração; tema, janela e temporizadores são restaurados |
| 7. Acessibilidade | atende | `polite`/`assertive`, `aria-hidden`, foco não roubado, Tab, Enter e contorno de foco. Lacuna menor em A-02 |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério ou a seção da spec |
| 9. Uso da biblioteca de componentes | atende | `MatSnackBar.openFromComponent`, `mat-icon`, `mat-button`; `MatSnackBarHarness` usado; sem `::ng-deep` nem classes internas no SCSS |
| 10. Cores do mockup | atende | Ver tabela abaixo |
| 11. Execução | atende | Sem falhas, sem ignorados, sem instabilidade em três execuções |

## Conferência de cores

| Papel e estado | Cor esperada | Cor exibida | Teste de cor que cobre | Situação |
|----------------|--------------|-------------|------------------------|----------|
| Fundo, claro | #1E2A2A | #1E2A2A | F:102, F:112 | ok |
| Fundo, escuro | #274746 | #274746 | F:102, F:112 | ok |
| Texto, dois temas | #FFFFFF | #FFFFFF | F:102, F:112 | ok |
| Ícone de sucesso, dois temas | #7BD3A1 | #7BD3A1 | F:102 | ok |
| Ícone de erro, dois temas | #E8A33D | #E8A33D | F:112 | ok |
| Ação padrão, dois temas | #E8A33D, fundo transparente | igual | F:102 | ok |
| Ação com hover | sem mudança (o mockup não define hover para `.btn-texto`) | igual, camada de estado com opacidade 0 | F:120 | ok |
| Ação com foco | contorno 2px #E8A33D | igual | F:130 | ok |
| Sombra | nenhuma | nenhuma | F:44 | ok |

Conferência no código: os tokens usados são iguais aos da paleta aprovada; `mat.snack-bar-overrides` em `src/styles/_pecas.scss` usa esses tokens; não há cor fixa no SCSS nem no HTML do componente. O estado pressionado não tem teste próprio; o mockup não o define, e a camada de estado correspondente está com opacidade 0.

## Achados

Nenhum achado crítico, alto ou médio.

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `aviso-flutuante.spec.ts:74` | A mensagem longa só é testada em 360px. A largura máxima de 672px e a quebra de linha no desktop, registradas em "Suposições", não têm teste | Falta teste de mensagem longa em 1280px que verifique a largura máxima e a ausência de transbordo |
| A-02 | Baixa | `aviso.service.spec.ts:153` e `:187` | O `aria-hidden` é verificado só no ícone de sucesso, não no de erro | Estender a verificação ao tipo `erro` |
| A-03 | Baixa | `aviso-flutuante.scss:64` | A largura no celular parte de `100vw`, que inclui a barra de rolagem quando ela ocupa espaço (janela estreita no desktop). Pela leitura do código, a margem esquerda ficaria menor que 16px nesse caso. Não reproduzido | Basear a largura na área útil do contêiner, ou testar com página rolável |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- O CA-02 diz "passados 4 s" e a suposição esclarece que a contagem começa no fim da abertura. O teste é coerente com essa leitura.
- Quatro segundos é pouco para alcançar "Desfazer" pelo teclado ou por leitor de tela, e a spec não prevê pausa com foco ou mouse sobre o aviso. O projeto adota WCAG 2.2 AA, cujo critério 2.2.1 (tempo ajustável) pode se aplicar a uma ação com tempo limitado. Como a duração vem do mockup e foi aprovada, isto não é achado do componente: cabe ao usuário decidir.
