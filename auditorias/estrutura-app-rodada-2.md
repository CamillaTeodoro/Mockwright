# Auditoria: estrutura-app — rodada 2

**Spec:** `specs/estrutura-app.md`
**Veredito:** aprovado (nenhum achado crítico, alto ou médio; 1 baixo)

## Execução

- Testes: 30/30, ignorados: 0. Três execuções seguidas de `npm run teste:componente -- core/estrutura`, todas com 30/30.
- Cobertura: linhas 100% (28/28), ramos 100% (13/13) (mínimo: 80%). Instruções 97,14% e funções 92,3%; o relatório não aponta nenhuma linha descoberta.
- Lint e tipos: ok. `ng lint` no projeto, Prettier na pasta, `tsc` com `tsconfig.app.json` e com `tsconfig.spec.json`, todos sem erros.
- Não executados: build completo e suíte completa, que ficam para o fechamento da onda.
- A capacidade dos testes de detectar regressões foi avaliada por leitura das asserções, sem alterar código.

## Matriz de critérios de aceite

Os 9 critérios continuam cobertos pelos mesmos testes da rodada 1 (`auditorias/estrutura-app-rodada-1.md`).

Comportamentos registrados em "Suposições" desde a rodada 1:

| Comportamento | Teste que cobre | Situação |
|---------------|-----------------|----------|
| Volta ao topo ao trocar de caminho | `Comportamento: trocar de tela pelo menu volta o conteúdo / a janela ao topo` (1280px e 390px) | coberto |
| Mantém a posição quando só a consulta muda | `Comportamento: mudar só a consulta mantém a posição ...` (1280px e 390px) | coberto |
| Mantém a posição quando só o fragmento muda | nenhum | sem teste (A-03) |
| `main` sem contorno ao receber o foco do link de pular | asserção de `outlineStyle` nos dois testes de CA-07 | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 9 critérios têm teste que verifica o resultado. Falta só o caso do fragmento, que não é critério de aceite (A-03). |
| 2. Estados | atende | Padrão e vazio (sem usuário) exercitados, além do menu fixo ao rolar. |
| 3. Entradas e saídas | atende | O componente não tem entradas nem saídas. As ligações com os quatro serviços e o roteador são testadas pela interface. |
| 4. Qualidade das asserções | atende | Os testes de rolagem confirmam a posição 500 antes de navegar e exigem 0 ou 500 depois. |
| 5. Comportamento, não implementação | atende | O ponto acoplado ao Material foi retirado. |
| 6. Isolamento | atende | Serviços substituídos por dublês, rotas falsas; sinais, tema, janela e ponteiro reiniciados a cada teste. |
| 7. Acessibilidade | atende | Marcos, ordem de foco, link de pular visível só em foco, `tabindex="-1"`, foco do `main` e Escape verificados. |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-sidenav-container`, `mat-sidenav` em modo `side` e `mat-sidenav-content`; `BreakpointObserver`; marcação própria só até 760px. |
| 10. Cores do mockup | atende | Tokens iguais à paleta aprovada; cores do sidenav por `mat.sidenav-overrides`; nenhuma cor fixa; sem `::ng-deep`. |
| 11. Execução | atende | Sem teste ignorado e sem instabilidade em três execuções. |

## Conferência de cores

Todos os papéis da tabela da rodada 1 conferem. O único que estava sem medição agora tem teste:

| Papel e estado | Cor esperada | Cor exibida | Teste de cor que cobre | Situação |
|----------------|--------------|-------------|------------------------|----------|
| `main` ao receber o foco do link de pular | sem contorno (Suposições) | sem contorno | asserção em `CA-07` (1280px e 390px) | ok |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-03 | Baixa | `estrutura.spec.ts:309`; `estrutura.ts:69` | A spec diz que mudança só de fragmento mantém a posição de rolagem, mas os testes cobrem apenas a mudança de consulta. Pela leitura, o código trata os dois casos na mesma expressão, e não há navegação por fragmento em `src/app`. | Falta teste para a mudança só de fragmento. |

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 | sim | Decisão registrada em "Suposições" (o `main` não exibe contorno) e verificada nos testes de CA-07, nas duas larguras. |
| A-02 | sim | A asserção de fundo transparente em `mat-sidenav-content` foi removida. |
| Observação sobre rolagem ao trocar de tela | sim | Comportamento registrado na spec, implementado e testado acima e abaixo de 760px. |

## Observações sobre a spec

- **Voltar e avançar do navegador:** pela regra registrada, voltar para uma tela anterior também abre no topo, sem recuperar a posição em que o usuário estava. É coerente com o mockup, que não tem histórico, e não é achado. Vale citar ao usuário no encerramento.
