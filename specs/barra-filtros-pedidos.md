# Spec: Barra de filtros de pedidos

**Status:** concluído
**Seletor:** `app-barra-filtros-pedidos`
**Local:** `projeto/src/app/features/pedidos/barra-filtros-pedidos/`
**Referência no mockup:** `.barra-filtros` (Pedidos)
**Base:** Angular Material `mat-form-field` com `matInput` (busca) e `mat-select` (situação, período), `mat-button`, `mat-icon-button`, `mat-menu` com `mat-checkbox` (colunas)

## Propósito

Reúne os filtros da lista de pedidos e a configuração de colunas visíveis.

## Entradas

| Nome | Tipo | Obrigatória | Padrão | Descrição |
|------|------|-------------|--------|-----------|
| filtros | `FiltrosPedidos` | sim | — | Valores atuais dos filtros |
| colunasVisiveis | `ColunaOpcionalPedido[]` | sim | — | Colunas opcionais visíveis |

## Saídas (eventos)

| Nome | Valor emitido | Quando |
|------|---------------|--------|
| filtrosAlterados | `FiltrosPedidos` | 300 ms após a última tecla na busca (valor sem espaços nas pontas; só se mudou); imediatamente ao escolher situação ou período; ao clicar em "Limpar filtros" (com os valores padrão) |
| colunasAlteradas | `ColunaOpcionalPedido[]` | Ao marcar ou desmarcar uma coluna no menu |

Valores padrão dos filtros (constante `FILTROS_PEDIDOS_PADRAO`, exportada em `core/modelos`): `{ busca: '', situacao: 'todas', periodo: '30-dias' }`.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Faixa com padding 14px 18px, borda inferior `--cor-borda`, 10px entre elementos, com quebra de linha. Em ordem: campo de busca (largura mínima 240px, placeholder "Buscar por número ou cliente", nome acessível "Buscar pedidos"; campo compacto de borda `--cor-borda` e raio 6px, sem a aparência de pílula); seleção "Situação" (Todas as situações, Em separação, Em transporte, Entregue, Cancelado); seleção "Período" (Últimos 30 dias, Últimos 7 dias, Este ano); botão de texto "Limpar filtros"; à direita, texto "Colunas" (`--cor-texto-suave`) e botão de ícone `view_column` com nome acessível "Configurar colunas" |
| Menu de colunas aberto | clique no botão de colunas | `mat-menu` com 3 caixas de seleção: "Itens", "Pagamento", "Situação", marcadas conforme `colunasVisiveis`. Clicar em uma caixa não fecha o menu |
| Carregando | não se aplica | — |
| Vazio | não se aplica | — |
| Erro | não se aplica | — |
| Desabilitado | não se aplica ("Limpar filtros" fica sempre habilitado) | — |

Os campos refletem `filtros` sempre que a entrada muda (inclusive quando a tela recebe `?busca=`).

Espera da busca pendente: ao escolher situação ou período, a espera é cancelada e a emissão imediata já leva o texto digitado na busca; ao clicar em "Limpar filtros", a espera é cancelada, o texto digitado é descartado e os valores padrão são emitidos. Nunca há duas emissões para a mesma ação.

## Interação e acessibilidade

`role="search"` no contêiner, com nome acessível "Filtros de pedidos". Seleções sem rótulo visível têm nome acessível "Situação" e "Período". Ordem de foco = ordem visual. Menu de colunas com teclado e Esc do `mat-menu`.

## Responsividade

Os elementos quebram linha; até 760px o campo de busca ocupa a largura toda.

## Dependências

`MatFormFieldModule`, `MatInputModule`, `MatSelectModule`, `MatButtonModule`, `MatIconModule`, `MatMenuModule`, `MatCheckboxModule`, `ReactiveFormsModule`.

## Critérios de aceite

- **CA-01:** Dados os filtros padrão, então a busca está vazia, "Todas as situações" e "Últimos 30 dias" estão selecionados.
- **CA-02:** Quando o usuário digita "bela" na busca, então nada é emitido antes de 300 ms e, depois, `filtrosAlterados` é emitido uma vez com `busca: 'bela'` (temporizadores falsos).
- **CA-03:** Quando o usuário escolhe "Entregue", então `filtrosAlterados` é emitido imediatamente com `situacao: 'entregue'`.
- **CA-04:** Quando o usuário escolhe "Últimos 7 dias", então `filtrosAlterados` é emitido com `periodo: '7-dias'`.
- **CA-05:** Quando o usuário clica em "Limpar filtros", então `filtrosAlterados` é emitido com os valores padrão.
- **CA-06:** Dada `colunasVisiveis=['itens','pagamento','situacao']`, quando o usuário abre o menu e desmarca "Pagamento", então `colunasAlteradas` é emitido com `['itens','situacao']` e o menu continua aberto.
- **CA-07:** Quando a entrada `filtros` muda para `busca: '10482'`, então o campo de busca mostra "10482" sem emitir evento.
- **CA-09:** Quando o usuário digita "bela" e, antes de 300 ms, escolhe "Entregue", então há uma única emissão, com `busca: 'bela'` e `situacao: 'entregue'`; quando digita e clica em "Limpar filtros" antes de 300 ms, há uma única emissão, com os valores padrão.
- **CA-08:** `COR:` borda dos campos (`--cor-borda`), texto "Colunas" (`--cor-texto-suave`), botão "Limpar filtros" (`--cor-primaria-texto`), nos dois temas.

## Fora de escopo

Aplicar os filtros aos dados, salvar preferências de colunas.

## Suposições

- "Só se mudou": o texto sem espaços nas pontas é comparado com a última busca emitida ou recebida em `filtros` (a recebida também é aparada antes da comparação).
- Se a `busca` recebida é igual ao texto do campo sem espaços nas pontas, o campo não é reescrito (preserva os espaços de quem ainda digita). Se é diferente, substitui o texto e cancela a espera pendente.
- Escolher a opção já selecionada em "Situação" ou "Período" não emite (o `mat-select` não considera mudança).
- "Limpar filtros" restaura os campos na hora, mesmo que a tela não devolva a entrada `filtros`.
- `colunasAlteradas` sai na ordem fixa itens, pagamento, situação, ignora valores desconhecidos de `colunasVisiveis` e a marcação se acumula até a entrada mudar.
- Teclado no menu de colunas: ao abrir, o foco vai para a primeira caixa; Tab e Shift+Tab andam entre as caixas (o `mat-menu` fecharia no primeiro Tab); além da última ou antes da primeira, o menu fecha, como no `mat-menu`; espaço marca; Esc fecha e devolve o foco ao botão.
- A espera pendente da busca é descartada quando o componente é destruído.
- O texto "Colunas" e o botão ficam num mesmo grupo à direita, para não se separarem na quebra de linha.
- As seleções usam a largura padrão do `mat-form-field`; a busca tem 240px (100% até 760px).

