# Spec: Área de envio de arquivo

**Status:** concluído
**Seletor:** `app-area-envio`
**Local:** `projeto/src/app/shared/ui/area-envio/`
**Referência no mockup:** `.area-envio` (Novo pedido, "Anexos")
**Base:** próprio (aprovado pelo usuário na fase 2: o Angular Material não tem envio de arquivo). Usa `<input type="file">` nativo, `mat-icon-button` e `mat-icon`.

## Propósito

Recebe um único arquivo, por arrastar e soltar ou pelo seletor de arquivos, validando tipo e tamanho.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| arquivo | `model<File \| null>` | não | `null` | Arquivo escolhido (two-way) |
| tiposAceitos | `string[]` | não | `['application/pdf','image/png','image/jpeg']` | Tipos MIME aceitos |
| tamanhoMaximoMb | `number` | não | `10` | Tamanho máximo em MB (1 MB = 1.048.576 bytes) |
| textoArrastar | `string` | não | `'Arraste a ordem de compra aqui ou'` | Texto antes do link |
| textoAjuda | `string` | não | `'PDF ou imagem, até 10 MB'` | Linha de ajuda |
| rotuloAcessivel | `string` | sim | — | Nome do campo para leitor de tela, ex.: "Anexos" |
| desabilitado | `boolean` | não | `false` | Bloqueia a escolha, o soltar e a remoção |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| arquivoChange | `File \| null` | (do `model`) arquivo aceito ou removido |

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão (sem arquivo) | `arquivo` é `null` | Área com borda tracejada de 2px `--cor-borda`, raio 10px, padding 22px, fundo `--cor-superficie-suave`, centralizada: `textoArrastar` + botão com aparência de link "selecione um arquivo" (`--cor-primaria-texto`, sublinhado) e, abaixo, `textoAjuda` (12px); textos em `--cor-texto-suave` |
| Arrastando | arquivo arrastado sobre a área | Borda `--cor-primaria-texto`, fundo `--cor-primaria-clara` e textos em `--cor-texto` |
| Com arquivo | `arquivo` definido | No lugar dos textos: ícone `description`, nome do arquivo (`--cor-texto`), tamanho (`--cor-texto-suave`; abaixo de 1 MB, em KB inteiro arredondado, "340 KB"; a partir de 1 MB, em MB com uma casa, "1,0 MB", "1,2 MB") e botão de ícone `close` com nome acessível "Remover arquivo" |
| Erro | arquivo recusado | O arquivo recusado é descartado; `arquivo` não muda (se já havia um arquivo aceito, ele permanece e continua exibido; se não havia, a área fica no estado padrão). Abaixo da área, mensagem em `--cor-erro-texto` (12px, `role="alert"`): tipo inválido → "Tipo de arquivo não aceito. Envie PDF, PNG ou JPG."; tamanho → "O arquivo excede 10 MB." (com o valor de `tamanhoMaximoMb`). A mensagem some ao aceitar um arquivo ou ao remover |
| Carregando | não se aplica (arquivo fica em memória) | — |
| Vazio | igual ao padrão | — |
| Desabilitado | `desabilitado=true` | Área com opacidade .45; botão "selecione um arquivo" e botão "Remover arquivo" desabilitados; soltar arquivos não tem efeito e não mostra o estado "Arrastando" |

## Interação e acessibilidade

- O `<input type="file">` (atributo `accept` = tipos aceitos) fica visualmente oculto e é acionado pelo botão "selecione um arquivo", alcançável por Tab e ativado com Enter ou Espaço.
- Soltar mais de um arquivo: só o primeiro é considerado.
- Escolher novo arquivo com um já presente: substitui.
- Região com `role="group"` e nome = `rotuloAcessivel`. Foco visível com `--cor-foco`.
- Após remover, o foco vai para o botão "selecione um arquivo".

## Responsividade

Ocupa a largura disponível; textos quebram linha; o nome do arquivo trunca com reticências.

## Dependências

`MatButtonModule`, `MatIconModule`.

## Critérios de aceite

- **CA-01:** Sem arquivo, então aparecem os textos padrão e o botão "selecione um arquivo".
- **CA-02:** Quando o usuário escolhe um PDF de 1 MB pelo seletor, então `arquivo` recebe o arquivo e aparecem nome e tamanho.
- **CA-03:** Quando o usuário solta um PNG válido sobre a área, então `arquivo` recebe o arquivo.
- **CA-04:** Quando o arquivo tem tipo fora de `tiposAceitos`, então `arquivo` continua `null` e aparece "Tipo de arquivo não aceito. Envie PDF, PNG ou JPG." com papel `alert`.
- **CA-05:** Quando o arquivo excede `tamanhoMaximoMb`, então `arquivo` continua `null` e aparece "O arquivo excede 10 MB.".
- **CA-06:** Com arquivo presente, quando o usuário clica em "Remover arquivo", então `arquivo` volta a `null` e os textos padrão reaparecem.
- **CA-07:** Quando dois arquivos são soltos, então só o primeiro é usado.
- **CA-08:** Durante o arrastar sobre a área, então ela mostra o estado "Arrastando"; ao sair, volta ao padrão.
- **CA-10:** Com um arquivo aceito presente, quando um arquivo inválido é escolhido, então o arquivo anterior permanece em `arquivo` e a mensagem de erro aparece.
- **CA-11:** Dado `desabilitado=true`, então os botões estão desabilitados e soltar um arquivo válido não altera `arquivo`.
- **CA-12:** Um arquivo de 348.160 bytes aparece como "340 KB" e um de 1.048.576 bytes como "1,0 MB".
- **CA-09:** `COR:` padrão (borda `--cor-borda`, fundo `--cor-superficie-suave`, texto `--cor-texto-suave`, link `--cor-primaria-texto`), arrastando (borda `--cor-primaria-texto`, fundo `--cor-primaria-clara`, texto `--cor-texto`) e mensagem de erro (`--cor-erro-texto`), nos dois temas.

## Fora de escopo

Vários arquivos, envio para servidor, barra de progresso, pré-visualização.

## Suposições

1. O link "selecione um arquivo" é um `mat-button` com aparência de link (14px, peso 400, sublinhado, sem padding). No estado "Arrastando" ele também usa `--cor-texto`, como os demais textos.
2. No estado "Com arquivo", o ícone `description` usa a cor do texto da área (`--cor-texto-suave`; `--cor-texto` ao arrastar).
3. Desabilitado: a opacidade .45 é aplicada uma única vez, na área; os botões dentro dela não recebem a opacidade de novo.
4. O tipo é validado antes do tamanho, e a mensagem de tipo é sempre o texto fixo desta spec, mesmo com outro `tiposAceitos`. A mensagem de tamanho usa vírgula decimal ("1,5 MB").
5. A mensagem de erro só some ao aceitar um arquivo ou ao remover; trocar `arquivo` por fora não a apaga.
6. Arrastar algo que não é arquivo (texto, link) é ignorado: não muda o visual nem o comportamento do navegador.
7. Quando um arquivo escolhido pelo seletor é aceito e o foco estava em "selecione um arquivo" (que deixa de existir), o foco vai para "Remover arquivo" (WCAG 2.2 AA). Arquivo que chega por soltar, ou recusado, não move o foco.
