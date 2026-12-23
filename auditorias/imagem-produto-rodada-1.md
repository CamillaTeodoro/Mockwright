# Auditoria: imagem-produto — rodada 1

**Spec:** `specs/imagem-produto.md`
**Veredito:** aprovado

Nenhum achado crítico, alto ou médio. Há um achado de severidade baixa, opcional.

## Execução

- Testes: 25/25 passaram, ignorados: 0 (`npm run teste:componente -- shared/ui/imagem-produto --coverage`, duas execuções com o mesmo resultado)
- Cobertura do componente: linhas 100%, ramos 100% (mínimo: 80%)
- Lint e tipos: ok (`npm run lint`; `tsc` com `tsconfig.spec.json` e `ngc` com `tsconfig.app.json`, sem mensagens); Prettier ok na pasta
- Suíte completa e build de produção: não executados. Ficam para o fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: mostra a imagem com nome igual à descrição e carregamento adiado" (consulta por papel e nome, com a imagem carregada de fato) | coberto |
| CA-02 | "CA-02: sem url não há img e o espaço reservado tem papel img com a descrição" | coberto |
| CA-03 | "CA-03: o evento error troca a imagem pelo espaço reservado"; "CA-03: um endereço que não é imagem cai no espaço reservado" (falha real do navegador); "CA-03: depois de uma falha, uma nova url é carregada" | coberto |
| CA-04 | "CA-04: o formato miniatura mede 36px por 36px, raio 8px"; "CA-04: a miniatura sem imagem também mede 36px, sem encolher em linha flexível" | coberto |
| CA-05 | "COR: CA-05 espaço reservado sem url, formato cartao / miniatura"; "COR: CA-05 espaço reservado após falha da imagem", nos temas claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 5 critérios têm teste que os verifica de fato. As três suposições também são testadas |
| 2. Estados | atende | Padrão, carregando (imagem pendente, sem ícone), vazio e erro são exercitados. Desabilitado não se aplica |
| 3. Entradas e saídas | atende | `url` válida, nula, vazia, quebrada e trocada; `descricao` na imagem e no espaço reservado; `formato` nos dois valores e no padrão. Não há saídas |
| 4. Qualidade das asserções | atende | Medidas reais do elemento e do ícone, carregamento real da imagem e pixels de uma captura para o recorte dos cantos |
| 5. Comportamento, não implementação | atende | Nenhum acesso a membro protegido nem ao atributo `data-formato` |
| 6. Isolamento | atende | Imagens em data URL; tema restaurado após cada teste. Ver A-01 |
| 7. Acessibilidade | atende | Papel, nome acessível, ícone com `aria-hidden` e ausência de elemento focável são verificados |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério ou a seção da spec |
| 9. Uso da biblioteca de componentes | atende | `<img>` nativo e `mat-icon`, como na "Base". O teste do CA-02 usa `MatIconHarness` |
| 10. Cores do mockup | atende | Ver a conferência abaixo |
| 11. Execução | atende | Sem falha, teste ignorado ou instabilidade nas duas execuções |

## Conferência de cores

"Igual à paleta" significa que o teste de cor, que compara a cor computada no navegador com a paleta, passou.

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Fundo, vazio (2 formatos), claro / escuro | `--cor-primaria-clara` #DCEDEA / #164A48 | igual à paleta | "COR: CA-05 espaço reservado sem url, formato ..." | ok |
| Ícone, vazio (2 formatos), claro / escuro | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual à paleta | "COR: CA-05 espaço reservado sem url, formato ..." | ok |
| Fundo, erro, claro / escuro | `--cor-primaria-clara` #DCEDEA / #164A48 | igual à paleta | "COR: CA-05 espaço reservado após falha da imagem" | ok |
| Ícone, erro, claro / escuro | `--cor-primaria-texto` #0F5C5C / #7CC9C0 | igual à paleta | "COR: CA-05 espaço reservado após falha da imagem" | ok |
| Fundo, carregando, claro / escuro | `--cor-primaria-clara` #DCEDEA / #164A48 | igual à paleta | "COR: Estados (Carregando): só o fundo, sem ícone" | ok |
| Fundo atrás da imagem carregada, claro / escuro | `--cor-primaria-clara` #DCEDEA / #164A48 | igual à paleta | "COR: Suposições: o fundo permanece atrás da imagem carregada" | ok |

- O mockup não desenha o espaço reservado. Os papéis vêm da spec e de `specs/decisoes-projeto.md`.
- Os dois tokens têm, em `tokens.scss` e em `paleta.ts`, os valores da paleta aprovada nos dois temas. O valor esperado dos testes vem de `paleta.ts`, não dos tokens.
- Não há cor fixa nos arquivos do componente. A cor do `mat-icon` é herdada do espaço reservado; nenhuma cor padrão da biblioteca aparece.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `projeto/src/app/shared/ui/imagem-produto/imagem-produto.spec.ts:144` e `:193` | O estilo do elemento pai, que não pertence ao componente, só é restaurado na última linha do teste. Se uma asserção falhar antes, o estilo alterado pode vazar para os testes seguintes e gerar falhas em cascata | Garantir a restauração do estilo também quando o teste falha |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- A spec não diz o que ocorre com `descricao` vazia, caso em que o espaço reservado ficaria com papel `img` sem nome. Os usos previstos em `cartao-produto` e `celula-produto` sempre informam "Foto do produto: <nome>", por isso não é achado.
- As três suposições registradas são compatíveis com as tabelas de entradas e estados.
