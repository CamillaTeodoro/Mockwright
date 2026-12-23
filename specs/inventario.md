# Inventário de componentes

**Mockup analisado:** `mockups/mockup.html` (Lume Estoque)
**Data:** 23/12/2026

## Telas identificadas

| Tela | Descrição | Componentes usados |
|------|-----------|--------------------|
| Estrutura (todas as telas) | Menu lateral escuro à esquerda, barra superior com busca, notificações e usuário, área de conteúdo | Estrutura da aplicação, Menu lateral, Barra superior, Campo de busca, Botão de ícone, Avatar |
| Painel | Resumo do mês: 4 indicadores, 3 gráficos e tabela dos últimos pedidos | Cabeçalho de página, Botão, Cartão, Indicador, Seletor segmentado, Gráfico de linhas, Gráfico de rosca, Gráfico de barras, Tabela de dados, Etiqueta |
| Pedidos | Lista de pedidos com filtros, seleção em lote, ordenação e paginação | Cabeçalho de página, Botão, Cartão, Barra de filtros, Barra de seleção, Tabela de pedidos, Etiqueta, Botão de ícone, Paginação, Modal de confirmação |
| Produtos | Grade de cartões de produto com filtro por categoria e tabela de reposição pendente | Cabeçalho de página, Seletor segmentado, Chips de filtro, Cartão de produto, Barra de estoque, Etiqueta, Tabela de dados, Célula de produto, Botão |
| Novo pedido | Formulário do pedido, tabela de itens e ações | Cabeçalho de página, Aviso informativo, Cartão, Formulário de novo pedido, Área de envio de arquivo, Tabela de itens do pedido, Botão, Modal de confirmação, Aviso flutuante |
| Ajuda e treinamento | Faixa de novidade, vídeo de treinamento e atividade recente | Cabeçalho de página, Faixa de destaque, Cartão, Player de vídeo, Lista de atividades |

## Componentes

Lista final após a fase 2 (uma spec por linha, em `specs/<nome>.md`). Botão, botão de ícone, cartão, campo de busca e paginador não têm componente próprio: são peças do Angular Material usadas diretamente com o tema (decisão do usuário).

| # | Componente (spec) | Tipo (básico, composto, tela) | Categoria | Equivalente na biblioteca | Onde aparece | Depende de | Onda |
|---|-------------------|-------------------------------|-----------|---------------------------|--------------|------------|------|
| 1 | etiqueta | básico | outro | Material `mat-chip` | tabelas, cartão de produto | — | 1 |
| 2 | seletor-segmentado | básico | navegação | Material `mat-button-toggle-group` | Painel, Produtos | — | 1 |
| 3 | chips-filtro | básico | lista | Material `mat-chip-listbox` | Produtos | — | 1 |
| 4 | barra-estoque | básico | outro | Material `mat-progress-bar` | cartão de produto, tabelas de produto | — | 1 |
| 5 | menu-usuario | básico | modal ou menu | Material `mat-button` + `mat-menu` | barra superior | — | 1 |
| 6 | aviso-informativo | básico | outro | Material `mat-card` + `mat-icon` | Novo pedido, Detalhe do pedido | — | 1 |
| 7 | mensagem-estado | básico | outro | Material `mat-icon` + `mat-stroked-button` | estados vazio e erro | — | 1 |
| 8 | skeleton | básico | outro | sem equivalente (próprio, aprovado) | estado carregando | — | 1 |
| 9 | cabecalho-pagina | básico | navegação | Material `mat-toolbar` | todas as telas | — | 1 |
| 10 | menu-lateral | básico | navegação | Material `mat-nav-list` | estrutura | — | 1 |
| 11 | imagem-produto | básico | mídia | elemento nativo `<img>` | cartão e célula de produto | — | 1 |
| 12 | area-envio | básico | formulário | sem equivalente (próprio, aprovado) | Novo pedido | — | 1 |
| 13 | player-video | básico | mídia | elemento nativo `<video>` | Ajuda | — | 1 |
| 14 | aviso-flutuante | básico | modal ou menu | Material `MatSnackBar` | todas as telas | — | 1 |
| 15 | modal-confirmacao | básico | modal ou menu | Material `MatDialog` | Pedidos, Novo pedido | — | 1 |
| 16 | indicador | básico | outro | Material `mat-card` + `mat-icon` | Painel | — | 1 |
| 17 | faixa-destaque | básico | outro | Material `mat-card` + `mat-flat-button` | Ajuda | — | 1 |
| 18 | servicos-dados | básico (serviços) | outro | recurso do Angular | todas as telas | — | 1 |
| 19 | barra-selecao | básico | outro | Material `mat-toolbar` + botões | Pedidos | — | 1 |
| 20 | barra-filtros-pedidos | básico | formulário | Material `mat-form-field`, `mat-select`, `mat-menu` | Pedidos | — | 1 |
| 21 | dialogo-adicionar-item | básico | modal ou menu | Material `MatDialog` + campos | Novo pedido | — | 1 |
| 22 | lista-atividades | composto | lista | Material `mat-list` | Ajuda | 7 | 2 |
| 23 | grafico-linhas | composto | gráfico | ECharts `line` | Painel | 7 | 2 |
| 24 | grafico-rosca | composto | gráfico | ECharts `pie` | Painel | 7 | 2 |
| 25 | grafico-barras | composto | gráfico | ECharts `bar` | Painel | 7 | 2 |
| 26 | tabela-pedidos | composto | tabela | Material `mat-table`, `matSort`, `mat-paginator` | Pedidos | 1, 7, 8 | 2 |
| 27 | tabela-ultimos-pedidos | composto | tabela | Material `mat-table` | Painel | 1, 7 | 2 |
| 28 | celula-produto | composto | outro | composição (conteúdo de célula) | tabelas de produto | 11 | 2 |
| 29 | cartao-produto | composto | outro | Material `mat-card` | Produtos | 1, 4, 11 | 2 |
| 30 | barra-superior | composto | navegação | Material `mat-toolbar` | estrutura | 5 | 2 |
| 31 | formulario-pedido | composto | formulário | Material (campos, datepicker, rádio, caixa, interruptor) | Novo pedido | 12 | 2 |
| 32 | tabela-itens-pedido | composto | tabela | Material `mat-table` | Novo pedido | 7 | 2 |
| 33 | tela-login | tela | formulário | Material `mat-card` + campos | /login | 18 | 2 |
| 34 | tela-detalhe-pedido | tela | outro | composição | /pedidos/:numero | 6, 9 | 2 |
| 35 | tabela-reposicao | composto | tabela | Material `mat-table` | Produtos | 4, 7, 28 | 3 |
| 36 | tabela-produtos | composto | tabela | Material `mat-table` | Produtos (visão Lista) | 1, 4, 28 | 3 |
| 37 | estrutura-app | composto | navegação | Material `mat-sidenav-container` | todas as telas autenticadas | 10, 14, 18, 30 | 3 |
| 38 | tela-painel | tela | outro | composição | /painel | 2, 7, 8, 9, 14, 16, 18, 23, 24, 25, 27 | 3 |
| 39 | tela-pedidos | tela | outro | composição | /pedidos | 9, 14, 15, 18, 19, 20, 26 | 3 |
| 40 | tela-novo-pedido | tela | outro | composição | /pedidos/novo | 6, 7, 8, 9, 14, 15, 18, 21, 31, 32 | 3 |
| 41 | tela-ajuda | tela | outro | composição | /ajuda | 7, 8, 9, 13, 14, 17, 18, 22 | 3 |
| 42 | tela-produtos | tela | outro | composição | /produtos | 2, 3, 7, 8, 9, 14, 18, 29, 35, 36 | 4 |
| 43 | navegacao | composto (rotas e guardas) | navegação | recurso do Angular | toda a aplicação | 18, 33, 34, 37 a 42 | 5 |

Observações de reutilização:

- As tabelas do mockup têm o mesmo visual: ele vem do estilo global de `mat-table` (fase 3), e cada tabela é um componente fino sobre `mat-table`. Um encapsulamento genérico de tabela não acrescentaria nada ao `mat-table`.
- "6 meses / 12 meses" e "Cartões / Lista" são o mesmo seletor segmentado.
- Os estados vazio e erro de todas as telas usam a mesma `mensagem-estado`; o carregamento usa o mesmo `skeleton`.
- Modelos de dados (`specs/modelos.md`), tokens, tema, `TemaService`, ilustrações em `assets` e estilos globais das peças do Material são criados na fase 3.

"Onda" define a ordem e o paralelismo: onda 1 para quem não depende de nenhum outro
componente; os demais ficam uma onda acima da maior onda entre suas dependências.
Componentes da mesma onda são desenvolvidos em paralelo.

## Componentes fora da biblioteca base (para decisão do usuário)

Decididos na fase 2.

| Tipo | Componentes afetados | Por que a base não atende | Opções | Decisão |
|------|----------------------|---------------------------|--------|---------|
| Carregamento | skeleton | O Angular Material não tem skeleton | próprio; spinner; barra de progresso | **Próprio** |
| Envio de arquivo | area-envio | O Angular Material não tem envio de arquivo nem arrastar e soltar | próprio com arrastar; botão "Selecionar arquivo" | **Próprio, com arrastar** |
| Exibição (avatar, aviso informativo, faixa, cabeçalho de página) | menu-usuario, aviso-informativo, faixa-destaque, cabecalho-pagina | Sem peça idêntica | próprios; aproximar com peças do Material | **Aproximar com Material** (`mat-button`+`mat-menu`, `mat-card`, `mat-toolbar`) |
| Gráficos | grafico-linhas, grafico-rosca, grafico-barras | O Angular Material não tem gráficos | ECharts; Chart.js; SVG próprio | **ECharts (ngx-echarts)** |
| Paginação numerada | paginador da tabela de pedidos | `mat-paginator` não tem páginas numeradas | paginador próprio; `mat-paginator` | **`mat-paginator`** (sem números de página) |

Categorias presentes: tabela, gráfico, mídia, formulário, modal ou menu, lista, navegação, outro.

## Tokens extraídos do mockup

### Cores declaradas como variáveis

| Token | Valor | Uso no mockup |
|-------|-------|---------------|
| --cor-primaria | #0F5C5C | botão primário, item ativo do menu, links, página ativa da paginação, chip ativo, interruptor ligado, borda de campo em foco, fundo da faixa de destaque, série 2026 e barras dos gráficos, seta de coluna ordenada |
| --cor-primaria-escura | #0A4242 | fundo do menu lateral, hover do botão primário, fundo do vídeo, detalhes da marca e da ilustração da faixa |
| --cor-primaria-clara | #DCEDEA | fundo do ícone do indicador, linha selecionada, barra de seleção, contorno de foco dos campos |
| --cor-destaque | #E8A33D | contador do menu, avatar, botão destaque, botão tocar do vídeo, série 2025, barra em destaque, fatia "Em separação", nível baixo da barra de estoque, "Desfazer" do aviso flutuante |
| --cor-fundo | #F5F3EE | fundo da página, fundo do campo de busca, fundo do seletor segmentado, hover do botão de ícone |
| --cor-superficie | #FFFFFF | cartões, barra superior, campos, modal, botão secundário |
| --cor-borda | #E2DED5 | bordas de cartões, campos e tabelas, linhas de grade dos gráficos, trilho da barra de estoque, interruptor desligado |
| --cor-texto | #1E2A2A | texto principal, texto sobre a cor de destaque, fundo do aviso flutuante, ícones |
| --cor-texto-suave | #6B7878 | subtítulos, cabeçalho de tabela, rótulos dos gráficos, textos de ajuda, ícone da busca |
| --cor-sucesso | #2E8B57 | etiqueta sucesso, variação positiva, fatia "Entregue", barra de estoque em nível bom, ponto de atividade |
| --cor-sucesso-fundo | #E3F3EA | fundo da etiqueta sucesso |
| --cor-alerta | #B87503 | texto da etiqueta alerta |
| --cor-alerta-fundo | #FBF0D9 | fundo da etiqueta alerta |
| --cor-erro | #C4432B | etiqueta erro, botão perigo, variação negativa, asterisco de obrigatório, borda e mensagem de erro, fatia "Cancelado", ícone do modal |
| --cor-erro-fundo | #FBE6E1 | fundo da etiqueta erro, ícone do indicador "Produtos em falta", círculo do ícone do modal |
| --cor-info | #2F6FB0 | etiqueta info, texto do aviso informativo, fatia "Em transporte", ponto de atividade |
| --cor-info-fundo | #E3EEF9 | fundo da etiqueta info e do aviso informativo |

### Cores usadas sem variável

| Valor | Uso no mockup |
|-------|---------------|
| #FAF9F5 | fundo do cabeçalho de tabela, hover de linha, fundo da área de envio |
| #7BD3A1 | ícone de confirmação do aviso flutuante |
| #FFFFFF (texto) | texto sobre primária, primária-escura, erro e aviso flutuante |
| rgba(255,255,255,.78) | texto dos itens inativos do menu |
| rgba(255,255,255,.08) | hover de item do menu |
| rgba(255,255,255,.12) | borda do rodapé do menu |
| opacidade .55 / .7 / .85 | título de grupo do menu / rodapé do menu / subtítulo da faixa |
| rgba(30,42,42,.45) | fundo escurecido do modal |
| rgba(0,0,0,.6) | fundo da duração do vídeo |
| rgba(30,42,42,.06) e (.05) | sombra dos cartões |
| rgba(0,0,0,.08) / rgba(0,0,0,.25) | sombra do segmento ativo / sombra do modal |
| #0F5C5C com opacidade .08 | área sob a linha do gráfico |
| #EADFCB, #D6C7A8, #6B3F22, #4A2A15, #BFDAD5, #EFDDB4, #C5D9EE | ilustrações que representam fotos de produto (conteúdo, não paleta) |

### Contraste (cálculo aproximado, mínimo exigido 4,5:1 para texto normal)

| Par | Onde | Razão aprox. |
|-----|------|--------------|
| #B87503 sobre #FBF0D9 | etiqueta alerta | 3,3:1 |
| #2E8B57 sobre #E3F3EA | etiqueta sucesso | 3,7:1 |
| #C4432B sobre #FBE6E1 | etiqueta erro | 4,2:1 |
| #2F6FB0 sobre #E3EEF9 | etiqueta info, aviso informativo | 4,4:1 |
| #2E8B57 sobre #FFFFFF | variação positiva do indicador | 4,3:1 |
| #6B7878 sobre #F5F3EE | subtítulo de página, trilha | 4,1:1 |
| #6B7878 sobre #FAF9F5 | cabeçalho de tabela | 4,3:1 |

Os demais pares conferidos passam (texto principal, branco sobre primária e erro, texto sobre destaque, texto suave sobre branco).

### Tipografia, espaçamentos e raios

- Fonte: "Segoe UI", system-ui, -apple-system, Roboto, sans-serif. Base 14px.
- Tamanhos: 11px (título de grupo, contador), 12px (apoio, cabeçalho de tabela, etiqueta), 13px (rótulo de campo), 14px (corpo, título de produto), 15px (título de cartão), 16px (título do modal), 17px (marca), 18px (preço), 22px (título de página), 26px (valor do indicador).
- Pesos: 400, 600, 700.
- Raios: 10px (cartão, modal, vídeo), 6px (botão, campo), 8px (ícone do indicador, miniatura), 4px (segmento), 99px (pílulas), 50% (avatar).
- Espaçamentos recorrentes: 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 40px. Menu lateral com 232px.
- Sombra do cartão: 0 1px 2px rgba(30,42,42,.06), 0 4px 12px rgba(30,42,42,.05).
- Breakpoints do mockup: 1100px (grades de 4 viram 2, grades de 2 viram 1) e 760px (menu vira barra horizontal, formulário em 1 coluna, tabelas rolam na horizontal).

## O que o mockup não deixa claro

1. Componentes que são só o da biblioteca com o tema (botão, botão de ícone, cartão, campo de busca, paginação): componente próprio ou uso direto da biblioteca.
2. Navegação: cada tela é uma rota? Para onde levam os links de número de pedido (#10482)? Existe tela de detalhe?
3. Busca global da barra superior: o que acontece ao buscar.
4. Botão de notificações: o que abre.
5. Contador "12" no item Pedidos do menu: o que conta e de onde vem.
6. Usuário logado (nome, cargo, iniciais): origem; autenticação faz parte do escopo?
7. Ações sem comportamento no mockup: Exportar relatório, Importar planilha, Imprimir etiquetas, Marcar como enviado, Gerar ordem de compra, Cadastrar produto, Editar, Repor, Conhecer, Salvar rascunho, + Adicionar item, Ver todos.
8. Seletor "6 meses / 12 meses": altera os dados do gráfico de linhas?
9. Gráficos: interatividade (dica ao passar o mouse, clique), estado sem dados, alternativa acessível, regra da barra em destaque ("Bebidas" em #E8A33D) e do ponto marcado no último mês.
10. Indicador "Produtos em falta": seta para cima em vermelho. A cor segue "bom ou ruim" e não a direção?
11. Tabela de pedidos: ordenação e paginação no cliente ou no servidor, direções da ordenação, funcionamento dos filtros, opções de itens por página (7, 25, 50), botão "Colunas", itens do menu "Mais ações", seleção entre páginas, barra de seleção visível só com itens selecionados.
12. Tabelas em tela pequena: o mockup só rola na horizontal.
13. Produtos, visão "Lista": não está desenhada.
14. Chips de categoria: seleção única ou múltipla; "Em falta" é uma situação misturada com categorias.
15. Grade de produtos: mostra 4 de 328, sem paginação nem "carregar mais".
16. Botão "Repor" desabilitado no detergente (64% de estoque) e habilitado no café (82%): regra.
17. Barra de estoque e etiqueta de estoque: limites de cada cor e situação.
18. Imagens de produto: origem e o que aparece quando não há imagem.
19. Formulário: validações de cada campo, momento da validação, seleção de cliente com busca, data mínima de entrega, desconto acima de 30%, estado durante o envio, cálculo do total.
20. Anexo: tipos aceitos, tamanho, um ou vários arquivos, arrastar e soltar funcional.
21. "Remover item" abre o mesmo modal "Cancelar 2 pedidos?": texto próprio para remoção?
22. Aviso flutuante: duração (4 s no mockup), o que "Desfazer" faz, empilhamento.
23. Modal: fecha com Esc e clique fora, foco.
24. Vídeo: arquivo e formatos, controles, legenda, o que aparece se falhar.
25. Atividade recente: origem, quantidade, paginação.
26. Faixa de novidade: pode ser dispensada? Para onde leva "Conhecer"?
27. Estados carregando, vazio e erro: nenhum está desenhado.
28. Hover e foco: o mockup define hover de botões, menu e linhas, e foco só dos campos. Foco dos demais elementos não está definido.
29. Tema escuro, conjunto de ícones (o mockup usa SVG embutido) e tipografia.
30. Cores fora das variáveis (#FAF9F5, #7BD3A1 e as transparências): viram tokens próprios?
31. Contraste abaixo de 4,5:1 nos pares listados acima.
32. Dados: API real ou mock; formatos de data, número e moeda (mockup em pt-BR, R$).
