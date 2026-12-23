# Spec: Modal de confirmação

**Status:** concluído
**Seletor:** `app-modal-confirmacao`
**Local:** `projeto/src/app/shared/ui/modal-confirmacao/`
**Referência no mockup:** `#modal` ("Cancelar 2 pedidos?")
**Base:** Angular Material `MatDialog` (`mat-dialog-content`, `mat-dialog-actions`), com `mat-icon` e botões do Material

## Propósito

Pede confirmação antes de uma ação destrutiva.

## Entradas

O componente não tem entradas: recebe `DadosModalConfirmacao` por `MAT_DIALOG_DATA` (interface exportada na pasta do componente):

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| titulo | `string` | sim | Ex.: "Cancelar 2 pedidos?" |
| mensagem | `string` | sim | Ex.: "Os clientes serão avisados por e-mail. Esta ação não pode ser desfeita." |
| rotuloConfirmar | `string` | sim | Texto do botão de perigo, ex.: "Cancelar pedidos" |
| rotuloVoltar | `string` | não (padrão "Voltar") | Texto do botão secundário |

A pasta exporta também a função `abrirModalConfirmacao(dialog: MatDialog, dados: DadosModalConfirmacao): Promise<boolean>`, que abre o diálogo com a configuração abaixo e resolve `true` se confirmado, `false` em qualquer outro fechamento.

## Saídas (eventos)

Nenhuma. O resultado do diálogo é `true` (confirmar) ou `false`/`undefined` (voltar, Esc, clique fora).

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | diálogo aberto | Largura `min(440px, 92vw)`, fundo `--cor-superficie`, raio 10px, `--sombra-modal`, sobre `--cor-sobreposicao`. Corpo (padding 22px, 14px entre colunas): círculo de 40px `--cor-erro-fundo` com ícone `warning` em `--cor-erro-texto`; título 16px/700 `--cor-texto` e mensagem `--cor-texto-suave`. Rodapé (padding 14px 22px, borda superior `--cor-borda`): botões à direita, secundário `rotuloVoltar` e perigo `rotuloConfirmar` |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

- `role="alertdialog"`, `aria-modal`, rotulado pelo título e descrito pela mensagem.
- Fecha com Esc e com clique fora (equivalem a "Voltar").
- Foco preso no diálogo; foco inicial no botão "Voltar"; ao fechar, o foco volta ao elemento que abriu (`restoreFocus`).
- Ícone com `aria-hidden`.

## Responsividade

Largura de 92% da tela abaixo de 478px.

## Dependências

`MatDialogModule`, `MatButtonModule`, `MatIconModule`.

## Critérios de aceite

- **CA-01:** Dados título, mensagem e rótulos, quando aberto, então o diálogo tem papel `alertdialog`, nome = título, e mostra a mensagem e os dois botões.
- **CA-02:** Quando o usuário clica no botão de confirmar, então `abrirModalConfirmacao` resolve `true` e o diálogo fecha.
- **CA-03:** Quando o usuário clica em "Voltar", então resolve `false`.
- **CA-04:** Quando o usuário pressiona Esc ou clica fora, então resolve `false`.
- **CA-05:** Ao abrir, o foco está no botão "Voltar".
- **CA-06:** Sem `rotuloVoltar`, então o botão secundário mostra "Voltar".
- **CA-07:** `COR:` superfície do diálogo, círculo do ícone (`--cor-erro-fundo`), ícone (`--cor-erro-texto`), título (`--cor-texto`), mensagem (`--cor-texto-suave`), botão de perigo (fundo `--cor-erro`, texto branco) e botão secundário (borda `--cor-borda`), nos dois temas.

## Fora de escopo

Outros tons (informativo, sucesso), campos dentro do modal, carregamento no botão.

## Suposições

- `rotuloVoltar` vazio (`''`) é tratado como ausente: o botão secundário mostra "Voltar", para não existir botão sem nome.
- Medidas que a spec não cita, copiadas do mockup: ícone de 20px, 6px entre título e mensagem e 8px entre os botões.
- Título e mensagem longos quebram linha, inclusive palavras sem espaço (padrão global "Conteúdo longo"), sem rolagem horizontal.
- `role="alertdialog"`, o rótulo, a descrição, a largura e o foco são configurados por `abrirModalConfirmacao`, a única forma prevista de abrir o diálogo.
