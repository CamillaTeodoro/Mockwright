# Spec: Seletor segmentado

**Status:** concluído
**Seletor:** `app-seletor-segmentado`
**Local:** `projeto/src/app/shared/ui/seletor-segmentado/`
**Referência no mockup:** `.abas` ("6 meses / 12 meses" no Painel; "Cartões / Lista" em Produtos)
**Base:** Angular Material `mat-button-toggle-group` (seleção única)

## Propósito

Alterna entre poucas opções mutuamente exclusivas, com a opção ativa destacada.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| opcoes | `{ valor: string; rotulo: string }[]` | sim | — | Opções, na ordem de exibição (2 ou mais) |
| valor | `model<string>` | sim | — | Valor selecionado (two-way) |
| rotuloAcessivel | `string` | sim | — | Nome do grupo para leitor de tela |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| valorChange | `string` | (do `model`) o usuário escolhe outra opção |

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Grupo com fundo `--cor-fundo`, raio 6px, padding 3px. Opção inativa: texto `--cor-texto-suave`, 12px. Opção ativa: fundo `--cor-superficie`, texto `--cor-texto`, peso 600, `--sombra-segmento`, raio 4px |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Sempre há exatamente uma opção selecionada: clicar na opção já ativa não a desmarca. Teclado e papéis conforme o `mat-button-toggle-group`; o grupo recebe `rotuloAcessivel` como nome acessível. Foco visível com `--cor-foco`.

## Responsividade

Igual em todos os breakpoints.

## Dependências

`MatButtonToggleModule`.

## Critérios de aceite

- **CA-01:** Dadas 2 opções e `valor` igual à segunda, quando renderizado, então a segunda aparece marcada e a primeira não.
- **CA-02:** Dado o seletor, quando o usuário clica em uma opção inativa, então `valor` passa a ser o valor dela.
- **CA-03:** Dado o seletor, quando o usuário clica na opção já ativa, então `valor` não muda e ela continua marcada.
- **CA-04:** Dado `rotuloAcessivel="Período"`, então o grupo é encontrado pelo nome acessível "Período".
- **CA-05:** `COR:` opção ativa (fundo superfície, texto `--cor-texto`), opção inativa (texto `--cor-texto-suave`) e fundo do grupo (`--cor-fundo`), nos dois temas.

## Fora de escopo

Seleção múltipla, ícones, opção desabilitada.

## Suposições

- `valor` sem opção correspondente: nenhuma opção fica marcada; o componente não escolhe outra nem emite evento.
- `valorChange` só é emitido por ação do usuário (clique ou teclado), usando o `change` do grupo do Material; mudança de `valor` vinda de fora não emite.
- Ajustes sobre o estilo global, no SCSS do componente: raio de 6px e sem borda no grupo (a classe do Material sobrepõe o global), `overflow: visible` para o contorno de foco não ser recortado e sem espaço entre os segmentos, como no `.abas` do mockup.
