# Spec: Aviso flutuante e AvisoService

**Status:** concluído
**Seletor:** `app-aviso-flutuante` (conteúdo do snackbar) + serviço `AvisoService`
**Local:** `projeto/src/app/core/aviso/` (`aviso.service.ts`, `aviso-flutuante/`)
**Referência no mockup:** `.aviso-flutuante` ("Pedido #10483 confirmado." + "Desfazer")
**Base:** Angular Material `MatSnackBar` (`openFromComponent`), com `mat-icon` e `mat-button` no conteúdo

## Propósito

Mostra uma mensagem curta e temporária no canto inferior direito, com ação opcional.

## API do serviço

`AvisoService` (`providedIn: 'root'`):

| Método | Descrição |
|--------|-----------|
| `mostrar(mensagem: string, opcoes?: { tipo?: 'sucesso' \| 'erro' \| 'neutro'; rotuloAcao?: string; aoAcionar?: () => void }): void` | Abre o aviso. `tipo` padrão: `'neutro'`. Um aviso por vez: um novo fecha o anterior |

## Entradas

O componente `app-aviso-flutuante` não tem entradas: recebe os dados por `MAT_SNACK_BAR_DATA` (`{ mensagem, tipo, rotuloAcao }`).

## Saídas (eventos)

Nenhuma no componente. O clique na ação fecha o aviso com ação (`dismissWithAction`), e o serviço chama `aoAcionar`.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | `mostrar` chamado | Canto inferior direito, a 24px das bordas; fundo `--cor-inversa-fundo`, texto `--cor-texto-sobre-primaria`, padding 12px 16px, raio 6px, 10px entre os elementos. Ícone conforme `tipo`: sucesso `check` em `--cor-sucesso-clara`; erro `error` em `--cor-destaque`; neutro sem ícone. Some sozinho após 4 s |
| Com ação | `rotuloAcao` informado | Botão de texto à direita em `--cor-destaque` (ex.: "Desfazer") |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | `tipo: 'erro'` | Como descrito acima |
| Desabilitado | não se aplica | — |

## Interação e acessibilidade

Anunciado por leitor de tela pelo `MatSnackBar` (`politeness: 'polite'`; `'assertive'` quando `tipo` é `erro`). Ícone com `aria-hidden`. A ação é alcançável por teclado, foco visível com `--cor-foco-sobre-escuro`. Não rouba o foco ao abrir.

## Responsividade

Até 760px: ocupa a largura da tela com 16px de margem, na parte inferior.

## Dependências

`MatSnackBarModule`, `MatIconModule`, `MatButtonModule`.

## Critérios de aceite

- **CA-01:** Quando `mostrar('Pedido #10483 confirmado.', { tipo: 'sucesso' })` é chamado, então a mensagem aparece na tela com o ícone de sucesso.
- **CA-02:** Passados 4 s (temporizadores falsos), então o aviso não está mais na tela.
- **CA-03:** Dado `rotuloAcao: 'Desfazer'` e `aoAcionar`, quando o usuário clica em "Desfazer", então `aoAcionar` é chamado uma vez e o aviso fecha.
- **CA-04:** Sem `rotuloAcao`, então não há botão no aviso.
- **CA-05:** Quando `mostrar` é chamado duas vezes seguidas, então só a segunda mensagem permanece visível.
- **CA-06:** Dado `tipo: 'neutro'`, então não há ícone.
- **CA-07:** `COR:` fundo (`--cor-inversa-fundo`), texto (branco), ícone de sucesso (`--cor-sucesso-clara`), ação (`--cor-destaque`), nos dois temas.

## Fora de escopo

Fila de avisos, avisos persistentes, posições diferentes.

## Suposições

- Sombra, largura mínima (344px) e recuo lateral padrão do `MatSnackBar` foram removidos (o mockup não os tem e a sombra usa cor da biblioteca): o aviso tem a largura do conteúdo, mantendo a largura máxima de 672px do Material no desktop. Como `mat.snack-bar-overrides` não cobre essas propriedades, o ajuste usa o seletor `mat-snack-bar-container` com a classe própria `aviso-flutuante-painel` e o filho direto dele (a superfície), sem `::ng-deep` nem classes internas; por isso o componente usa `ViewEncapsulation.None`, com todos os seletores presos a essa classe.
- `MatSnackBarLabel` é aplicado ao próprio componente (`hostDirectives`), o caminho oficial para o conteúdo personalizado receber o rótulo e a tipografia do snackbar.
- Tamanho do ícone: 16px, como o desenho do mockup.
- `rotuloAcao` vazio equivale a não informado (sem botão). Com `rotuloAcao` e sem `aoAcionar`, o clique apenas fecha o aviso. `aoAcionar` sem `rotuloAcao` é ignorado.
- Os 4 s contam a partir do fim da abertura (comportamento do `duration` do `MatSnackBar`).
- Mensagem longa quebra linha, sem truncar.
