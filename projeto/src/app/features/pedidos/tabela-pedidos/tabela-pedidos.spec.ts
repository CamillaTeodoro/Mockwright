import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { MatPaginatorHarness } from '@angular/material/paginator/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatSortHarness } from '@angular/material/sort/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { MatTooltipHarness } from '@angular/material/tooltip/testing';
import { provideRouter } from '@angular/router';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { normalizarTexto } from '../../../../testing/texto';
import { ColunaOpcionalPedido, EstadoCarga, OrdenacaoPedidos, Pedido } from '../../../core/modelos';
import { AcaoLinhaPedido, MudancaPaginaPedidos } from './eventos-tabela-pedidos';
import { TabelaPedidos } from './tabela-pedidos';

function pedido(
  numero: number,
  cliente: string,
  data: string,
  itens: number,
  pagamento: string,
  situacao: Pedido['situacao'],
  total: number,
): Pedido {
  return { numero, cliente, data, itens, pagamento, situacao, total };
}

const PEDIDOS: Pedido[] = [
  pedido(
    10482,
    'Mercado Bela Vista',
    '2026-12-22T09:14:00',
    18,
    'Boleto 28 dias',
    'em-separacao',
    3214.9,
  ),
  pedido(10481, 'Padaria Dois Irmãos', '2026-12-22T08:40:00', 6, 'Pix', 'em-transporte', 842),
  pedido(
    10480,
    'Empório Serra Azul',
    '2026-12-21T17:02:00',
    1250,
    'Cartão de crédito',
    'entregue',
    5670.35,
  ),
  pedido(10479, 'Restaurante Quintal', '2026-12-21T15:26:00', 9, 'Pix', 'cancelado', 1108.6),
  pedido(10478, 'Mercearia do Lago', '2026-12-20T11:48:00', 14, 'Boleto 14 dias', 'entregue', 2390),
  pedido(
    10477,
    'Cantina Girassol',
    '2026-12-20T10:05:00',
    21,
    'Cartão de crédito',
    'em-transporte',
    4027.15,
  ),
  pedido(10476, 'Hortifruti Boa Safra', '2026-12-19T16:33:00', 11, 'Pix', 'entregue', 1765.4),
];
const NUMEROS = PEDIDOS.map((p) => p.numero);
const CABECALHOS = ['', 'Pedido', 'Cliente', 'Data', 'Itens', 'Pagamento', 'Situação', 'Total', ''];

interface Opcoes {
  pedidos?: Pedido[];
  total?: number;
  pagina?: number;
  tamanho?: number;
  ordenacao?: OrdenacaoPedidos;
  estado?: EstadoCarga;
  selecionados?: number[];
  colunasVisiveis?: ColunaOpcionalPedido[];
  filtrosAtivos?: boolean;
}

async function criar(opcoes: Opcoes = {}) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste(), provideRouter([])] });
  const fixture = TestBed.createComponent(TabelaPedidos);
  const entradas: Opcoes = {
    pedidos: PEDIDOS,
    total: 1248,
    pagina: 0,
    tamanho: 7,
    ordenacao: { coluna: 'data', direcao: 'desc' },
    estado: 'pronto',
    ...opcoes,
  };
  for (const [nome, valor] of Object.entries(entradas)) {
    fixture.componentRef.setInput(nome, valor);
  }
  const eventos = {
    ordenacao: [] as OrdenacaoPedidos[],
    pagina: [] as MudancaPaginaPedidos[],
    acao: [] as AcaoLinhaPedido[],
    selecao: [] as number[][],
    tentar: 0,
    limpar: 0,
  };
  const componente = fixture.componentInstance;
  componente.ordenacaoAlterada.subscribe((v) => eventos.ordenacao.push(v));
  componente.paginaAlterada.subscribe((v) => eventos.pagina.push(v));
  componente.acaoLinha.subscribe((v) => eventos.acao.push(v));
  componente.selecionados.subscribe((v) => eventos.selecao.push(v));
  componente.tentarNovamente.subscribe(() => eventos.tentar++);
  componente.limparFiltros.subscribe(() => eventos.limpar++);
  await fixture.whenStable();

  const raiz = fixture.nativeElement as HTMLElement;
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const definir = async (nome: keyof Opcoes, valor: unknown) => {
    fixture.componentRef.setInput(nome, valor);
    await fixture.whenStable();
  };
  const todos = (seletor: string) => Array.from(raiz.querySelectorAll<HTMLElement>(seletor));
  const um = (seletor: string): HTMLElement => {
    const elemento = raiz.querySelector<HTMLElement>(seletor);
    expect(elemento, seletor).not.toBeNull();
    return elemento as HTMLElement;
  };
  const linhas = () => todos('tbody tr');
  const celulas = () =>
    linhas().map((linha) =>
      Array.from(linha.querySelectorAll('td'), (td) => normalizarTexto(td.textContent)),
    );
  const cabecalhos = () => todos('thead th').map((th) => normalizarTexto(th.textContent));
  const cabecalho = (nome: string) =>
    todos('thead th').find((th) => normalizarTexto(th.textContent) === nome) as HTMLElement;
  const caixas = () => loader.getAllHarnesses(MatCheckboxHarness);
  const caixaTodos = async () => (await caixas())[0];
  const caixaDaLinha = async (indice: number) => (await caixas())[indice + 1];
  const botao = (nome: string) =>
    page.getByRole('button', { name: nome, exact: true }).element() as HTMLElement;
  const entrada = (nome: string) =>
    page.getByRole('checkbox', { name: nome, exact: true }).element() as HTMLInputElement;
  const link = (numero: number) =>
    page.getByRole('link', { name: `#${numero}`, exact: true }).element() as HTMLAnchorElement;
  const menu = (numero: number) =>
    loader.getHarness(
      MatMenuHarness.with({ selector: `[aria-label="Mais ações do pedido ${numero}"]` }),
    );
  return {
    fixture,
    raiz,
    loader,
    definir,
    eventos,
    componente,
    todos,
    um,
    linhas,
    celulas,
    cabecalhos,
    cabecalho,
    caixas,
    caixaTodos,
    caixaDaLinha,
    botao,
    entrada,
    link,
    menu,
  };
}

describe('TabelaPedidos: linhas e colunas', () => {
  it('CA-01: mostra as 7 linhas formatadas como no mockup', async () => {
    const { loader, celulas, cabecalhos, todos } = await criar();
    await loader.getHarness(MatTableHarness);

    expect(cabecalhos()).toEqual(CABECALHOS);
    const linhas = celulas().map((linha) => linha.slice(1, 8));
    expect(linhas).toEqual([
      [
        '#10482',
        'Mercado Bela Vista',
        '22/12/2026 09:14',
        '18',
        'Boleto 28 dias',
        'Em separação',
        'R$ 3.214,90',
      ],
      [
        '#10481',
        'Padaria Dois Irmãos',
        '22/12/2026 08:40',
        '6',
        'Pix',
        'Em transporte',
        'R$ 842,00',
      ],
      [
        '#10480',
        'Empório Serra Azul',
        '21/12/2026 17:02',
        '1.250',
        'Cartão de crédito',
        'Entregue',
        'R$ 5.670,35',
      ],
      ['#10479', 'Restaurante Quintal', '21/12/2026 15:26', '9', 'Pix', 'Cancelado', 'R$ 1.108,60'],
      [
        '#10478',
        'Mercearia do Lago',
        '20/12/2026 11:48',
        '14',
        'Boleto 14 dias',
        'Entregue',
        'R$ 2.390,00',
      ],
      [
        '#10477',
        'Cantina Girassol',
        '20/12/2026 10:05',
        '21',
        'Cartão de crédito',
        'Em transporte',
        'R$ 4.027,15',
      ],
      [
        '#10476',
        'Hortifruti Boa Safra',
        '19/12/2026 16:33',
        '11',
        'Pix',
        'Entregue',
        'R$ 1.765,40',
      ],
    ]);
    expect(todos('app-etiqueta [data-tom]').map((e) => e.getAttribute('data-tom'))).toEqual([
      'alerta',
      'info',
      'sucesso',
      'erro',
      'sucesso',
      'info',
      'sucesso',
    ]);
  });

  it('Colunas: o total é alinhado à direita no cabeçalho e nas células', async () => {
    const { cabecalho, um } = await criar({ ordenacao: { coluna: 'total', direcao: 'desc' } });
    const celula = um('tbody tr td:nth-child(8)');
    const titulo = cabecalho('Total');

    expect(getComputedStyle(celula).textAlign).toBe('right');
    expect(getComputedStyle(celula).fontVariantNumeric).toBe('tabular-nums');
    // O conteúdo (rótulo e seta) encosta no limite direito, como o valor das células.
    const seta = titulo.querySelector('svg')!.parentElement as HTMLElement;
    expect(seta.getBoundingClientRect().right).toBeCloseTo(
      titulo.getBoundingClientRect().right - 18,
      0,
    );
  });

  it('CA-02: o número do pedido é um link para /pedidos/<numero>', async () => {
    const { link } = await criar();

    for (const numero of NUMEROS) {
      expect(link(numero).getAttribute('href')).toBe(`/pedidos/${numero}`);
    }
  });

  it('CA-08: só a coluna opcional visível é renderizada', async () => {
    const { cabecalhos, celulas } = await criar({ colunasVisiveis: ['situacao'] });

    expect(cabecalhos()).toEqual(['', 'Pedido', 'Cliente', 'Data', 'Situação', 'Total', '']);
    expect(celulas()[0].slice(1, 6)).toEqual([
      '#10482',
      'Mercado Bela Vista',
      '22/12/2026 09:14',
      'Em separação',
      'R$ 3.214,90',
    ]);
  });

  it('CA-08: a ordem das colunas é fixa e a lista vazia esconde as três opcionais', async () => {
    const { cabecalhos, definir } = await criar({
      colunasVisiveis: ['situacao', 'itens'],
    });

    expect(cabecalhos()).toEqual([
      '',
      'Pedido',
      'Cliente',
      'Data',
      'Itens',
      'Situação',
      'Total',
      '',
    ]);
    await definir('colunasVisiveis', []);
    expect(cabecalhos()).toEqual(['', 'Pedido', 'Cliente', 'Data', 'Total', '']);
    await definir('colunasVisiveis', ['pagamento', 'situacao', 'itens']);
    expect(cabecalhos()).toEqual(CABECALHOS);
  });

  it('Colunas: cliente trunca em 260px e a dica mostra o nome completo', async () => {
    const nome = 'Comercial de Alimentos e Bebidas Vale do Paraíba e Região Metropolitana Ltda.';
    const { loader, um } = await criar({ pedidos: [{ ...PEDIDOS[0], cliente: nome }] });
    const texto = um('.cliente');
    const estilo = getComputedStyle(texto);

    expect(texto.getBoundingClientRect().width).toBe(260);
    expect(texto.scrollWidth).toBeGreaterThan(texto.clientWidth);
    expect(estilo.textOverflow).toBe('ellipsis');
    expect(estilo.whiteSpace).toBe('nowrap');
    expect(estilo.overflow).toBe('hidden');
    const dica = await loader.getHarness(MatTooltipHarness);
    await dica.show();
    expect(await dica.getTooltipText()).toBe(nome);
  });
});

describe('TabelaPedidos: seleção', () => {
  it('CA-03: marcar a caixa de uma linha inclui o número e marca a linha', async () => {
    const { caixaDaLinha, componente, linhas, eventos } = await criar();

    await (await caixaDaLinha(0)).check();

    expect(componente.selecionados()).toEqual([10482]);
    expect(eventos.selecao).toEqual([[10482]]);
    expect(linhas()[0].getAttribute('aria-selected')).toBe('true');
    expect(linhas()[1].getAttribute('aria-selected')).toBe('false');

    await (await caixaDaLinha(2)).check();
    expect(componente.selecionados()).toEqual([10482, 10480]);
    await (await caixaDaLinha(0)).uncheck();
    expect(componente.selecionados()).toEqual([10480]);
    expect(linhas()[0].getAttribute('aria-selected')).toBe('false');
  });

  it('CA-04: "Selecionar todos" marca e desmarca todas as linhas da página', async () => {
    const { caixaTodos, caixas, componente, eventos } = await criar({ selecionados: [10480] });

    await (await caixaTodos()).check();
    expect(componente.selecionados()).toEqual(NUMEROS);
    expect(await Promise.all((await caixas()).map((c) => c.isChecked()))).toEqual(
      Array(8).fill(true),
    );

    await (await caixaTodos()).uncheck();
    expect(componente.selecionados()).toEqual([]);
    expect(eventos.selecao).toEqual([NUMEROS, []]);
    expect(await Promise.all((await caixas()).map((c) => c.isChecked()))).toEqual(
      Array(8).fill(false),
    );
  });

  it('CA-05: com parte das linhas selecionadas o cabeçalho fica indeterminado', async () => {
    const { caixaTodos, caixaDaLinha, definir } = await criar();
    expect(await (await caixaTodos()).isIndeterminate()).toBe(false);

    await (await caixaDaLinha(1)).check();
    expect(await (await caixaTodos()).isIndeterminate()).toBe(true);
    expect(await (await caixaTodos()).isChecked()).toBe(false);

    await definir('selecionados', NUMEROS);
    expect(await (await caixaTodos()).isIndeterminate()).toBe(false);
    expect(await (await caixaTodos()).isChecked()).toBe(true);
  });

  it('CA-05: no indeterminado, o clique em "Selecionar todos" seleciona a página inteira', async () => {
    const { caixaTodos, componente } = await criar({ selecionados: [10481] });

    await (await caixaTodos()).toggle();

    expect(componente.selecionados()).toEqual(NUMEROS);
    expect(await (await caixaTodos()).isIndeterminate()).toBe(false);
    expect(await (await caixaTodos()).isChecked()).toBe(true);
  });

  it('Entradas: selecionados marca as linhas e ignora números que não estão na página', async () => {
    const { caixaTodos, caixaDaLinha, linhas, definir } = await criar({ selecionados: [999] });
    expect(await (await caixaTodos()).isChecked()).toBe(false);
    expect(await (await caixaTodos()).isIndeterminate()).toBe(false);

    await definir('selecionados', [10479]);
    expect(await (await caixaDaLinha(3)).isChecked()).toBe(true);
    expect(linhas()[3].getAttribute('aria-selected')).toBe('true');
  });

  it('Entradas: "Selecionar todos" troca números de fora da página pelos da página', async () => {
    const { caixaTodos, componente } = await criar({ selecionados: [999] });

    await (await caixaTodos()).check();

    expect(componente.selecionados()).toEqual(NUMEROS);
  });

  it('Interação e acessibilidade: a caixa mantém alvo de toque de 48px', async () => {
    const { um } = await criar();
    const alvo = um('tbody .mat-mdc-checkbox-touch-target').getBoundingClientRect();

    expect(alvo.width).toBe(48);
    expect(alvo.height).toBe(48);
  });

  it('Interação e acessibilidade: caixas, botões de ação e tabela têm nome', async () => {
    const { entrada, botao } = await criar();

    await expect.element(page.getByRole('table', { name: 'Pedidos' })).toBeVisible();
    expect(entrada('Selecionar todos').type).toBe('checkbox');
    for (const numero of NUMEROS) {
      expect(entrada(`Selecionar pedido ${numero}`).type).toBe('checkbox');
      expect(botao(`Mais ações do pedido ${numero}`).textContent?.trim()).toBe('more_horiz');
    }
  });
});

describe('TabelaPedidos: ordenação', () => {
  it('CA-06: reflete a ordenação e emite cliente crescente ao clicar', async () => {
    const { loader, cabecalho, eventos } = await criar();
    const ordenacao = await loader.getHarness(MatSortHarness);
    const [data] = await ordenacao.getSortHeaders({ label: 'Data' });

    expect(cabecalho('Data').getAttribute('aria-sort')).toBe('descending');
    expect(await data.getSortDirection()).toBe('desc');
    const [cliente] = await ordenacao.getSortHeaders({ label: 'Cliente' });
    await cliente.click();

    expect(eventos.ordenacao).toEqual([{ coluna: 'cliente', direcao: 'asc' }]);
  });

  it('CA-06: clicar na coluna já crescente emite decrescente, sem terceiro estado', async () => {
    const { loader, cabecalho, eventos, definir } = await criar({
      ordenacao: { coluna: 'cliente', direcao: 'asc' },
    });
    const [cliente] = await (
      await loader.getHarness(MatSortHarness)
    ).getSortHeaders({
      label: 'Cliente',
    });
    expect(cabecalho('Cliente').getAttribute('aria-sort')).toBe('ascending');

    await cliente.click();
    expect(eventos.ordenacao).toEqual([{ coluna: 'cliente', direcao: 'desc' }]);

    await definir('ordenacao', { coluna: 'cliente', direcao: 'desc' });
    await cliente.click();
    expect(eventos.ordenacao[1]).toEqual({ coluna: 'cliente', direcao: 'asc' });
  });

  it.each([
    ['Pedido', 'numero'],
    ['Cliente', 'cliente'],
    ['Data', 'data'],
    ['Total', 'total'],
  ] as const)('CA-06: a coluna %s é ordenável por teclado', async (nome, coluna) => {
    const { cabecalho, eventos, definir } = await criar({
      ordenacao: { coluna: coluna === 'data' ? 'numero' : 'data', direcao: 'desc' },
    });
    const controle = cabecalho(nome).querySelector('[role="button"]') as HTMLElement;

    controle.focus();
    await userEvent.keyboard('{Enter}');
    expect(eventos.ordenacao).toEqual([{ coluna, direcao: 'asc' }]);

    await definir('ordenacao', { coluna, direcao: 'asc' });
    expect(cabecalho(nome).getAttribute('aria-sort')).toBe('ascending');
    await userEvent.keyboard(' ');
    expect(eventos.ordenacao[1]).toEqual({ coluna, direcao: 'desc' });
  });

  it('Colunas: só Pedido, Cliente, Data e Total são ordenáveis e os dados não são reordenados', async () => {
    const { loader, celulas } = await criar({ ordenacao: { coluna: 'total', direcao: 'asc' } });
    const cabecalhos = await (await loader.getHarness(MatSortHarness)).getSortHeaders();

    expect(await Promise.all(cabecalhos.map((c) => c.getLabel()))).toEqual([
      'Pedido',
      'Cliente',
      'Data',
      'Total',
    ]);
    expect(celulas().map((linha) => linha[1])).toEqual(NUMEROS.map((n) => `#${n}`));
  });
});

describe('TabelaPedidos: ordenação sem linhas', () => {
  it.each(['carregando', 'erro', 'pronto'] as const)(
    'CA-06: o cabeçalho continua ordenável no estado %s sem linhas',
    async (estado) => {
      const { loader, eventos } = await criar({ estado, pedidos: [], total: 0 });
      const [total] = await (
        await loader.getHarness(MatSortHarness)
      ).getSortHeaders({
        label: 'Total',
      });

      await total.click();

      expect(eventos.ordenacao).toEqual([{ coluna: 'total', direcao: 'asc' }]);
    },
  );
});

describe('TabelaPedidos: menu de ações', () => {
  it('CA-09: o menu tem os três itens e "Ver pedido" é um link para o pedido', async () => {
    const { menu } = await criar();
    const harness = await menu(10481);
    await harness.open();

    const itens = await harness.getItems();
    expect(await Promise.all(itens.map((i) => i.getText()))).toEqual([
      'Ver pedido',
      'Imprimir etiqueta',
      'Cancelar pedido',
    ]);
    const link = page.getByRole('menuitem', { name: 'Ver pedido' }).element();
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/pedidos/10481');
  });

  it.each([
    ['Imprimir etiqueta', 'imprimir-etiqueta'],
    ['Cancelar pedido', 'cancelar'],
  ] as const)('CA-09: "%s" emite acaoLinha com a ação e o pedido', async (texto, acao) => {
    const { menu, eventos } = await criar();
    const harness = await menu(10481);
    await harness.open();

    await harness.clickItem({ text: texto });

    expect(eventos.acao).toEqual([{ acao, pedido: PEDIDOS[1] }]);
  });

  it.each([
    [10482, false],
    [10481, false],
    [10480, true],
    [10479, true],
  ])('CA-10: no pedido %i, "Cancelar pedido" desabilitado = %s', async (numero, desabilitado) => {
    const { menu } = await criar();
    const harness = await menu(numero);
    await harness.open();

    const [cancelar] = await harness.getItems({ text: 'Cancelar pedido' });
    const [imprimir] = await harness.getItems({ text: 'Imprimir etiqueta' });
    expect(await cancelar.isDisabled()).toBe(desabilitado);
    expect(await imprimir.isDisabled()).toBe(false);
  });
});

describe('TabelaPedidos: paginação', () => {
  it('CA-14: mostra "Mostrando 1 a 7 de 1.248" com as opções 7, 25 e 50', async () => {
    const { loader, um } = await criar();
    const paginador = await loader.getHarness(MatPaginatorHarness);

    expect(await paginador.getRangeLabel()).toBe('Mostrando 1 a 7 de 1.248');
    expect(await paginador.getPageSize()).toBe(7);
    expect(um('mat-paginator').textContent).toContain('Itens por página');
    const select = await loader.getHarness(MatSelectHarness);
    await select.open();
    const opcoes = await select.getOptions();
    expect(await Promise.all(opcoes.map((o) => o.getText()))).toEqual(['7', '25', '50']);
    await select.close();
    for (const nome of ['Primeira página', 'Página anterior', 'Próxima página', 'Última página']) {
      await expect.element(page.getByRole('button', { name: nome })).toBeVisible();
    }
  });

  it('CA-07: próxima página emite pagina + 1 com o mesmo tamanho', async () => {
    const { loader, eventos } = await criar({ pagina: 2 });

    await (await loader.getHarness(MatPaginatorHarness)).goToNextPage();

    expect(eventos.pagina).toEqual([{ pagina: 3, tamanho: 7 }]);
  });

  it('CA-07: escolher 25 por página emite pagina 0 e tamanho 25', async () => {
    const { loader, eventos } = await criar({ pagina: 5 });

    await (await loader.getHarness(MatPaginatorHarness)).setPageSize(25);

    expect(eventos.pagina).toEqual([{ pagina: 0, tamanho: 25 }]);
  });

  it.each([
    ['goToPreviousPage', 2],
    ['goToFirstPage', 0],
    ['goToLastPage', 178],
  ] as const)('CA-07: %s emite a página de destino', async (metodo, pagina) => {
    const { loader, eventos } = await criar({ pagina: 3 });

    await (await loader.getHarness(MatPaginatorHarness))[metodo]();

    expect(eventos.pagina).toEqual([{ pagina, tamanho: 7 }]);
  });

  it('Entradas: total, pagina e tamanho chegam ao paginador, inclusive nos limites', async () => {
    const { loader, definir } = await criar({ total: 60, pagina: 2, tamanho: 25 });
    const paginador = await loader.getHarness(MatPaginatorHarness);

    expect(await paginador.getRangeLabel()).toBe('Mostrando 51 a 60 de 60');
    expect(await paginador.getPageSize()).toBe(25);
    expect(await paginador.isNextPageDisabled()).toBe(true);
    expect(await paginador.isPreviousPageDisabled()).toBe(false);
    await definir('pagina', 0);
    expect(await paginador.isPreviousPageDisabled()).toBe(true);
  });
});

describe('TabelaPedidos: estados', () => {
  it.each([
    [7, 7],
    [25, 10],
    [50, 10],
    [3, 3],
    [0, 0],
    [-1, 0],
    [Number.NaN, 0],
  ])('CA-11: carregando com tamanho %i mostra %i linhas de skeleton', async (tamanho, linhas) => {
    const { todos } = await criar({ estado: 'carregando', tamanho });

    expect(todos('tbody tr')).toHaveLength(linhas);
    expect(todos('tbody app-skeleton[data-forma="linha"]')).toHaveLength(linhas);
    expect(todos('tbody td')).toHaveLength(linhas);
  });

  it('CA-11: carregando mantém o cabeçalho, marca aria-busy e não mostra dados', async () => {
    const { um, raiz, cabecalhos, definir, todos, loader, entrada, botao } = await criar({
      estado: 'carregando',
      selecionados: [10482],
    });

    expect(um('[aria-busy]').getAttribute('aria-busy')).toBe('true');
    expect(cabecalhos()).toEqual(CABECALHOS);
    expect(raiz.textContent).not.toContain('#10482');
    expect(raiz.textContent).not.toContain('Mercado Bela Vista');
    expect(entrada('Selecionar todos').disabled).toBe(true);
    expect(entrada('Selecionar todos').checked).toBe(false);
    const linha = um('tbody td').getBoundingClientRect();
    expect(linha.width).toBeCloseTo(um('thead tr').getBoundingClientRect().width, 0);

    const paginador = await loader.getHarness(MatPaginatorHarness);
    expect(await paginador.isNextPageDisabled()).toBe(true);
    expect(botao('Última página').getAttribute('aria-disabled')).toBe('true');
    expect(await (await loader.getHarness(MatPaginatorHarness)).getPageSize()).toBe(7);
    expect(um('mat-paginator mat-select').getAttribute('aria-disabled')).toBe('true');

    await definir('estado', 'pronto');
    expect(um('[aria-busy]').getAttribute('aria-busy')).toBe('false');
    expect(todos('app-skeleton')).toHaveLength(0);
    expect(todos('tbody tr')).toHaveLength(7);
    expect(await paginador.isNextPageDisabled()).toBe(false);
  });

  it('CA-12: vazio com filtros ativos mostra a frase e "Limpar filtros", que emite', async () => {
    const { raiz, cabecalhos, botao, eventos, todos, entrada } = await criar({
      pedidos: [],
      total: 0,
      filtrosAtivos: true,
    });

    expect(cabecalhos()).toEqual(CABECALHOS);
    expect(raiz.textContent).toContain('Nenhum pedido encontrado');
    expect(todos('app-mensagem-estado [role="status"]')).toHaveLength(1);
    expect(todos('tbody tr')).toHaveLength(0);
    expect(todos('mat-paginator')).toHaveLength(0);
    expect(entrada('Selecionar todos').disabled).toBe(true);
    await userEvent.click(botao('Limpar filtros'));
    expect(eventos.limpar).toBe(1);
    expect(eventos.tentar).toBe(0);
  });

  it('CA-12: vazio sem filtros ativos não tem botão', async () => {
    const { raiz, todos } = await criar({ pedidos: [], total: 0 });

    expect(raiz.textContent).toContain('Nenhum pedido encontrado');
    expect(todos('app-mensagem-estado button')).toHaveLength(0);
  });

  it('CA-13: erro mostra a mensagem e "Tentar de novo" emite tentarNovamente', async () => {
    const { raiz, cabecalhos, botao, eventos, todos, entrada, um } = await criar({
      estado: 'erro',
    });

    expect(cabecalhos()).toEqual(CABECALHOS);
    expect(raiz.textContent).toContain('Não foi possível carregar.');
    expect(todos('app-mensagem-estado [role="alert"]')).toHaveLength(1);
    expect(todos('tbody tr')).toHaveLength(0);
    expect(todos('mat-paginator')).toHaveLength(0);
    expect(um('[aria-busy]').getAttribute('aria-busy')).toBe('false');
    expect(entrada('Selecionar todos').disabled).toBe(true);
    await userEvent.click(botao('Tentar de novo'));
    expect(eventos.tentar).toBe(1);
    expect(eventos.limpar).toBe(0);
  });
});

describe('TabelaPedidos: acessibilidade e responsividade', () => {
  it('Interação e acessibilidade: Tab percorre os controles na ordem visual', async () => {
    const { entrada, cabecalho, link, botao, um } = await criar({
      pedidos: PEDIDOS.slice(0, 2),
      pagina: 1,
    });
    const ordenar = (nome: string) => cabecalho(nome).querySelector('[role="button"]');
    const linha = (numero: number) => [
      entrada(`Selecionar pedido ${numero}`),
      link(numero),
      botao(`Mais ações do pedido ${numero}`),
    ];
    const esperado = [
      entrada('Selecionar todos'),
      ordenar('Pedido'),
      ordenar('Cliente'),
      ordenar('Data'),
      ordenar('Total'),
      ...linha(10482),
      ...linha(10481),
      um('mat-paginator mat-select'),
      botao('Primeira página'),
      botao('Página anterior'),
      botao('Próxima página'),
      botao('Última página'),
    ];

    for (const elemento of esperado) {
      await userEvent.tab();
      expect(document.activeElement).toBe(elemento);
    }
  });

  it('Interação e acessibilidade: o menu abre e escolhe a ação pelo teclado', async () => {
    const { botao, eventos, fixture } = await criar();

    botao('Mais ações do pedido 10482').focus();
    await userEvent.keyboard('{Enter}');
    await fixture.whenStable();
    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(eventos.acao).toEqual([{ acao: 'imprimir-etiqueta', pedido: PEDIDOS[0] }]);
  });

  it('Responsividade: em 375px as colunas permanecem e a tabela rola no contêiner', async () => {
    await page.viewport(375, 800);
    try {
      const { um, cabecalhos, todos } = await criar();
      const rolagem = um('.rolagem');

      expect(cabecalhos()).toEqual(CABECALHOS);
      expect(getComputedStyle(rolagem).overflowX).toBe('auto');
      expect(rolagem.scrollWidth).toBeGreaterThan(rolagem.clientWidth);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375);
      rolagem.scrollLeft = 100;
      expect(rolagem.scrollLeft).toBe(100);
      expect(todos('th, td').filter((c) => getComputedStyle(c).position === 'sticky')).toEqual([]);
    } finally {
      await page.viewport(1280, 800);
    }
  });

  it.each(['pronto', 'erro'] as const)(
    'Responsividade: em 375px a mensagem do estado %s sem linhas fica visível, fora da rolagem',
    async (estado) => {
      await page.viewport(375, 800);
      try {
        const { um } = await criar({ estado, pedidos: [], total: 0 });
        const mensagem = um('app-mensagem-estado');

        expect(um('.rolagem').contains(mensagem)).toBe(false);
        expect(mensagem.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);
        expect(mensagem.getBoundingClientRect().right).toBeLessThanOrEqual(375);
      } finally {
        await page.viewport(1280, 800);
      }
    },
  );

  it('Responsividade: as células quebram linha como no mockup', async () => {
    const { um } = await criar();

    expect(getComputedStyle(um('tbody td:nth-child(4)')).whiteSpace).toBe('normal');
  });

  it('Estados (Padrão): paginador com borda superior de 1px e linhas compactas', async () => {
    const { um, linhas } = await criar();
    const estilo = getComputedStyle(um('mat-paginator'));

    expect(estilo.borderTopWidth).toBe('1px');
    expect(estilo.borderTopStyle).toBe('solid');
    // Linha: botão de 32px + 24px de padding + 1px de borda, como no mockup.
    expect(linhas()[0].getBoundingClientRect().height).toBeCloseTo(57, 0);
    expect(um('thead tr').getBoundingClientRect().height).toBeCloseTo(41, 0);
  });
});

describe.each<TemaDeTeste>(['claro', 'escuro'])('TabelaPedidos: cores no tema %s', (tema) => {
  const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
  const marcado = () => cor(tema === 'claro' ? '--cor-primaria' : '--cor-primaria-texto');
  const TRANSPARENTE = 'rgba(0, 0, 0, 0)';

  beforeEach(() => definirTema(tema));

  afterEach(async () => {
    await userEvent.unhover(document.body);
    definirTema('claro');
  });

  it('COR: CA-15 cabeçalho, célula, borda de linha e link', async () => {
    const { todos, um, link } = await criar();

    for (const th of todos('thead th')) {
      expect(corDe(th, 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(th, 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(th, 'border-bottom-color')).toBe(cor('--cor-borda'));
    }
    for (const td of todos('tbody tr:first-child td')) {
      expect(corDe(td, 'color')).toBe(cor('--cor-texto'));
      expect(corDe(td, 'border-bottom-color')).toBe(cor('--cor-borda'));
      // As células herdam o fundo da linha.
      expect(corDe(td, 'background-color')).toBe(cor('--cor-superficie'));
    }
    expect(corDe(um('table'), 'background-color')).toBe(cor('--cor-superficie'));
    // Como no mockup, a última linha não tem borda (a do paginador é a única ali).
    for (const td of todos('tbody tr:last-child td')) {
      expect(getComputedStyle(td).borderBottomStyle).toBe('none');
    }
    expect(corDe(link(10482), 'color')).toBe(cor('--cor-primaria-texto'));
    expect(corDe(um('mat-paginator'), 'border-top-color')).toBe(cor('--cor-borda'));
    expect(corDe(um('mat-paginator'), 'background-color')).toBe(cor('--cor-superficie'));
    expect(corDe(um('.mat-mdc-paginator-range-label'), 'color')).toBe(cor('--cor-texto-suave'));
  });

  it('COR: CA-15 linha selecionada, inclusive sob o ponteiro, e hover de linha', async () => {
    const { linhas } = await criar({ selecionados: [10482] });
    const [selecionada, comum] = linhas();

    // O que pinta a tela é o fundo da célula, que herda o da linha.
    const fundoCelulas = (linha: Element) =>
      Array.from(linha.querySelectorAll('td'), (td) => corDe(td, 'background-color'));
    expect(corDe(selecionada, 'background-color')).toBe(cor('--cor-primaria-clara'));
    expect(fundoCelulas(selecionada)).toEqual(Array(9).fill(cor('--cor-primaria-clara')));
    expect(corDe(comum, 'background-color')).toBe(cor('--cor-superficie'));
    await userEvent.hover(comum.querySelectorAll('td')[3]);
    expect(corDe(comum, 'background-color')).toBe(cor('--cor-superficie-suave'));
    await userEvent.hover(selecionada.querySelectorAll('td')[3]);
    expect(corDe(selecionada, 'background-color')).toBe(cor('--cor-primaria-clara'));
  });

  it('COR: caixas desmarcada, marcada, indeterminada e desabilitada', async () => {
    const { um, todos, definir, caixaTodos } = await criar({ selecionados: [10482] });
    const fundos = () => todos('.mdc-checkbox__background');
    const [todas, primeira, segunda] = fundos();

    expect(corDe(todas, 'background-color')).toBe(marcado());
    expect(corDe(primeira, 'background-color')).toBe(marcado());
    expect(corDe(segunda, 'border-top-color')).toBe(cor('--cor-borda'));
    expect(corDe(segunda, 'background-color')).toBe(TRANSPARENTE);
    const sinal = cor(
      tema === 'claro' ? '--cor-texto-sobre-primaria' : '--cor-texto-sobre-destaque',
    );
    expect(corDe(primeira.querySelector('.mdc-checkbox__checkmark') as Element, 'color')).toBe(
      sinal,
    );
    // Só a parte selecionada: o cabeçalho está indeterminado e mostra o traço.
    expect(await (await caixaTodos()).isIndeterminate()).toBe(true);
    const traco = todas.querySelector('.mdc-checkbox__mixedmark') as Element;
    expect(getComputedStyle(traco).opacity).toBe('1');
    expect(corDe(traco, 'border-top-color')).toBe(sinal);

    await definir('estado', 'erro');
    expect(corDe(um('thead .mdc-checkbox__background'), 'border-top-color')).toBe(
      cor('--cor-borda'),
    );
    expect(getComputedStyle(um('thead mat-checkbox')).opacity).toBe('0.45');
  });

  it('COR: seta de ordenação e botão de ações em repouso e hover', async () => {
    const { cabecalho, botao } = await criar();
    const seta = cabecalho('Data').querySelector('.mat-sort-header-arrow') as HTMLElement;
    const acoes = botao('Mais ações do pedido 10482');

    expect(corDe(seta.querySelector('svg') as Element, 'fill')).toBe(cor('--cor-primaria-texto'));
    expect(corDe(acoes, 'color')).toBe(cor('--cor-texto'));
    expect(corDe(acoes, 'background-color')).toBe(TRANSPARENTE);
    await userEvent.hover(acoes);
    expect(corDe(acoes, 'background-color')).toBe(cor('--cor-fundo'));
    expect(corDe(acoes, 'border-top-color')).toBe(cor('--cor-borda'));
    const camada = acoes.querySelector('.mat-mdc-button-persistent-ripple') as Element;
    expect(getComputedStyle(camada, '::before').opacity).toBe('0');
  });

  it('COR: foco por teclado no cabeçalho, na caixa, no link e no botão de ações', async () => {
    const { um, cabecalho, link, botao } = await criar();
    const focoEm = (elemento: Element) => {
      expect(corDe(elemento, 'outline-color')).toBe(cor('--cor-foco'));
      expect(getComputedStyle(elemento).outlineStyle).toBe('solid');
      expect(getComputedStyle(elemento).outlineWidth).toBe('2px');
    };

    await userEvent.tab();
    focoEm(um('thead mat-checkbox'));
    await userEvent.tab();
    focoEm(cabecalho('Pedido').querySelector('[role="button"]') as Element);
    for (let i = 0; i < 4; i++) {
      await userEvent.tab();
    }
    await userEvent.tab();
    focoEm(link(10482));
    await userEvent.tab();
    focoEm(botao('Mais ações do pedido 10482'));
  });

  it('COR: cabeçalho ordenável em foco e hover sem cor fora da paleta', async () => {
    const { cabecalho } = await criar();
    const controle = cabecalho('Pedido').querySelector('[role="button"]') as HTMLElement;
    const seta = () => controle.querySelector('svg') as Element;

    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(controle);
    expect(getComputedStyle(controle).borderBottomStyle).toBe('none');
    expect(corDe(seta(), 'fill')).toBe(cor('--cor-primaria-texto'));
    await userEvent.hover(cabecalho('Cliente'));
    expect(corDe(cabecalho('Cliente'), 'background-color')).toBe(cor('--cor-superficie-suave'));
    expect(corDe(cabecalho('Cliente'), 'color')).toBe(cor('--cor-texto-suave'));
    expect(corDe(cabecalho('Cliente').querySelector('svg') as Element, 'fill')).toBe(
      cor('--cor-primaria-texto'),
    );
  });

  it('COR: menu de ações: painel, itens, hover e item desabilitado', async () => {
    const { menu } = await criar();
    const harness = await menu(10480);
    await harness.open();
    const item = (nome: string) =>
      page.getByRole('menuitem', { name: nome }).element() as HTMLElement;
    const painel = document.querySelector('.superficie-sobreposta > *') as HTMLElement;

    expect(corDe(painel, 'background-color')).toBe(cor('--cor-superficie'));
    expect(corDe(painel, 'border-top-color')).toBe(cor('--cor-borda'));
    for (const nome of ['Ver pedido', 'Imprimir etiqueta', 'Cancelar pedido']) {
      expect(corDe(item(nome), 'color'), nome).toBe(cor('--cor-texto'));
    }
    expect(getComputedStyle(item('Cancelar pedido')).opacity).toBe('0.45');
    expect(getComputedStyle(item('Imprimir etiqueta')).opacity).toBe('1');
    for (const nome of ['Ver pedido', 'Imprimir etiqueta', 'Cancelar pedido']) {
      // Em repouso o item não pinta fundo: aparece a superfície do painel.
      expect(corDe(item(nome), 'background-color'), nome).toBe(TRANSPARENTE);
    }
    await userEvent.hover(item('Imprimir etiqueta'));
    expect(corDe(item('Imprimir etiqueta'), 'background-color')).toBe(
      cor('--cor-superficie-suave'),
    );
    await userEvent.hover(item('Ver pedido'));
    expect(corDe(item('Ver pedido'), 'background-color')).toBe(cor('--cor-superficie-suave'));
  });

  it('COR: dica do cliente', async () => {
    const { loader } = await criar({ pedidos: PEDIDOS.slice(0, 1) });
    const dica = await loader.getHarness(MatTooltipHarness);
    await dica.show();
    const superficie = document.querySelector('.mat-mdc-tooltip-surface') as HTMLElement;

    expect(corDe(superficie, 'background-color')).toBe(cor('--cor-inversa-fundo'));
    expect(corDe(superficie, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
  });

  it('COR: skeleton do carregamento', async () => {
    const { um } = await criar({ estado: 'carregando' });

    expect(corDe(um('tbody app-skeleton > *'), 'background-color')).toBe(cor('--cor-borda'));
    expect(corDe(um('thead th'), 'background-color')).toBe(cor('--cor-superficie-suave'));
  });

  it('COR: caixas sob o ponteiro não ganham camada de estado colorida', async () => {
    const { um } = await criar({ selecionados: [10482] });

    for (const seletor of ['tbody tr:nth-child(1)', 'tbody tr:nth-child(2)']) {
      const caixa = um(`${seletor} .mdc-checkbox`);
      await userEvent.hover(um(`${seletor} mat-checkbox input`));
      const camada = caixa.querySelector('.mdc-checkbox__ripple') as Element;
      expect(Number(getComputedStyle(camada).opacity), seletor).toBe(0);
    }
  });

  it('COR: paginador em repouso, hover e desabilitado', async () => {
    const { botao, definir } = await criar({ pagina: 1 });
    const proxima = botao('Próxima página');
    const icone = () => corDe(proxima.querySelector('svg') as Element, 'fill');

    expect(icone()).toBe(cor('--cor-texto'));
    await userEvent.hover(proxima);
    expect(corDe(proxima, 'background-color')).toBe(cor('--cor-fundo'));
    expect(corDe(proxima, 'border-top-color')).toBe(cor('--cor-borda'));
    await definir('estado', 'carregando');
    expect(icone()).toBe(cor('--cor-texto'));
    expect(getComputedStyle(proxima).opacity).toBe('0.45');
  });

  it.each([
    ['erro', 'Não foi possível carregar.', '--cor-texto'],
    ['pronto', 'Nenhum pedido encontrado', '--cor-texto-suave'],
  ] as const)('COR: mensagem do estado %s', async (estado, frase, token) => {
    const { um, todos } = await criar({ estado, pedidos: [], total: 0 });

    expect(um('app-mensagem-estado p').textContent).toBe(frase);
    expect(corDe(um('app-mensagem-estado p'), 'color')).toBe(cor(token));
    for (const th of todos('thead th')) {
      expect(corDe(th, 'background-color')).toBe(cor('--cor-superficie-suave'));
    }
  });

  it('COR: item do menu com foco de teclado', async () => {
    const { botao, fixture } = await criar();
    const item = (nome: string) =>
      page.getByRole('menuitem', { name: nome }).element() as HTMLElement;
    const conferirFoco = (nome: string) => {
      const focado = item(nome);
      expect(document.activeElement, nome).toBe(focado);
      expect(corDe(focado, 'outline-color'), nome).toBe(cor('--cor-foco'));
      expect(getComputedStyle(focado).outlineStyle).toBe('solid');
      expect(getComputedStyle(focado).outlineWidth).toBe('2px');
      expect(corDe(focado, 'background-color'), nome).toBe(cor('--cor-superficie-suave'));
      expect(corDe(focado, 'color'), nome).toBe(cor('--cor-texto'));
    };

    botao('Mais ações do pedido 10482').focus();
    await userEvent.keyboard('{Enter}');
    await fixture.whenStable();
    conferirFoco('Ver pedido');
    await userEvent.keyboard('{ArrowDown}');
    conferirFoco('Imprimir etiqueta');
    expect(corDe(item('Ver pedido'), 'background-color')).toBe(TRANSPARENTE);
  });

  it('COR: botões do paginador com foco de teclado', async () => {
    const { um, botao } = await criar({ pagina: 1 });
    (um('mat-paginator mat-select') as HTMLElement).focus();

    for (const nome of ['Primeira página', 'Página anterior', 'Próxima página', 'Última página']) {
      await userEvent.tab();
      const focado = botao(nome);
      expect(document.activeElement, nome).toBe(focado);
      expect(corDe(focado, 'outline-color'), nome).toBe(cor('--cor-foco'));
      expect(getComputedStyle(focado).outlineStyle).toBe('solid');
      expect(getComputedStyle(focado).outlineWidth).toBe('2px');
    }
  });

  // Partes do seletor "Itens por página" que pintam borda, valor e seta.
  function seletorDeItens(um: (seletor: string) => HTMLElement) {
    const campo = um('mat-paginator mat-form-field');
    const bordas = () =>
      Array.from(campo.querySelectorAll('.mdc-notched-outline > *'), (parte) =>
        corDe(parte, 'border-top-color'),
      );
    const conferirTextoESeta = () => {
      expect(corDe(um('mat-paginator .mat-mdc-select-value-text'), 'color')).toBe(
        cor('--cor-texto'),
      );
      expect(corDe(um('mat-paginator .mat-mdc-select-arrow svg'), 'fill')).toBe(cor('--cor-texto'));
    };
    return { campo, bordas, conferirTextoESeta, select: um('mat-paginator mat-select') };
  }

  it('COR: seletor "Itens por página" em repouso e hover', async () => {
    const { um } = await criar();
    const { campo, bordas, conferirTextoESeta } = seletorDeItens(um);
    const conferir = () => {
      expect(new Set(bordas())).toEqual(new Set([cor('--cor-borda')]));
      conferirTextoESeta();
      expect(getComputedStyle(campo).opacity).toBe('1');
      expect(getComputedStyle(campo).outlineStyle).toBe('none');
    };

    conferir();
    expect(corDe(um('.mat-mdc-paginator-page-size-label'), 'color')).toBe(cor('--cor-texto-suave'));
    // O ponteiro cai na área de toque do paginador, que cobre o seletor.
    await userEvent.hover(um('.mat-mdc-paginator-touch-target'));
    expect(campo.matches(':hover')).toBe(true);
    conferir();
  });

  it('COR: seletor "Itens por página" com o foco de campo', async () => {
    const { um, cabecalho } = await criar({ pedidos: PEDIDOS.slice(0, 1) });
    const { campo, bordas, conferirTextoESeta, select } = seletorDeItens(um);

    // Do último controle da linha, um Tab chega ao seletor.
    cabecalho('Total').querySelector<HTMLElement>('[role="button"]')!.focus();
    for (let i = 0; i < 4; i++) {
      await userEvent.tab();
    }

    expect(document.activeElement).toBe(select);
    expect(new Set(bordas())).toEqual(new Set([cor('--cor-primaria-texto')]));
    expect(corDe(campo, 'outline-color')).toBe(cor('--cor-primaria-clara'));
    expect(getComputedStyle(campo).outlineStyle).toBe('solid');
    expect(getComputedStyle(campo).outlineWidth).toBe('2px');
    expect(getComputedStyle(select).outlineStyle).toBe('none');
    conferirTextoESeta();
  });

  it('COR: seletor "Itens por página" desabilitado durante a carga', async () => {
    const { um } = await criar({ estado: 'carregando' });
    const { campo, bordas, conferirTextoESeta, select } = seletorDeItens(um);

    expect(select.getAttribute('aria-disabled')).toBe('true');
    expect(new Set(bordas())).toEqual(new Set([cor('--cor-borda')]));
    conferirTextoESeta();
    expect(getComputedStyle(campo).opacity).toBe('0.45');
  });
});
