# Auditoria: area-envio — rodada 2

**Spec:** `specs/area-envio.md`
**Veredito:** aprovado

Nenhum achado crítico, alto ou médio. Os quatro achados da rodada 1 foram resolvidos. Há um achado baixo novo, opcional.

## Execução

- Testes: 51/51, ignorados: 0. Duas execuções seguidas com `npm run teste:componente -- shared/ui/area-envio` (Chromium), com o mesmo resultado.
- Cobertura: linhas 100%, ramos 97,67% (mínimo: 80%). Ramo não coberto: `area-envio.ts:55`, valor alternativo de `tamanho` quando `arquivo` é nulo, que o template nunca usa.
- Lint e tipos: ok (ESLint e Prettier na pasta do componente; `tsc --noEmit` com `tsconfig.app.json` sem erros; specs compiladas pelo `ng test`)
- Build completo e suíte completa não foram rodados; ficam para o fechamento da onda.

## Matriz de critérios de aceite

Todos os testes estão em `projeto/src/app/shared/ui/area-envio/area-envio.spec.ts`.

| Critério | Teste que cobre | Situação |
|----------|-----------------|----------|
| CA-01 | l. 106 (textos padrão e botão) | coberto |
| CA-02 | l. 129 (arquivo, emissão, nome e tamanho) e l. 151 (campo limpo) | coberto |
| CA-03 | l. 172 (PNG solto) e l. 185 (o que não é arquivo é ignorado) | coberto |
| CA-04 | l. 203, 215 e 228 (tipo recusado, `tiposAceitos`, arquivo sem tipo) | coberto |
| CA-05 | l. 243 e 255 (limite exato, limite + 1 byte, valor decimal) | coberto |
| CA-06 | l. 272 e 288 (nulo, textos, foco, erro apagado) | coberto |
| CA-07 | l. 310 e 319 | coberto |
| CA-08 | l. 328 e 345 | coberto |
| CA-09 | l. 601, 612 e 624, nos dois temas | coberto |
| CA-10 | l. 355 (seletor) e l. 370 (soltar) | coberto |
| CA-11 | l. 421, 444 e 455 | coberto |
| CA-12 | l. 481 | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 12 critérios têm teste que verifica o comportamento. As suposições 1 a 7 também são exercitadas. |
| 2. Estados | atende | Padrão, arrastando, com arquivo, erro e desabilitado. |
| 3. Entradas e saídas | atende | As 7 entradas têm teste de efeito; `arquivoChange` é verificado em valor e quantidade, com limites e valores inválidos. |
| 4. Qualidade das asserções | atende | Textos exatos, contagem de emissões, `defaultPrevented` e elemento focado. |
| 5. Comportamento, não implementação | atende | Consultas por papel e nome; classes próprias só para estilo e texto. |
| 6. Isolamento | atende | Cada teste cria seu componente; tema e janela são restaurados no `afterEach`. |
| 7. Acessibilidade | atende | Grupo com nome, `alert`, Tab, Enter e Espaço nos dois botões, foco visível, foco após escolher e após remover. |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério, a seção ou a suposição. |
| 9. Uso da biblioteca de componentes | atende | Base "próprio" aprovada; usa `mat-button`, `mat-icon-button` e `mat-icon`, com overrides oficiais. |
| 10. Cores do mockup | atende | Testes `COR:` passam nos dois temas; o valor esperado vem de `src/testing/paleta.ts`. Lacuna menor em A-05. |
| 11. Execução | atende | Tudo passa, sem teste ignorado, acima do mínimo. |

## Conferência de cores

Mesma tabela da rodada 1 (`auditorias/area-envio-rodada-1.md`), todos os papéis "ok", com duas diferenças:

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Nome e ícone de remover, arrastando | `--cor-texto` #1E2A2A / #E6EFED | não medida; pelo código, igual | nenhum | ver A-05 |
| Desabilitado: borda, fundo, texto, ajuda, link, ícone, tamanho, nome, remover | cores do estado normal, opacidade .45 | igual | desabilitado mantém as cores; Estados (Desabilitado) para a opacidade | ok |

Pelo código: os tokens usados têm os valores da paleta aprovada nos dois temas; não há cor com valor fixo em `area-envio.html`, `.scss` ou `.ts`.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-05 | Baixa | `area-envio.spec.ts:642` | Com arquivo presente e arrastando, o teste mede só o ícone `description` e o tamanho; nome e ícone de remover ficam sem medição. O mockup não define esse estado e nenhuma regra altera os dois papéis ao arrastar. | Incluir nome e ícone de remover na parte "arrastando" desse teste. |

## Situação dos achados da rodada anterior

| ID | Resolvido? | Observação |
|----|------------|------------|
| A-01 | sim | O teste da l. 370 solta, com arquivo presente, um válido (substitui, emite uma vez) e um inválido (mantém o anterior, mostra o erro). |
| A-02 | sim | O teste da l. 527 exercita Enter e Espaço em "Remover arquivo". |
| A-03 | sim | O teste da l. 684 mede também ajuda, ícone `description` e tamanho. |
| A-04 | sim | O auxiliar agora se chama `corDeFundo`. |

## Observações sobre a spec

1. **Substituição pelo seletor.** Continua aberta desde a rodada 1. No estado "Com arquivo" o botão "selecione um arquivo" não existe; a substituição direta só é possível arrastando, e por teclado é preciso remover antes. Confirmar se é o desejado.
2. **Foco após escolher.** Resolvida pela suposição 7, implementada e testada.
3. **Erro repetido.** Continua aberta. Se dois arquivos seguidos são recusados pelo mesmo motivo, a mensagem não muda e o leitor de tela pode não anunciá-la de novo.
4. **Textos fixos.** `textoAjuda` e a mensagem de tipo não acompanham `tiposAceitos` e `tamanhoMaximoMb`. Para a mensagem de tipo, está registrado na suposição 4.
5. **Arredondamento perto de 1 MB.** Pela regra da spec, um arquivo pouco abaixo de 1.048.576 bytes aparece como "1.024 KB", não "1,0 MB" (leitura do código, não testado). Confirmar se é aceitável.
