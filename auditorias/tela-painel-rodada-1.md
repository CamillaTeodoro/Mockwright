# Auditoria: tela-painel — rodada 1

**Spec:** `specs/tela-painel.md`
**Veredito:** aprovado

Não há achados críticos, altos ou médios. Os três achados são de severidade baixa e opcionais.

## Execução

- Testes: 35/35 em 10 de 10 execuções completas; ignorados: 0
- Só os testes de cor (`--filter="COR:"`): 12/12 em 3 de 3 execuções
- Cobertura: linhas 100%, ramos 88,88% (mínimo: 80%)
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc` e `ngc` da aplicação sem erros; `tsc` de testes sem erros nos arquivos do componente)
- Build e suíte completa não foram rodados nesta auditoria; ficam para o fechamento da onda.

## Matriz de critérios de aceite

As linhas citadas são de `tela-painel.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 173 (título, subtítulo, 4 indicadores, 4 cartões), l. 191 (subtítulo com outra data), l. 199 (dados repassados) | coberto |
| CA-02 | l. 213 (skeletons, `aria-busy`, nenhum indicador), l. 226 (formato e medidas) | coberto |
| CA-03 | l. 244 (falha, nova chamada e conteúdo), l. 266 (volta ao carregamento) | coberto |
| CA-04 | l. 278 (12 e 6 meses, as duas séries), l. 307 (nome acessível), l. 390 (teclado) | coberto |
| CA-05 | l. 315 (4 fatias, rótulos, cores, "1.248") | coberto |
| CA-06 | l. 330 (`href` e aparência), l. 341 (o clique navega) | coberto |
| CA-07 | l. 352 (uma chamada, texto exato) | coberto |
| CA-08 | l. 424 (1101, 1100, 760 e 375px) | coberto |
| CA-09 | l. 479 (padrão), l. 491 (carregando), l. 502 (erro), nos dois temas | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todo critério tem teste com asserção relevante. |
| 2. Estados | atende | Padrão, carregando, erro, nova tentativa e vazio exercitados. |
| 3. Entradas e saídas | atende | A spec não tem entradas nem saídas. O repasse aos filhos e as chamadas aos serviços são verificados. |
| 4. Qualidade das asserções | atende | Compara valores exatos de textos, séries, fatias, medidas e cores. Ressalvas em A-01 e A-02. |
| 5. Comportamento, não implementação | atende | Usa papéis, nomes acessíveis, harnesses e as entradas públicas dos filhos. |
| 6. Isolamento | atende | `PainelService` e `AvisoService` são dublês. Tema, `localStorage`, ponteiro e janela são restaurados. |
| 7. Acessibilidade | atende | Ordem de foco completa, troca de período por teclado, `h1`, `h2` por cartão e nome do seletor. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-card`, `mat-card-header` e botões do Material. |
| 10. Cores do mockup | atende | Os testes de cor passam nos dois temas. Nenhuma cor fixa nem `::ng-deep` no componente. |
| 11. Execução | atende | 10 execuções completas sem falha; cobertura acima do mínimo. |

## Conferência de cores

| Papel e estado | Cor esperada (claro / escuro) | Cor exibida | Teste (linha) | Situação |
|----------------|-------------------------------|-------------|---------------|----------|
| Título de cartão (padrão e carregando) | `--cor-texto` #1E2A2A / #E6EFED | igual | 479, 491 | ok |
| Cartão, fundo (padrão, carregando, erro) | `--cor-superficie` #FFFFFF / #0E2828 | igual | 479, 491, 502 | ok |
| Cartão, borda (padrão, carregando, erro) | `--cor-borda` #E2DED5 / #274746 | igual | 479, 491, 502 | ok |
| Topo do cartão, borda inferior | `--cor-borda` | igual | 479, 491 | ok |
| Skeleton, fundo | `--cor-borda` | igual | 491 | ok |
| Mensagem de erro, texto | `--cor-texto` | igual | 502 | ok |
| "Exportar relatório", repouso | `--cor-superficie`, `--cor-borda`, `--cor-texto` | igual | 512 | ok |
| "Exportar relatório", hover (borda e texto) | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual | 524 | ok |
| "+ Novo pedido", fundo (repouso / hover) | #0F5C5C / #0A4242 | igual | 512, 524 | ok |
| "+ Novo pedido", texto | #FFFFFF | igual | 512, 524 | ok |
| "Ver todos", texto e fundo (repouso e hover) | `--cor-primaria-texto`; transparente | igual | 512, 524 | ok |
| Ações e "Ver todos", contorno (foco) | `--cor-foco` #0F5C5C / #7CC9C0 | igual | 544 | ok |
| Sombra do cartão | `--sombra-cartao` | não medida nesta tela | `tema-global.spec.ts` | coberto no tema |
| Cabeçalho da página, indicador, segmentado, gráficos, tabela e mensagem de estado | conforme a spec de cada um | não medida nesta tela | testes `COR:` de cada componente | coberto no componente de origem |

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `tela-painel.spec.ts` l. 415 | O teste da tabela só mede os lados esquerdo e direito. A suposição registrada na spec diz que o corpo também não tem padding vertical, e isso não é verificado. | Conferir também que a tabela encosta no topo do corpo e na base do cartão. |
| A-02 | Baixa | `tela-painel.spec.ts` l. 491 | As cores dos cartões de indicador e dos blocos de skeleton são conferidas em laços sem verificar a quantidade. O risco é pequeno, porque l. 226 confere as quantidades em outro teste. | Garantir a quantidade esperada antes de percorrer os elementos. |
| A-03 | Baixa | `tela-painel.spec.ts` l. 401 | O espaço de 16px só é medido na horizontal. A distância vertical entre a grade de indicadores e as linhas de cartões não é verificada. | Medir também a distância vertical entre as grades. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- A spec não diz para onde vai o foco depois de "Tentar de novo". O botão focado sai da tela quando o carregamento recomeça, e quem usa teclado perde a posição. Vale decidir se isso é aceitável para todas as telas com esse padrão.
- `projeto/src/app/app.routes.ts` ainda está vazio, então a tela não é acessível em `/painel`. Cabe ao orquestrador registrar a rota (onda 5).
