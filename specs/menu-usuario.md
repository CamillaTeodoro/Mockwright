# Spec: Menu do usuário

**Status:** concluído
**Seletor:** `app-menu-usuario`
**Local:** `projeto/src/app/shared/ui/menu-usuario/`
**Referência no mockup:** `.avatar` + `.usuario` (barra superior: "MR", Marina Rocha, Supervisora de estoque)
**Base:** Angular Material `mat-button` (gatilho) com `mat-menu` e `mat-menu-item`. O círculo de iniciais é marcação própria dentro do botão (composição).

## Propósito

Identifica o usuário logado (iniciais, nome e cargo) e oferece a ação "Sair".

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| nome | `string` | sim | — | Nome completo |
| cargo | `string` | sim | — | Cargo |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| sair | `void` | O usuário escolhe "Sair" no menu |

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Botão com círculo de 34px (fundo `--cor-destaque`, iniciais 13px/700 em `--cor-texto-sobre-destaque`), nome em negrito e cargo em `--cor-texto-suave` (12px) abaixo |
| Menu aberto | após clique, Enter ou Espaço | Menu com um item: ícone `logout` + "Sair" |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

Iniciais: primeira letra da primeira e da última palavra do nome, em maiúsculas ("Marina Rocha" → "MR"; nome de uma palavra → uma letra).

## Interação e acessibilidade

Nome acessível do botão: "Menu do usuário: <nome>". As iniciais têm `aria-hidden`. Menu com teclado e Esc conforme `mat-menu`. Foco visível com `--cor-foco`.

## Responsividade

Até 760px, nome e cargo ficam ocultos visualmente; só o círculo aparece (o nome acessível permanece).

## Dependências

`MatButtonModule`, `MatMenuModule`, `MatIconModule`.

## Critérios de aceite

- **CA-01:** Dado `nome="Marina Rocha"`, então aparecem "MR", "Marina Rocha" e o cargo informado.
- **CA-02:** Dado `nome="Carlos"`, então as iniciais são "C"; dado "ana maria de souza", "AS".
- **CA-03:** Quando o usuário abre o menu e escolhe "Sair", então `sair` é emitido uma vez.
- **CA-04:** O botão é encontrado pelo nome acessível "Menu do usuário: Marina Rocha".
- **CA-05:** Em largura de 760px ou menos, nome e cargo não estão visíveis e o círculo está.
- **CA-06:** `COR:` círculo (fundo `--cor-destaque`, texto `--cor-texto-sobre-destaque`), nome (`--cor-texto`) e cargo (`--cor-texto-suave`), nos dois temas.

## Fora de escopo

Foto do usuário, perfil, outras opções de menu.

## Suposições

- Espaço entre o círculo e o nome/cargo: 12px (`--espaco-12`), o intervalo que o mockup usa em `.topo-acoes`. O recuo horizontal do botão é o padrão global do `mat-button`.
- Nome em 14px (tamanho base) e peso 700 ("em negrito"); cargo em peso 400; entrelinha 1,25, como em `.usuario` no mockup.
- Nome e cargo não quebram linha (o botão tem altura fixa de 36px) e não são truncados.
- Até 760px, nome e cargo usam `display: none`; o nome acessível vem do `aria-label` do botão.
- Posição do menu: a padrão do projeto, sem ajuste próprio (o CDK reposiciona quando falta espaço).
- `nome` vazio ou só com espaços: o círculo aparece sem iniciais, sem texto substituto.
