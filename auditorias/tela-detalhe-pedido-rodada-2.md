# Auditoria: tela-detalhe-pedido — rodada 2

**Spec:** `specs/tela-detalhe-pedido.md`
**Veredito:** aprovado

O único achado da rodada 1 (A-01, teste de cor instável) não se repetiu em 15 execuções completas seguidas. Não há achados novos.

## Execução

- Testes: 17/17 em 15 de 15 execuções completas; ignorados: 0
- Só os testes `COR:` (`--filter="COR:"`): 6/6 em 3 de 3 execuções
- Cobertura: linhas 100%, ramos 88,88% (mínimo: 80%)
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc` de aplicação e de testes e `ngc` sem erros)

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 53 (título `h1` e trilha), l. 61 (troca do número), l. 70 (parâmetro de rota) | coberto |
| CA-02 | l. 88 (aviso visível, 20px abaixo do cabeçalho) | coberto |
| CA-03 | l. 97 (link secundário com `href="/pedidos"`), l. 111 (clique navega) | coberto |
| CA-04 | l. 163 (repouso), l. 174 (hover), l. 184 (foco), nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todo critério tem teste com asserção relevante. |
| 2. Estados | atende | Só existe o estado padrão. |
| 3. Entradas e saídas | atende | `numero` testado por entrada direta, por troca, pela rota e com "007". Não há saídas. |
| 4. Qualidade das asserções | atende | Textos, destino, navegação e cores comparados com valores exatos. |
| 5. Comportamento, não implementação | atende | Consultas por papel e nome acessível. |
| 6. Isolamento | atende | Antes de cada teste o ponteiro vai para um ponto neutro (l. 44-51), e o tema é restaurado. |
| 7. Acessibilidade | atende | Tab, Enter, contorno de foco e `h1` único verificados. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | Composição prevista na spec, com `a mat-stroked-button`; usa `MatButtonHarness`. |
| 10. Cores do mockup | atende | Testes de cor passam nos dois temas, com valor esperado vindo da paleta. Sem cor fixa no componente. |
| 11. Execução | atende | 15 execuções completas sem falha; cobertura acima do mínimo. |

## Conferência de cores

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-------------------------------|-------------|------------------------|----------|
| Link, borda (repouso) | `--cor-borda` #E2DED5 / #274746 | igual | l. 163 | ok |
| Link, fundo (repouso) | `--cor-superficie` #FFFFFF / #0E2828 | igual | l. 163 | ok |
| Link, texto (repouso) | `--cor-texto` #1E2A2A / #E6EFED | igual | l. 163 | ok |
| Link, borda e texto (hover) | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | l. 174 | ok |
| Link, fundo (hover) | `--cor-superficie` #FFFFFF / #0E2828 | igual | l. 174 | ok |
| Link, contorno (foco) | `--cor-foco` #0F5C5C / #7CC9C0 | igual | l. 184 | ok |
| Link, fundo e texto (foco) | `--cor-superficie` e `--cor-texto` | igual | l. 184 | ok |
| Título e trilha | `--cor-texto` e `--cor-texto-suave` | não medida nesta tela | `cabecalho-pagina.spec.ts` | coberto no componente de origem |
| Aviso, fundo, texto e ícone | `--cor-info-fundo` e `--cor-info-texto` | não medida nesta tela | `aviso-informativo.spec.ts` | coberto no componente de origem |

## Achados

Nenhum.

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 | sim | Todo teste agora começa com o ponteiro num ponto neutro (l. 44-51), inclusive depois do teste de clique, e o teste de repouso confirma que o link não está em hover (l. 166). Foram 15 execuções completas sem falha, contra 4 falhas em 12 na rodada 1. |

## Observações sobre a spec

- CA-04 lista só as cores do link em repouso. Hover e foco vêm de `specs/decisoes-projeto.md` e estão cobertos pelos testes.
