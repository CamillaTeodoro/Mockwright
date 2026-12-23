# Auditoria: skeleton — rodada 1

**Spec:** `specs/skeleton.md`
**Veredito:** aprovado

Nenhum achado crítico, alto ou médio. Há dois achados de severidade baixa, opcionais.

## Execução

- Testes: 23/23 passaram, ignorados: 0 (`npm run teste:componente -- shared/ui/skeleton --coverage`, duas execuções com o mesmo resultado)
- Cobertura do componente: linhas 100%, ramos 100% (mínimo: 80%)
- Lint e tipos: ok (`npm run lint`; `tsc` com `tsconfig.spec.json`; `ngc` com `tsconfig.app.json`); Prettier ok na pasta
- Suíte completa: 220/220 testes passaram (17 arquivos). O comando acusa cobertura de 0% em `menu-lateral.ts`, componente em desenvolvimento no momento; sem relação com o skeleton.
- Build de produção: não executado, porque gravaria em `dist/`

## Matriz de critérios de aceite

| Critério | Teste que cobre | Situação (coberto, parcial, sem teste) |
|----------|-----------------|----------------------------------------|
| CA-01 | "CA-01: quantidade=3 renderiza 3 blocos"; "CA-01: a quantidade padrão é 1 e acompanha a troca da entrada" | coberto |
| CA-02 | "CA-02: largura 120px e altura 20px medem 120px por 20px em cada bloco" (medida real, 2 blocos) | coberto |
| CA-03 | "CA-03: círculo com largura 34px mede 34px por 34px com raio de 50%" | coberto |
| CA-04 | "CA-04: tem aria-hidden="true"" | coberto |
| CA-05 | "COR: CA-05 fundo do bloco na forma linha / bloco / circulo", nos temas claro e escuro (6 testes) | coberto |

## Rubrica

| Item | Avaliação | Observação |
|------|-----------|------------|
| 1. Cobertura da spec | atende | Os 5 critérios têm teste que os verifica de fato |
| 2. Estados | atende | O único estado aplicável é o padrão. O pulso é verificado (1, .5, 1; 1200 ms; infinito), assim como a ausência de animação com `prefers-reduced-motion`, emulado no navegador |
| 3. Entradas e saídas | atende | As 4 entradas têm teste de efeito e de padrão. `quantidade` 0, negativa, `NaN` e fracionária são testadas. Não há saídas. Ver A-01 |
| 4. Qualidade das asserções | atende | Medidas por `getBoundingClientRect`, estilos computados e animação real |
| 5. Comportamento, não implementação | atende | Os blocos são lidos como filhos do elemento, sem classe interna nem membro protegido |
| 6. Isolamento | atende | Sem dependências externas. Tema, largura do `body` e emulação de mídia são restaurados |
| 7. Acessibilidade | atende | `aria-hidden="true"` verificado. Não há elemento interativo; `aria-busy` é de quem usa |
| 8. Legibilidade | atende | Nomes descrevem o comportamento e citam o critério, ou a seção da spec |
| 9. Uso da biblioteca de componentes | atende | "Base: próprio", exceção aprovada na spec e nas decisões |
| 10. Cores do mockup | atende | Ver a conferência abaixo |
| 11. Execução | atende | Sem falha, teste ignorado ou instabilidade nas execuções feitas |

## Conferência de cores

| Papel e estado | Cor esperada (mockup) | Cor exibida | Teste de cor que cobre | Situação |
|----------------|-----------------------|-------------|------------------------|----------|
| Fundo do bloco, tema claro (3 formas) | `--cor-borda` #E2DED5 | igual à paleta (teste passou) | "no tema claro > COR: CA-05 fundo do bloco na forma ..." | ok |
| Fundo do bloco, tema escuro (3 formas) | `--cor-borda` #274746 | igual à paleta (teste passou) | "no tema escuro > COR: CA-05 fundo do bloco na forma ..." | ok |
| Fundo do elemento do componente | nenhum (transparente) | `rgba(0, 0, 0, 0)` | os mesmos testes | ok |

- O mockup não desenha o skeleton. O papel vem de `specs/decisoes-projeto.md`, que lista "skeleton" no uso de `--cor-borda`.
- Os valores de `--cor-borda` em `tokens.scss` e em `paleta.ts` são iguais aos da paleta aprovada. O valor esperado dos testes vem de `paleta.ts`, não dos tokens.
- Não há cor fixa nos arquivos do componente. Ele não usa peça do Material.
- Raio e espaçamento usam tokens. O raio de 50% do círculo e as alturas de 14px e 120px são literais permitidos.

## Achados

| ID | Severidade | Arquivo e linha | Problema | Direção de correção |
|----|------------|-----------------|----------|---------------------|
| A-01 | Baixa | `projeto/src/app/shared/ui/skeleton/skeleton.spec.ts:124` | A suposição "altura informada vale em qualquer forma" é testada em linha (CA-02) e em círculo, mas não em `bloco`, que tem altura própria de 120px. `tela-painel` depende dessa combinação (bloco de 32px) | Falta exercitar altura informada na forma `bloco` |
| A-02 | Baixa | `projeto/src/app/shared/ui/skeleton/skeleton.spec.ts:153` | A aceleração `ease-in-out`, registrada em "Suposições", não é verificada | Falta conferir a aceleração, se ela for considerada parte do contrato |

## Situação dos achados da rodada anterior

Não se aplica (rodada 1).

## Observações sobre a spec

- As suposições de `quantidade` tratam zero, negativa, `NaN` e fracionária, mas não `Infinity`, que faria `Array.from` lançar `RangeError`. Nenhum uso previsto nas specs passa esse valor, por isso não é achado.
- As cinco suposições registradas são compatíveis com as tabelas de entradas e estados.
