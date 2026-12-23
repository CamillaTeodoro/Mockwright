# Auditoria: player-video — rodada 1

**Spec:** `specs/player-video.md`
**Veredito:** aprovado

## Execução

- Testes: 33/33 passaram, ignorados: 0. Três execuções seguidas, todas com o mesmo resultado.
- Cobertura: linhas 100%, ramos 100% (mínimo: 80%). Instruções 95,23%, funções 83,33% (5 de 6), sem mínimo definido.
- Lint e tipos: ok. `npm run lint` passou no projeto inteiro, a checagem de tipos não apontou erro nos arquivos do componente e o Prettier está conforme.
- Build de produção e suíte completa não executados; cabem ao fechamento da onda.

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: antes de tocar mostra a capa com alt, o botão e a duração, sem vídeo" | coberto |
| CA-02 | "CA-02: tocar cria o vídeo com controles e src, chama play e leva o foco a ele"; "CA-02: um vídeo real começa a tocar com som após o clique" | coberto |
| CA-03 | "CA-03: com urlLegenda o vídeo tem a faixa de legendas pt-BR, sem ativá-la"; "CA-03: com urlLegenda %s não há track" (omitida, null, vazia) | coberto |
| CA-04 | "CA-04: sem urlVideo mostra "Vídeo indisponível", capa e duração, sem botão" | coberto |
| CA-05 | "CA-05: erro do vídeo mostra "Vídeo indisponível" com papel alert"; "CA-05: endereço inválido (%s) termina em "Vídeo indisponível"" (erro real do navegador) | coberto |
| CA-06 | Cinco testes `COR: CA-06` por tema (padrão, hover, foco, vazio, erro), em claro e escuro | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Todos os critérios têm teste que os verifica. Uma suposição ficou sem teste (A-01). |
| 2. Estados | atende | Capa, reproduzindo, vazio e erro exercitados. Carregando e desabilitado não se aplicam, segundo a spec. |
| 3. Entradas e saídas | atende | As cinco entradas têm teste de efeito, com `null`, vazio, inválido e troca de valor. O componente não tem saídas. |
| 4. Qualidade das asserções | atende | Verifica atributos, alvo do `play()`, foco, medidas e pixels capturados. Inclui um vídeo WebM real e erros reais de mídia. |
| 5. Comportamento, não implementação | atende | Consultas principais por papel e texto. Uso pontual de classe interna do Material (A-02). |
| 6. Isolamento | atende | `play()` substituído e restaurado; endereços de objeto revogados. Um ouvinte pode sobrar se o teste falhar (A-04). |
| 7. Acessibilidade | atende | Tab, Enter, Espaço, foco levado ao `<video>`, contorno visível no botão e no vídeo, `alt` e nome acessível verificados. |
| 8. Legibilidade | atende | Os nomes descrevem o comportamento e citam o critério ou a seção da spec. |
| 9. Uso da biblioteca de componentes | atende | `mat-fab` com `mat-icon`, ajustado por `mat.fab-overrides`, e `<video>` nativo, como na spec. Sem `::ng-deep` nem classe interna no SCSS. |
| 10. Cores do mockup | atende | Tokens iguais à paleta aprovada nos dois temas, nenhum valor fixo de cor no componente. Ver A-03. |
| 11. Execução | atende | Tudo passa, sem teste ignorado nem instabilidade nas três execuções. |

## Conferência de cores

Os valores são iguais nos temas claro e escuro.

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Fundo da caixa: capa, vazio, erro | #0A4242 | igual | "caixa, botão, ícone e duração"; "faixa e duração no estado %s" | ok |
| Fundo da caixa: reproduzindo | #0A4242 | não medida por teste | nenhum | ok pelo código (A-03) |
| Fundo do botão tocar: padrão, hover, foco | #E8A33D | igual | "caixa, botão, ícone e duração"; "passar o mouse"; "foco por teclado" | ok |
| Ícone do botão: padrão, hover | #1E2A2A | igual | "caixa, botão, ícone e duração"; "passar o mouse" | ok |
| Fundo da duração: capa, vazio, erro | rgba(0,0,0,.6) | igual | "caixa, botão, ícone e duração"; "faixa e duração no estado %s" | ok |
| Texto da duração: capa, vazio, erro | #FFFFFF | igual | os mesmos | ok |
| Fundo e texto da faixa "Vídeo indisponível": vazio, erro | rgba(0,0,0,.6) e #FFFFFF | igual | "faixa e duração no estado %s" | ok |
| Contorno de foco: botão e vídeo | #E8A33D (derivada, registrada nas decisões) | igual | "foco por teclado com --cor-foco-sobre-escuro no botão e no vídeo" | ok |

O botão não tem sombra nem camada de estado visível em hover e foco, também verificado por teste.

## Achados

Nenhum achado crítico, alto ou médio.

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `player-video.spec.ts`, linhas 233 a 243 | A suposição "no estado Erro o foco não é movido" não é verificada por nenhum teste. | Falta verificar onde está o foco depois do erro. |
| A-02 | Baixa | `player-video.spec.ts`, linhas 412 e 430 | Os testes leem a camada de estado por `.mat-mdc-button-persistent-ripple`, classe interna do Material. Se ela mudar de nome, o teste falha de forma visível. Outros testes do projeto fazem o mesmo. | Verificar a ausência de camada de estado sem depender da classe interna, ou concentrar esse seletor num utilitário de teste compartilhado. |
| A-03 | Baixa | `player-video.spec.ts`, linhas 383 a 456 | O fundo da caixa não é conferido no estado reproduzindo. A cor vem de uma regra única e incondicional do `:host`, já conferida nos outros três estados. | Incluir o estado reproduzindo na conferência do fundo da caixa. |
| A-04 | Baixa | `player-video.spec.ts`, linhas 172 a 177 | O ouvinte `playing` no `document` só é removido se as asserções passarem. | Garantir a remoção também em caso de falha. |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- O texto do CA-01 diz "não há `<video>` tocando". A implementação não cria `<video>` antes do clique, o que atende ao critério.
- A spec não prevê nova tentativa depois de um erro: o usuário só sai do estado Erro se `urlVideo` mudar. O componente segue a spec; registro apenas para ciência.
