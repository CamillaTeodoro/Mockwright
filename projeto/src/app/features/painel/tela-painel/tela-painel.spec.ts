import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatButtonToggleGroupHarness } from '@angular/material/button-toggle/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { AvisoService } from '../../../core/aviso/aviso.service';
import { DATA_ATUAL, PainelService } from '../../../core/dados';
import { DadosPainel, Pedido, PontoMensal } from '../../../core/modelos';
import { GraficoBarras } from '../../../shared/ui/grafico-barras/grafico-barras';
import { GraficoLinhas } from '../../../shared/ui/grafico-linhas/grafico-linhas';
import { GraficoRosca } from '../../../shared/ui/grafico-rosca/grafico-rosca';
import { TelaPainel } from './tela-painel';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const ATUAL = [
  63200, 71600, 86300, 80000, 103200, 111600, 120000, 107400, 134700, 147400, 164000, 184320,
];
const ANTERIOR = [
  44200, 52600, 56800, 63200, 69500, 82100, 75800, 88400, 96800, 111600, 120000, 132600,
];
const CARTOES = [
  'Faturamento por mês',
  'Pedidos por situação',
  'Últimos pedidos',
  'Vendas por categoria',
];

const serie = (valores: number[]): PontoMensal[] =>
  valores.map((valor, i) => ({ mes: MESES[i], valor }));

const pedido = (numero: number, cliente: string): Pedido => ({
  numero,
  cliente,
  data: '2026-12-22T09:14:00',
  itens: 3,
  pagamento: 'Pix',
  situacao: 'entregue',
  total: 842,
});

// Os mesmos valores do mock do projeto, num dublê: o mock real não entra no teste.
const DADOS: DadosPainel = {
  indicadores: (
    [
      ['faturamento', 'Faturamento do mês', 'R$ 184.320', 'bar_chart'],
      ['pedidos', 'Pedidos', '1.248', 'receipt_long'],
      ['itens-estoque', 'Itens em estoque', '9.412', 'inventory_2'],
      ['produtos-em-falta', 'Produtos em falta', '17', 'warning'],
    ] as const
  ).map(([chave, rotulo, valor, icone]) => ({
    chave,
    rotulo,
    valor,
    icone,
    tom: chave === 'produtos-em-falta' ? 'erro' : 'padrao',
    variacaoTexto: '12,4%',
    variacaoDirecao: 'sobe',
    variacaoAvaliacao: 'boa',
    variacaoComplemento: 'em relação a novembro',
  })),
  faturamento: {
    anoAtual: 2026,
    anoAnterior: 2025,
    atual: serie(ATUAL),
    anterior: serie(ANTERIOR),
  },
  pedidosPorSituacao: {
    total: 1248,
    fatias: [
      { situacao: 'entregue', percentual: 58 },
      { situacao: 'em-transporte', percentual: 22 },
      { situacao: 'em-separacao', percentual: 14 },
      { situacao: 'cancelado', percentual: 6 },
    ],
  },
  vendasPorCategoria: [
    { categoria: 'Grãos', valor: 42000 },
    { categoria: 'Bebidas', valor: 48000 },
  ],
  ultimosPedidos: [pedido(10482, 'Mercado Bela Vista'), pedido(10481, 'Padaria Dois Irmãos')],
};

const VAZIO: DadosPainel = {
  indicadores: [],
  faturamento: { anoAtual: 2026, anoAnterior: 2025, atual: [], anterior: [] },
  pedidosPorSituacao: { total: 0, fatias: [] },
  vendasPorCategoria: [],
  ultimosPedidos: [],
};

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, template: '' })
class Destino {}

const carregar = vi.fn<() => Promise<DadosPainel>>();
const mostrar = vi.fn();

interface Montagem {
  data?: Date;
  tema?: TemaDeTeste;
}

async function criar({ data, tema = 'claro' }: Montagem = {}) {
  // O serviço de tema aplica data-tema ao nascer (os gráficos o injetam).
  localStorage.setItem('lume-tema', tema);
  definirTema(tema);
  TestBed.configureTestingModule({
    providers: [
      ...provedoresDeTeste(),
      provideRouter([
        { path: 'pedidos', component: Destino },
        { path: 'pedidos/novo', component: Destino },
        { path: 'pedidos/:numero', component: Destino },
      ]),
      { provide: PainelService, useValue: { carregar } },
      { provide: AvisoService, useValue: { mostrar } },
      ...(data ? [{ provide: DATA_ATUAL, useValue: () => data }] : []),
    ],
  });
  const fixture = TestBed.createComponent(TelaPainel);
  await fixture.whenStable();
  return {
    fixture,
    raiz: fixture.nativeElement as HTMLElement,
    loader: TestbedHarnessEnvironment.loader(fixture),
  };
}

const filho = <T>(fixture: ComponentFixture<TelaPainel>, tipo: new () => T): T =>
  fixture.debugElement.query(By.directive(tipo)).componentInstance as T;
const todos = (raiz: Element, seletor: string) =>
  Array.from(raiz.querySelectorAll<HTMLElement>(seletor));
const titulosH2 = () =>
  page
    .getByRole('heading', { level: 2 })
    .elements()
    .map((h2) => h2.textContent?.trim());
const link = (nome: string) =>
  page.getByRole('link', { name: nome, exact: true }).element() as HTMLAnchorElement;
const exportar = () =>
  page.getByRole('button', { name: 'Exportar relatório' }).element() as HTMLButtonElement;
const caixas = (raiz: Element, seletor: string) =>
  todos(raiz, seletor).map((e) => e.getBoundingClientRect());

async function escolherPeriodo(loader: Awaited<ReturnType<typeof criar>>['loader'], texto: string) {
  const grupo = await loader.getHarness(MatButtonToggleGroupHarness);
  const [opcao] = await grupo.getToggles({ text: texto });
  await opcao.check();
}

describe('TelaPainel', () => {
  // Ponto neutro: o ponteiro fica onde o teste anterior o deixou e poderia causar hover.
  const pontoNeutro = document.createElement('div');
  pontoNeutro.style.cssText = 'position:fixed;left:0;bottom:0;width:8px;height:8px;z-index:10';

  beforeAll(() => document.body.appendChild(pontoNeutro));
  beforeEach(async () => {
    carregar.mockReset().mockResolvedValue(DADOS);
    mostrar.mockReset();
    await userEvent.hover(pontoNeutro);
  });
  afterEach(() => {
    localStorage.clear();
    definirTema('claro');
  });
  afterAll(() => pontoNeutro.remove());

  it('CA-01: título, subtítulo, 4 indicadores e os 4 cartões', async () => {
    const { raiz, loader } = await criar();

    expect(carregar).toHaveBeenCalledTimes(1);
    expect(page.getByRole('heading', { level: 1 }).element().textContent).toBe('Painel');
    await expect
      .element(page.getByText('Resumo da operação em dezembro de 2026', { exact: true }))
      .toBeVisible();
    expect(todos(raiz, 'app-indicador')).toHaveLength(4);
    for (const rotulo of DADOS.indicadores.map((i) => i.rotulo)) {
      expect(raiz.querySelector('.indicadores')?.textContent).toContain(rotulo);
    }
    expect(titulosH2()).toEqual(CARTOES);
    expect(await loader.getAllHarnesses(MatCardHarness.with({ title: /./ }))).toHaveLength(4);
    expect(raiz.querySelector('[aria-busy]')?.getAttribute('aria-busy')).toBe('false');
    expect(todos(raiz, 'app-skeleton')).toHaveLength(0);
  });

  it('Comportamento: o subtítulo vem de DATA_ATUAL', async () => {
    await criar({ data: new Date(2027, 2, 5) });

    await expect
      .element(page.getByText('Resumo da operação em março de 2027', { exact: true }))
      .toBeVisible();
  });

  it('Comportamento: indicadores, barras e tabela recebem os dados carregados', async () => {
    const { fixture, raiz } = await criar();
    const indicadores = todos(raiz, 'app-indicador');

    expect(indicadores[3].textContent).toContain('17');
    expect(indicadores[3].querySelector('[data-tom="erro"]')).not.toBeNull();
    expect(filho(fixture, GraficoBarras).dados()).toEqual(DADOS.vendasPorCategoria);
    expect(filho(fixture, GraficoBarras).descricao()).toBe(
      'Gráfico de barras: vendas por categoria',
    );
    await expect.element(page.getByRole('link', { name: '#10482' })).toBeVisible();
    await expect.element(page.getByRole('link', { name: '#10481' })).toBeVisible();
  });

  it('CA-02: carga pendente mostra skeletons, aria-busy e nenhum indicador', async () => {
    carregar.mockReturnValue(new Promise<DadosPainel>(() => undefined));
    const { raiz } = await criar();
    const regiao = raiz.querySelector('[aria-busy]') as HTMLElement;

    expect(regiao.getAttribute('aria-busy')).toBe('true');
    expect(todos(regiao, 'app-skeleton').length).toBeGreaterThan(0);
    expect(todos(raiz, 'app-indicador')).toHaveLength(0);
    expect(page.getByRole('heading', { level: 1 }).element().textContent).toBe('Painel');
    await expect.element(page.getByRole('button', { name: 'Exportar relatório' })).toBeVisible();
    await expect.element(page.getByRole('link', { name: '+ Novo pedido' })).toBeVisible();
  });

  it('Estados: carregando tem 4 cartões de indicador e 4 cartões com título e bloco de 200px', async () => {
    carregar.mockReturnValue(new Promise<DadosPainel>(() => undefined));
    const { raiz } = await criar();
    const indicadores = todos(raiz, '.indicadores mat-card');
    const medidas = todos(indicadores[0], '.bloco').map((b) => b.getBoundingClientRect());

    expect(indicadores).toHaveLength(4);
    expect(medidas.map((m) => m.width).filter((_, i) => i !== 1)).toEqual([120, 160]);
    expect(medidas[1].height).toBe(32);
    expect(medidas[1].width).toBeGreaterThan(160);
    expect(titulosH2()).toEqual(CARTOES);
    expect(caixas(raiz, '.linha mat-card-content .bloco').map((c) => c.height)).toEqual([
      200, 200, 200, 200,
    ]);
    // Nos cartões, só o título: o seletor e "Ver todos" entram com os dados.
    expect(todos(raiz, 'app-seletor-segmentado, .cartao-acoes')).toHaveLength(0);
  });

  it('CA-03: falha mostra a mensagem e "Tentar de novo" recarrega o conteúdo', async () => {
    carregar.mockRejectedValueOnce({ mensagem: 'detalhe interno' });
    const { fixture, raiz, loader } = await criar();

    await expect
      .element(page.getByRole('alert').getByText('Não foi possível carregar.'))
      .toBeVisible();
    expect(raiz.textContent).not.toContain('detalhe interno');
    expect(todos(raiz, 'mat-card')).toHaveLength(1);
    expect(todos(raiz, '.indicadores, .linha, app-skeleton')).toHaveLength(0);
    expect(raiz.querySelector('[aria-busy]')?.getAttribute('aria-busy')).toBe('false');
    expect(page.getByRole('heading', { level: 1 }).element().textContent).toBe('Painel');

    await (await loader.getHarness(MatButtonHarness.with({ text: 'Tentar de novo' }))).click();
    await fixture.whenStable();

    expect(carregar).toHaveBeenCalledTimes(2);
    expect(todos(raiz, 'app-indicador')).toHaveLength(4);
    expect(titulosH2()).toEqual(CARTOES);
    expect(page.getByRole('alert').elements()).toHaveLength(0);
  });

  it('CA-03: durante a nova tentativa volta ao estado de carregamento', async () => {
    carregar
      .mockRejectedValueOnce({ mensagem: 'x' })
      .mockReturnValue(new Promise<DadosPainel>(() => undefined));
    const { fixture, raiz } = await criar();
    await userEvent.click(page.getByRole('button', { name: 'Tentar de novo' }));
    await fixture.whenStable();

    expect(raiz.querySelector('[aria-busy]')?.getAttribute('aria-busy')).toBe('true');
    expect(todos(raiz, 'app-skeleton').length).toBeGreaterThan(0);
  });

  it('CA-04: "12 meses" é o inicial e "6 meses" recorta os 6 últimos', async () => {
    const { fixture, raiz, loader } = await criar();
    const grafico = filho(fixture, GraficoLinhas);
    const grupo = await loader.getHarness(MatButtonToggleGroupHarness);
    const [seis, doze] = await grupo.getToggles();

    expect(await seis.getText()).toBe('6 meses');
    expect(await doze.getText()).toBe('12 meses');
    expect(await doze.isChecked()).toBe(true);
    expect(grafico.categorias()).toEqual(MESES);
    expect(grafico.serieAtual()).toEqual({ nome: '2026', valores: ATUAL });
    expect(grafico.serieAnterior()).toEqual({ nome: '2025', valores: ANTERIOR });
    expect(grafico.descricao()).toBe(
      'Gráfico de linhas: faturamento mensal de 2026 comparado a 2025',
    );

    await escolherPeriodo(loader, '6 meses');
    await fixture.whenStable();

    expect(grafico.categorias()).toEqual(['jul', 'ago', 'set', 'out', 'nov', 'dez']);
    expect(grafico.serieAtual().valores).toEqual(ATUAL.slice(6));
    expect(grafico.serieAnterior().valores).toEqual(ANTERIOR.slice(6));
    expect(todos(raiz, 'app-grafico-linhas tbody tr')).toHaveLength(6);

    await escolherPeriodo(loader, '12 meses');
    await fixture.whenStable();
    expect(grafico.categorias()).toEqual(MESES);
  });

  it('CA-04: o seletor tem o nome acessível "Período do gráfico"', async () => {
    await criar();

    await expect
      .element(page.getByRole('radiogroup', { name: 'Período do gráfico' }))
      .toBeVisible();
  });

  it('CA-05: a rosca recebe 4 fatias com rótulos, cores e o total "1.248"', async () => {
    const { fixture } = await criar();
    const rosca = filho(fixture, GraficoRosca);

    expect(rosca.fatias()).toEqual([
      { rotulo: 'Entregue', percentual: 58, cor: 'sucesso' },
      { rotulo: 'Em transporte', percentual: 22, cor: 'info' },
      { rotulo: 'Em separação', percentual: 14, cor: 'destaque' },
      { rotulo: 'Cancelado', percentual: 6, cor: 'erro' },
    ]);
    expect(rosca.total()).toBe('1.248');
    expect(rosca.rotuloTotal()).toBe('pedidos');
    expect(rosca.descricao()).toBe('Gráfico de rosca: pedidos por situação');
  });

  it('CA-06: "+ Novo pedido" e "Ver todos" são links', async () => {
    const { loader } = await criar();

    expect(link('+ Novo pedido').getAttribute('href')).toBe('/pedidos/novo');
    expect(link('Ver todos').getAttribute('href')).toBe('/pedidos');
    const novo = await loader.getHarness(MatButtonHarness.with({ text: '+ Novo pedido' }));
    const verTodos = await loader.getHarness(MatButtonHarness.with({ text: 'Ver todos' }));
    expect(await novo.getAppearance()).toBe('filled');
    expect(await verTodos.getAppearance()).toBe('text');
  });

  it.each([
    ['+ Novo pedido', '/pedidos/novo'],
    ['Ver todos', '/pedidos'],
  ])('CA-06: clicar em "%s" leva para %s', async (nome, rota) => {
    const { fixture } = await criar();
    await userEvent.click(link(nome));
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe(rota);
  });

  it('CA-07: "Exportar relatório" mostra o aviso "Funcionalidade em breve."', async () => {
    const { loader } = await criar();
    const botao = await loader.getHarness(MatButtonHarness.with({ text: 'Exportar relatório' }));
    expect(await botao.getAppearance()).toBe('outlined');
    expect(mostrar).not.toHaveBeenCalled();

    await botao.click();

    expect(mostrar).toHaveBeenCalledExactlyOnceWith('Funcionalidade em breve.');
  });

  it('Estados: sem dados, cada componente mostra o vazio e não há grade de indicadores', async () => {
    carregar.mockResolvedValue(VAZIO);
    const { raiz } = await criar();

    expect(raiz.querySelector('.indicadores')).toBeNull();
    expect(page.getByText('Sem dados para o período').elements()).toHaveLength(3);
    await expect.element(page.getByText('Nenhum pedido encontrado')).toBeVisible();
    expect(titulosH2()).toEqual(CARTOES);
  });

  it('Interação e acessibilidade: ordem de foco do cabeçalho aos links da tabela', async () => {
    await criar();
    const esperado = () => [
      exportar(),
      link('+ Novo pedido'),
      page.getByRole('radio', { name: '12 meses' }).element(),
      link('Ver todos'),
      link('#10482'),
      link('#10481'),
    ];

    for (const elemento of esperado()) {
      await userEvent.tab();
      expect(document.activeElement).toBe(elemento);
    }
  });

  it('Interação e acessibilidade: o teclado troca o período', async () => {
    const { fixture } = await criar();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    await fixture.whenStable();

    expect(filho(fixture, GraficoLinhas).categorias()).toHaveLength(6);
  });

  it('Comportamento: em desktop há 4 colunas de indicadores e linhas 2 para 1, com 16px', async () => {
    const { raiz } = await criar();
    const indicadores = caixas(raiz, 'app-indicador');

    expect(new Set(indicadores.map((c) => c.top)).size).toBe(1);
    expect(indicadores[1].left - indicadores[0].right).toBeCloseTo(16, 1);
    for (const linha of todos(raiz, '.linha')) {
      const [maior, menor] = caixas(linha, 'mat-card');
      expect(menor.top).toBe(maior.top);
      expect(menor.left - maior.right).toBeCloseTo(16, 1);
      expect(maior.width / menor.width).toBeCloseTo(2, 1);
    }
  });

  it('Comportamento: a tabela ocupa o cartão sem padding lateral', async () => {
    const { raiz } = await criar();
    const tabela = raiz.querySelector('app-tabela-ultimos-pedidos') as HTMLElement;
    const cartao = (tabela.closest('mat-card') as HTMLElement).getBoundingClientRect();

    expect(tabela.getBoundingClientRect().left - cartao.left).toBeCloseTo(1, 1);
    expect(cartao.right - tabela.getBoundingClientRect().right).toBeCloseTo(1, 1);
  });

  it.each([
    [1101, 4, 2],
    [1100, 2, 1],
    [760, 2, 1],
    [375, 2, 1],
  ])(
    'CA-08: em %ipx os indicadores ficam em %i colunas e os cartões em %i',
    async (largura, colunas, cartoes) => {
      await page.viewport(largura, 800);
      try {
        const { raiz } = await criar();
        const colunasDe = (seletor: string, base: Element = raiz) =>
          new Set(caixas(base, seletor).map((c) => Math.round(c.left))).size;

        expect(colunasDe('app-indicador')).toBe(colunas);
        for (const linha of todos(raiz, '.linha')) {
          expect(colunasDe('mat-card', linha)).toBe(cartoes);
        }
        // Só a tabela e o conteúdo dentro dela podem rolar: a tela não transborda.
        for (const cartao of caixas(raiz, 'mat-card, app-indicador')) {
          expect(cartao.right).toBeLessThanOrEqual(raiz.getBoundingClientRect().right + 0.5);
        }
      } finally {
        await page.viewport(1280, 800);
      }
    },
  );

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const camada = (elemento: Element) =>
      getComputedStyle(
        elemento.querySelector('.mat-mdc-button-persistent-ripple') as Element,
        '::before',
      ).opacity;

    function conferirCartao(cartao: Element) {
      expect(corDe(cartao, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(cartao, 'border-top-color')).toBe(cor('--cor-borda'));
      expect(getComputedStyle(cartao).borderTopStyle).toBe('solid');
    }

    function conferirTopos(raiz: Element) {
      const topos = todos(raiz, 'mat-card-header');
      expect(topos).toHaveLength(4);
      for (const topo of topos) {
        conferirCartao(topo.closest('mat-card') as Element);
        const titulo = topo.querySelector('h2') as Element;
        expect(corDe(titulo, 'color')).toBe(cor('--cor-texto'));
        expect(corDe(topo, 'border-bottom-color')).toBe(cor('--cor-borda'));
        expect(getComputedStyle(topo).borderBottomStyle).toBe('solid');
        expect(getComputedStyle(topo).borderBottomWidth).toBe('1px');
      }
    }

    it('COR: CA-09 título, fundo, borda e topo dos cartões', async () => {
      const { raiz } = await criar({ tema });

      conferirTopos(raiz);
      for (const titulo of todos(raiz, 'mat-card-header h2')) {
        const estilo = getComputedStyle(titulo);
        expect(estilo.fontSize).toBe('15px');
        expect(estilo.fontWeight).toBe('700');
        expect(estilo.fontFamily).toContain('Segoe UI');
      }
    });

    it('COR: CA-09 cartões no carregamento', async () => {
      carregar.mockReturnValue(new Promise<DadosPainel>(() => undefined));
      const { raiz } = await criar({ tema });

      conferirTopos(raiz);
      todos(raiz, '.indicadores mat-card').forEach(conferirCartao);
      for (const bloco of todos(raiz, '.bloco')) {
        expect(corDe(bloco, 'background-color')).toBe(cor('--cor-borda'));
      }
    });

    it('COR: CA-09 cartão do erro', async () => {
      carregar.mockRejectedValue({ mensagem: 'x' });
      const { raiz } = await criar({ tema });

      conferirCartao(raiz.querySelector('mat-card') as Element);
      expect(corDe(page.getByRole('alert').element().querySelector('p') as Element, 'color')).toBe(
        cor('--cor-texto'),
      );
    });

    it('COR: Ações do cabeçalho e "Ver todos" em repouso', async () => {
      await criar({ tema });

      expect(corDe(exportar(), 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(exportar(), 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(exportar(), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(link('+ Novo pedido'), 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(link('+ Novo pedido'), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(corDe(link('Ver todos'), 'color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(link('Ver todos'), 'background-color')).toBe('rgba(0, 0, 0, 0)');
    });

    it('COR: Ações do cabeçalho e "Ver todos" com o ponteiro, sem camada de estado', async () => {
      await criar({ tema });

      await userEvent.hover(exportar());
      expect(corDe(exportar(), 'border-top-color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(exportar(), 'color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(exportar(), 'background-color')).toBe(cor('--cor-superficie'));
      expect(camada(exportar())).toBe('0');

      await userEvent.hover(link('+ Novo pedido'));
      expect(corDe(link('+ Novo pedido'), 'background-color')).toBe(cor('--cor-primaria-escura'));
      expect(corDe(link('+ Novo pedido'), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(camada(link('+ Novo pedido'))).toBe('0');

      await userEvent.hover(link('Ver todos'));
      expect(corDe(link('Ver todos'), 'color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(link('Ver todos'), 'background-color')).toBe('rgba(0, 0, 0, 0)');
      expect(camada(link('Ver todos'))).toBe('0');
    });

    it('COR: Foco por teclado nas ações do cabeçalho e em "Ver todos"', async () => {
      await criar({ tema });
      const conferirFoco = (elemento: HTMLElement) => {
        expect(document.activeElement).toBe(elemento);
        expect(corDe(elemento, 'outline-color')).toBe(cor('--cor-foco'));
        expect(getComputedStyle(elemento).outlineStyle).toBe('solid');
        expect(getComputedStyle(elemento).outlineWidth).toBe('2px');
        expect(camada(elemento)).toBe('0');
      };

      await userEvent.tab();
      conferirFoco(exportar());
      await userEvent.tab();
      conferirFoco(link('+ Novo pedido'));
      await userEvent.tab();
      await userEvent.tab();
      conferirFoco(link('Ver todos'));
    });
  });
});
