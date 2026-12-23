# Spec: Mensagem de estado

**Status:** concluído
**Seletor:** `app-mensagem-estado`
**Local:** `projeto/src/app/shared/ui/mensagem-estado/`
**Referência no mockup:** não desenhado; definido na fase 2 (estados vazio e erro)
**Base:** Angular Material `mat-icon` e `mat-stroked-button`, compostos com marcação própria

## Propósito

Ocupa o lugar do conteúdo quando não há dados (vazio) ou quando a carga falhou (erro), com ação opcional.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| tipo | `'vazio' \| 'erro'` | sim | — | Define ícone e papel |
| mensagem | `string` | sim | — | Frase exibida |
| rotuloAcao | `string \| null` | não | `null` | Texto do botão; sem ele, não há botão |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| acao | `void` | Clique no botão |

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão (vazio) | `tipo="vazio"` | Centralizado, padding 32px 18px: ícone `inbox` (32px, `--cor-texto-suave`), mensagem em `--cor-texto-suave` e, se houver, botão secundário |
| Erro | `tipo="erro"` | Igual, com ícone `error` em `--cor-erro-texto` e mensagem em `--cor-texto` |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

`tipo="erro"`: contêiner com `role="alert"`. `tipo="vazio"`: `role="status"`. Ícone com `aria-hidden`. Botão operável por teclado, foco com `--cor-foco`.

## Responsividade

Igual em todos os breakpoints.

## Dependências

`MatIconModule`, `MatButtonModule`.

## Critérios de aceite

- **CA-01:** Dado `tipo="vazio"` e `mensagem`, então a mensagem aparece em um elemento com papel `status` e não há botão.
- **CA-02:** Dado `tipo="erro"`, então a mensagem aparece em um elemento com papel `alert`.
- **CA-03:** Dado `rotuloAcao="Tentar de novo"`, quando o usuário clica no botão, então `acao` é emitido uma vez.
- **CA-04:** `COR:` ícone e mensagem do tipo vazio (`--cor-texto-suave`); ícone do tipo erro (`--cor-erro-texto`) e mensagem (`--cor-texto`), nos dois temas.

## Fora de escopo

Ilustrações, mais de uma ação.

## Suposições

- Espaço entre ícone, mensagem e botão: 8px (`--espaco-8`); a spec não define.
- A mensagem usa o tamanho base (14px), herdado.
- "Centralizado" é o alinhamento horizontal: o bloco tem a altura do conteúdo (com o padding) e não se centraliza na altura de um contêiner maior.
- O botão fica dentro do elemento com `role="alert"` ou `role="status"` (o contêiner do estado).
- `rotuloAcao` vazio (`''`) equivale a `null`: não há botão.
- Mensagem longa, mesmo sem espaços, quebra linha (regra de conteúdo longo do projeto).
