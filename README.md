# Framework front-end

Fluxo de dois agentes (desenvolvedor e auditor) que transforma um mockup em componentes
front-end testados. Roda sobre o Claude Code.

**Primeiro corte:** mockup `.html` → Angular, projeto novo.
Fora do primeiro corte (entram depois): React, Vue, Figma, projeto existente.

## Como usar

0. **Uma única vez:** crie a pasta `.claude/agents/` aqui dentro e mova para ela os dois
   arquivos de `agentes/` (`desenvolvedor.md` e `auditor.md`). É de lá que o Claude Code
   carrega os subagentes.
1. Coloque o mockup em `mockups/`.
2. Abra esta pasta no Claude Code e peça: `Inicie o fluxo com o mockup mockups/<arquivo>.html`.
3. O Claude segue as fases descritas em `CLAUDE.md`, parando nos pontos de aprovação.

## Fases e artefatos

| Fase | Quem faz | Artefato gerado | Aprovação humana |
|------|----------|-----------------|------------------|
| 1. Análise | orquestrador | `specs/inventario.md` | não |
| 2. Perguntas | orquestrador, com revisão de prontidão do desenvolvedor | `specs/decisoes-projeto.md` e `specs/<componente>.md` | **sim (única parada)** |
| 3. Base do projeto | desenvolvedor | `projeto/` (Angular + tokens de cor) | não |
| 4. Desenvolvimento | desenvolvedor | componente + testes | não |
| 5. Auditoria | auditor | `auditorias/<componente>-rodada-N.md` | não |
| 6. Correção | desenvolvedor | código corrigido | não (impasse vai para `auditorias/pendencias.md`) |

## Estrutura

```
CLAUDE.md                  regras do fluxo (lido automaticamente pelo Claude Code)
agentes/                   instruções dos agentes (mover para .claude/agents/)
docs/                      roteiro de perguntas, padrões Angular, definição de pronto,
                           rubrica de auditoria, política de dependências
templates/                 modelos de inventário, decisões, spec e relatório
mockups/                   entrada: mockups do desenvolvedor
specs/                     contrato de escopo (gerado nas fases 1 e 2)
auditorias/                relatórios do auditor
projeto/                   projeto Angular gerado
```

## Paralelismo

Os componentes são desenvolvidos em ondas. Os que não dependem de nenhum outro formam a
onda 1 e são feitos em paralelo (até 4 por vez); cada onda seguinte só começa quando a
anterior passa em build, lint e testes. Arquivos compartilhados são alterados apenas
entre as ondas.

## Modelos

- Orquestrador (fases 1 e 2): usa o modelo selecionado na sessão. Recomendado: Opus.
- Auditor: `model: opus`, definido em `.claude/agents/auditor.md`.
- Desenvolvedor: `model: sonnet`, definido em `.claude/agents/desenvolvedor.md`. Se gerar
  muitas rodadas de reprovação, vale subir para `opus`.

## Limites conhecidos

- O auditor recebe apenas ferramentas de leitura e de execução de comandos. A execução de
  comandos existe para rodar os testes; a proibição de alterar arquivos por esse caminho
  está nas instruções dele, não em um bloqueio técnico. Para bloqueio real, configure as
  permissões do Claude Code para negar escrita a esse agente.
- As cores são conferidas por testes em navegador real. O restante da fidelidade visual
  (espaçamento, tipografia, alinhamento) é conferido por revisão, não por comparação
  automática de screenshots. Isso é um candidato a próxima evolução.

