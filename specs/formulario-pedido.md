# Spec: Formulário de novo pedido

**Status:** concluído
**Seletor:** `app-formulario-pedido`
**Local:** `projeto/src/app/features/novo-pedido/formulario-pedido/`
**Referência no mockup:** `.formulario` (Novo pedido, cartão "Dados do pedido")
**Base:** Angular Material `mat-form-field` com `mat-select`, `matInput`, `mat-datepicker` (adaptador date-fns, locale `ptBR`), `mat-radio-group`, `mat-checkbox`, `mat-slide-toggle`; anexo com `app-area-envio`

## Propósito

Campos do pedido (cliente, e-mail, entrega, desconto, pagamento, opções, urgência, observações e anexo), com validação e mensagens de erro. Não envia nada: edita o `FormGroup` recebido.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| formulario | `FormGroupPedido` | sim | — | `FormGroup` tipado criado por `criarFormularioPedido(dataMinima)` |
| clientes | `Cliente[]` | sim | — | Opções do campo Cliente |
| dataMinima | `Date` | sim | — | Menor data de entrega aceita (hoje) |

A pasta exporta:

- `criarFormularioPedido(dataMinima: Date): FormGroupPedido`, com `nonNullable` e os controles, valores iniciais e validadores abaixo.
- o tipo `FormGroupPedido` e a função `lerDadosPedido(formulario: FormGroupPedido): DadosPedido`.
- o método público do componente `focarPrimeiroInvalido(): void`, que leva o foco ao primeiro campo inválido na ordem visual.

| Controle | Tipo | Inicial | Validação e mensagem |
|----------|------|---------|----------------------|
| clienteId | `string` | `''` | obrigatório: "Selecione um cliente." |
| email | `string` | `''` | obrigatório: "Informe o e-mail."; formato `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`: "Informe um e-mail válido." |
| dataEntrega | `Date \| null` | `null` | opcional; texto que não é data: "Informe uma data válida."; anterior a `dataMinima` (comparando só o dia): "A data de entrega não pode ser anterior a hoje." |
| desconto | `number \| null` | `0` | vazio, não inteiro ou negativo: "Informe um número inteiro de 0 a 30."; maior que 30: "Máximo de 30% sem aprovação da gerência." |
| pagamento | `FormaPagamento` | `'pix'` | — |
| enviarConfirmacao | `boolean` | `true` | — |
| entregaAgendada | `boolean` | `false` | — |
| urgente | `boolean` | `false` | — |
| observacoes | `string` | `''` | — |
| anexo | `File \| null` | `null` | — (tipo e tamanho são validados por `app-area-envio`) |

## Saídas (eventos)

Nenhuma (as mudanças ficam no `FormGroup`).

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Grade de 2 colunas (16px entre linhas, 20px entre colunas), na ordem: Cliente * (seleção, placeholder "Selecione um cliente") · E-mail para nota fiscal * · Data de entrega (campo com botão de calendário, formato `dd/MM/yyyy`) · Desconto (%) (numérico, `min=0`, `max=30`, `step=1`, ajuda "Máximo de 30% sem aprovação da gerência.") · Forma de pagamento (rádios Pix, Boleto, Cartão de crédito, em linha com 18px) · Opções (caixas "Enviar confirmação por e-mail" e "Entrega agendada") · linha inteira: interruptor "Pedido urgente" em negrito com ajuda "Passa à frente na fila de separação." · linha inteira: Observações (área de texto de 3 linhas, placeholder "Instruções para a entrega") · linha inteira: Anexos (`app-area-envio`, `rotuloAcessivel="Anexos"`, `arquivo` ligado ao controle `anexo`, `desabilitado` = `formulario.disabled`). Rótulos acima dos campos (13px/600); asterisco em `--cor-erro-texto` nos obrigatórios |
| Erro | controle inválido e tocado (perdeu o foco ou `markAllAsTouched`) | Borda do campo em `--cor-erro` e mensagem em `--cor-erro-texto` (12px) abaixo, em `mat-error`. Só uma mensagem por campo, na ordem da tabela. No desconto, a mensagem de erro substitui a ajuda |
| Foco | campo em foco | Borda `--cor-primaria-texto` e contorno de 2px `--cor-primaria-clara` |
| Desabilitado | `formulario.disabled` (durante o envio) | Todos os campos e a área de envio desabilitados, com a aparência de desabilitado do tema (opacidade .45) |
| Carregando | não se aplica (controlado pela tela) | — |
| Vazio | `clientes` vazia | A seleção de cliente abre com a opção desabilitada "Nenhum cliente disponível" |

Interruptor: trilho `--cor-borda` desligado; ligado em `--cor-primaria` no tema claro e `--cor-primaria-texto` no escuro; marcador branco no tema claro e, no escuro, branco quando desligado e `--cor-texto-sobre-destaque` quando ligado. Rádios e caixas marcados com as mesmas cores do interruptor ligado (estilo global).

## Interação e acessibilidade

- Elemento `form` com `novalidate` e nome acessível "Dados do pedido". Enter em campo de texto não envia.
- Cada campo tem `<label>` associado; grupos de rádio e de caixas em `role="radiogroup"`/`group` com o rótulo como nome; obrigatórios com `aria-required`.
- Mensagens de erro ligadas ao campo por `aria-describedby` (padrão do `mat-form-field`) e anunciadas.
- Ordem de foco = ordem visual. Seletor de data operável por teclado (padrão do `mat-datepicker`).
- O asterisco tem `aria-hidden`.

## Responsividade

Até 760px: uma coluna.

## Dependências

`ReactiveFormsModule`, `MatFormFieldModule`, `MatSelectModule`, `MatInputModule`, `MatDatepickerModule` (+ `provideDateFnsAdapter`, global), `MatRadioModule`, `MatCheckboxModule`, `MatSlideToggleModule`, `MatIconModule`, `app-area-envio`, `core/modelos`.

## Critérios de aceite

- **CA-01:** `criarFormularioPedido` devolve um formulário com os valores iniciais da tabela e inválido (cliente e e-mail vazios).
- **CA-02:** Dados 3 clientes, quando o usuário abre a seleção, então as 3 opções aparecem; ao escolher uma, `clienteId` recebe o `id`.
- **CA-03:** Quando o usuário sai do campo Cliente sem escolher, então aparece "Selecione um cliente.".
- **CA-04:** Quando o usuário digita "compras@belavista" no e-mail e sai do campo, então aparece "Informe um e-mail válido."; com "compras@belavista.com.br", não há erro; vazio, "Informe o e-mail.".
- **CA-05:** Antes de o campo perder o foco, então nenhuma mensagem de erro aparece enquanto o usuário digita.
- **CA-06:** Dada `dataMinima` 23/12/2026, quando o usuário informa 22/12/2026, então aparece "A data de entrega não pode ser anterior a hoje."; 23/12/2026 é aceita; campo vazio é aceito.
- **CA-07:** Quando o desconto é 31, então aparece "Máximo de 30% sem aprovação da gerência." como erro; com 2,5, -1 ou vazio, "Informe um número inteiro de 0 a 30."; com 30, sem erro.
- **CA-08:** Sem erro no desconto, então a ajuda "Máximo de 30% sem aprovação da gerência." está visível.
- **CA-09:** Quando o usuário escolhe "Boleto", marca "Entrega agendada" e liga "Pedido urgente", então `pagamento` é `'boleto'`, `entregaAgendada` é `true` e `urgente` é `true`.
- **CA-10:** Quando um arquivo válido é escolhido na área de envio, então `anexo` recebe o arquivo.
- **CA-11:** Dado o formulário inválido com `markAllAsTouched`, quando `focarPrimeiroInvalido()` é chamado, então o foco vai para o primeiro campo inválido na ordem visual (Cliente, depois E-mail…).
- **CA-12:** Dado `formulario.disable()`, então todos os campos estão desabilitados e a área de envio recebe `desabilitado=true`.
- **CA-13:** `lerDadosPedido` devolve `DadosPedido` com os valores do formulário (desconto `null` vira 0).
- **CA-14:** Em largura de 760px ou menos, os campos ficam em uma coluna.
- **CA-15:** `COR:` rótulo (`--cor-texto`), asterisco (`--cor-erro-texto`), borda do campo (`--cor-borda`), campo em foco (borda `--cor-primaria-texto`), campo com erro (borda `--cor-erro`, mensagem `--cor-erro-texto`), ajuda (`--cor-texto-suave`), interruptor ligado (`--cor-primaria` no claro, `--cor-primaria-texto` no escuro) e desligado (`--cor-borda`), nos dois temas.

## Fora de escopo

Envio, itens do pedido, botões do rodapé, busca de clientes, máscaras.

## Suposições

- A entrada `dataMinima` também vai para o `min` do seletor de data: o calendário desabilita os dias anteriores, e texto digitado anterior à data mínima mostra a mesma mensagem da tabela. A tela deve passar a `criarFormularioPedido` e ao componente a mesma data.
- Os rótulos acessíveis do calendário (que o Material traz em inglês) são fornecidos em português por um `MatDatepickerIntl` próprio da pasta: "Abrir calendário", "Fechar calendário", "Mês anterior", "Próximo mês", "Escolher mês e ano", "Escolher o dia", "De <ano> a <ano>" etc.
- Clicar no rótulo "Cliente" não foca nem abre a seleção (o `mat-select` não é um controle nativo), como no diálogo de adicionar item. Clicar no título "Pedido urgente" alterna o interruptor.
- `focarPrimeiroInvalido()` considera os campos que têm validação (Cliente, E-mail, Data de entrega, Desconto); com o formulário válido o foco não se move.
- Escolher ou remover o anexo marca o controle `anexo` como alterado (`dirty`), como os demais campos.
- Ajustes visuais locais, por falta de cobertura no tema global: respiro vertical de 6px no campo Cliente (a seta do select o deixaria com 40px em vez de 36px); ajuda do desconto em `--cor-texto-suave`; camada de estado do rádio sem cor; hover do botão do calendário (fundo `--cor-fundo`, borda `--cor-borda`) desenhado no `mat-datepicker-toggle`, com o ícone em `--cor-texto-suave` também quando desabilitado, e afastado 8px da borda do campo; placeholder do Cliente desabilitado em `--cor-texto-suave`.
- Com o campo em erro e em foco ao mesmo tempo, a borda fica em `--cor-erro` (tema global).
- O ícone do botão do calendário é o `calendar_today` do Material Symbols (`mat-icon` com `matDatepickerToggleIcon`), no lugar do SVG padrão do Material.
