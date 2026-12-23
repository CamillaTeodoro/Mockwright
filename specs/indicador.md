# Spec: Indicador

**Status:** concluído
**Seletor:** `app-indicador`
**Local:** `projeto/src/app/shared/ui/indicador/`
**Referência no mockup:** `.cartao.indicador` (Painel, 4 indicadores)
**Base:** Angular Material `mat-card` (`appearance="outlined"`) com `mat-icon`

## Propósito

Cartão de indicador: ícone, rótulo, valor em destaque e variação em relação ao período anterior.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| rotulo | `string` | sim | — | "Faturamento do mês" |
| valor | `string` | sim | — | Valor já formatado, "R$ 184.320" |
| icone | `string` | sim | — | Nome do Material Symbol |
| tom | `'padrao' \| 'erro'` | não | `'padrao'` | Cor do ícone |
| variacaoTexto | `string` | sim | — | "12,4%" ou "5 itens" |
| variacaoDirecao | `'sobe' \| 'desce'` | sim | — | Seta ▲ ou ▼ |
| variacaoAvaliacao | `'boa' \| 'ruim'` | sim | — | Cor da variação, independente da direção |
| variacaoComplemento | `string` | sim | — | "em relação a novembro" |

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Cartão do projeto com padding 16px 18px. Linha do rótulo: quadrado de 28px (raio 8px) com ícone de 14px; `tom` padrão: fundo `--cor-primaria-clara`, ícone `--cor-primaria-texto`; `tom` erro: fundo `--cor-erro-fundo`, ícone `--cor-erro-texto`; rótulo 12px `--cor-texto-suave`, a 8px. Valor: 26px/700, `--cor-texto`, margem 10px 0 4px, espaçamento entre letras -0,5px. Variação: 12px/600; seta + `variacaoTexto` em `--cor-sucesso-texto` (boa) ou `--cor-erro-texto` (ruim); `variacaoComplemento` em `--cor-texto-suave`, peso 400 |
| Carregando | não se aplica (controlado pela tela) | — |
| Vazio | não se aplica | — |
| Erro | não se aplica (controlado pela tela) | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Não interativo. Ícone e seta com `aria-hidden`; a variação tem texto para leitor de tela: "aumento de 12,4% em relação a novembro" (sobe) ou "queda de 3,8% em relação a novembro" (desce).

## Responsividade

Ocupa a célula da grade da tela; textos quebram linha.

## Dependências

`MatCardModule`, `MatIconModule`.

## Critérios de aceite

- **CA-01:** Dadas as entradas do indicador de faturamento, então aparecem o rótulo, "R$ 184.320", "▲", "12,4%" e "em relação a novembro".
- **CA-02:** Dada `variacaoDirecao="desce"`, então a seta é "▼".
- **CA-03:** Dadas `variacaoDirecao="sobe"` e `variacaoAvaliacao="ruim"`, então a seta é "▲" e a variação usa a cor de erro.
- **CA-04:** O texto para leitor de tela é "aumento de …" quando sobe e "queda de …" quando desce.
- **CA-05:** `COR:` ícone padrão (fundo `--cor-primaria-clara`, ícone `--cor-primaria-texto`), ícone erro (fundo `--cor-erro-fundo`, ícone `--cor-erro-texto`), rótulo (`--cor-texto-suave`), valor (`--cor-texto`), variação boa (`--cor-sucesso-texto`) e ruim (`--cor-erro-texto`), fundo e borda do cartão, nos dois temas.

## Fora de escopo

Formatação do valor, clique, gráfico em miniatura.

## Suposições

- O espaçamento entre letras do valor (-0,5px) é um valor literal no SCSS: não há token para ele.
- A sombra `--sombra-cartao` é declarada no SCSS do componente: a elevação do cartão `outlined` do Material vence, por especificidade, a regra global `mat-card` (conferido no navegador: sem a declaração, `box-shadow` é `none`).
- Para o leitor de tela, a linha visível da variação inteira fica com `aria-hidden` e é substituída pelo texto "aumento de …" ou "queda de …", evitando leitura duplicada.
- "Ocupa a célula da grade" inclui esticar o cartão na altura da célula, como na grade do mockup; "textos quebram linha" inclui quebrar palavra sem espaços que não caiba na largura.
