import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { MatPaginatorHarness } from '@angular/material/paginator/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatSortHarness } from '@angular/material/sort/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { normalizarTexto } from '../../../../testing/texto';
import { AvisoService } from '../../../core/aviso/aviso.service';
import { PedidosService } from '../../../core/dados';
import {
  ConsultaPedidos,
  FILTROS_PEDIDOS_PADRAO,
  FiltrosPedidos,
  PaginaDe,
  Pedido,
} from '../../../core/modelos';
import { BarraFiltrosPedidos } from '../barra-filtros-pedidos/barra-filtros-pedidos';
import { TabelaPedidos } from '../tabela-pedidos/tabela-pedidos';
import { TelaPedidos } from './tela-pedidos';

const PEDIDOS: Pedido[] = [10482, 10481, 10480].map((numero, indice) => ({
  numero,
  cliente: ['Mercado Bela Vista', 'Padaria Dois Irmãos', 'Empório Serra Azul'][indice],
  data: '2026-12-22T09:14:00',
  itens: 6,
  pagamento: 'Pix',
  situacao: 'em-separacao',
  total: 842,
}));

const CONSULTA_INICIAL: ConsultaPedidos = {
  pagina: 0,
  tamanho: 7,
  ordenacao: { coluna: 'data', direcao: 'desc' },
  filtros: { busca: '', situacao: 'todas', periodo: '30-dias' },
};

const pagina = (itens: Pedido[] = PEDIDOS, total = 1248): PaginaDe<Pedido> => ({ itens, total });
const EM_BREVE = 'Funcionalidade em breve.';

interface Adiada<T> {
  promessa: Promise<T>;
  resolver: (valor: T) => void;
  rejeitar: (erro: unknown) => void;
}

function adiada<T>(): Adiada<T> {
  let resolver!: (valor: T) => void;
  let rejeitar!: (erro: unknown) => void;
  const promessa = new Promise<T>((ok, falha) => {
    resolver = ok;
    rejeitar = falha;
  });
  return { promessa, resolver, rejeitar };
}

function dubles() {
  return {
    listar: vi.fn<(c: ConsultaPedidos) => Promise<PaginaDe<Pedido>>>(() =>
      Promise.resolve(pagina()),
    ),
    cancelar: vi.fn<(n: number[]) => Promise<number[]>>((numeros) => Promise.resolve(numeros)),
    mostrar: vi.fn<AvisoService['mostrar']>(),
  };
}

type Dubles = ReturnType<typeof dubles>;

function provedores({ listar, cancelar, mostrar }: Dubles) {
  return [
    ...provedoresDeTeste(),
    { provide: PedidosService, useValue: { listar, cancelar } },
    { provide: AvisoService, useValue: { mostrar } },
  ];
}

async function criar(opcoes: { dubles?: Dubles; busca?: string } = {}) {
  const duble = opcoes.dubles ?? dubles();
  TestBed.configureTestingModule({ providers: [...provedores(duble), provideRouter([])] });
  const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const fixture = TestBed.createComponent(TelaPedidos);
  if (opcoes.busca !== undefined) {
    fixture.componentRef.setInput('busca', opcoes.busca);
  }
  const raiz = fixture.nativeElement as HTMLElement;
  await fixture.whenStable();

  const loader = TestbedHarnessEnvironment.loader(fixture);
  const documento = TestbedHarnessEnvironment.documentRootLoader(fixture);
  const estabilizar = async () => {
    await new Promise((resolver) => setTimeout(resolver));
    await fixture.whenStable();
  };
  const botao = (texto: string | RegExp) =>
    loader.getHarness(MatButtonHarness.with({ text: texto }));
  const clicar = async (texto: string) => {
    await (await botao(texto)).click();
    await estabilizar();
  };
  const barra = () =>
    fixture.debugElement.query(By.directive(BarraFiltrosPedidos))
      .componentInstance as BarraFiltrosPedidos;
  const tabela = () =>
    fixture.debugElement.query(By.directive(TabelaPedidos)).componentInstance as TabelaPedidos;
  const emitirFiltros = async (filtros: Partial<FiltrosPedidos>) => {
    barra().filtrosAlterados.emit({ ...FILTROS_PEDIDOS_PADRAO, ...filtros });
    await estabilizar();
  };
  const selecionar = async (...indices: number[]) => {
    const caixas = await loader.getAllHarnesses(
      MatCheckboxHarness.with({ ancestor: 'td.mat-mdc-cell' }),
    );
    for (const indice of indices) {
      await caixas[indice].toggle();
    }
    await estabilizar();
  };
  const textoSelecao = () =>
    raiz.querySelector('app-barra-selecao [aria-live]')?.textContent?.trim() ?? null;
  const subtitulo = () => {
    const texto = raiz.querySelector('app-cabecalho-pagina p')?.textContent;
    return texto ? normalizarTexto(texto).trim() : null;
  };
  const linhas = async () => {
    const tabelaHarness = await loader.getHarness(MatTableHarness);
    const todas = await tabelaHarness.getRows();
    return Promise.all(todas.map((linha) => linha.getCellTextByColumnName()));
  };
  const modal = () => documento.getHarnessOrNull(MatDialogHarness);
  const responderModal = async (texto: string) => {
    const dialogo = await documento.getHarness(MatDialogHarness);
    await (await dialogo.getHarness(MatButtonHarness.with({ text: texto }))).click();
    await estabilizar();
  };
  const acaoDeLinha = async (indice: number, item: string) => {
    const menus = await loader.getAllHarnesses(
      MatMenuHarness.with({ selector: '[aria-label^="Mais ações"]' }),
    );
    await menus[indice].clickItem({ text: item });
    await estabilizar();
  };
  const ultimaConsulta = () => duble.listar.mock.lastCall![0];

  return {
    ...duble,
    fixture,
    raiz,
    loader,
    documento,
    navegar,
    estabilizar,
    botao,
    clicar,
    barra,
    tabela,
    emitirFiltros,
    selecionar,
    textoSelecao,
    subtitulo,
    linhas,
    modal,
    responderModal,
    acaoDeLinha,
    ultimaConsulta,
  };
}

describe('TelaPedidos', () => {
  beforeEach(async () => {
    definirTema('claro');
    await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
  });

  afterEach(async () => {
    definirTema('claro');
    await page.viewport(1280, 800);
  });

  describe('consulta', () => {
    it('CA-01: ao abrir, consulta a primeira página com os padrões e mostra o que veio', async () => {
      const tela = await criar();

      expect(tela.listar).toHaveBeenCalledTimes(1);
      expect(tela.listar).toHaveBeenCalledWith(CONSULTA_INICIAL);
      expect((await tela.linhas()).map((l) => l['numero'])).toEqual(['#10482', '#10481', '#10480']);
      const paginador = await tela.loader.getHarness(MatPaginatorHarness);
      expect(normalizarTexto(await paginador.getRangeLabel())).toBe('Mostrando 1 a 7 de 1.248');
      expect(await paginador.getPageSize()).toBe(7);
    });

    it('CA-01 (Comportamento): as 3 colunas opcionais começam visíveis', async () => {
      const tela = await criar();

      expect(Object.keys((await tela.linhas())[0])).toEqual(
        expect.arrayContaining(['itens', 'pagamento', 'situacao']),
      );
    });

    it('CA-02: o subtítulo mostra o total e o período padrão', async () => {
      const tela = await criar();

      expect(tela.subtitulo()).toBe('1.248 pedidos nos últimos 30 dias');
    });

    it.each([
      ['7-dias', 5, '5 pedidos nos últimos 7 dias'],
      ['este-ano', 12480, '12.480 pedidos neste ano'],
      ['30-dias', 1, '1 pedido nos últimos 30 dias'],
    ] as const)(
      'CA-02 (Cabeçalho): com o período %s e total %i, o subtítulo é "%s"',
      async (periodo, total, esperado) => {
        const tela = await criar();
        tela.listar.mockResolvedValue(pagina(PEDIDOS, total));

        await tela.emitirFiltros({ periodo });

        expect(tela.subtitulo()).toBe(esperado);
      },
    );

    it('CA-02 (Cabeçalho): mostra a trilha "Operação / Pedidos" e o título "Pedidos"', async () => {
      const tela = await criar();

      expect(tela.raiz.querySelector('nav[aria-label="Trilha"]')!.textContent).toBe(
        'Operação / Pedidos',
      );
      expect(tela.raiz.querySelector('h1')!.textContent).toBe('Pedidos');
    });

    it('CA-03: com busca "bela", consulta por ela, mostra na barra e retira o parâmetro', async () => {
      const tela = await criar({ busca: 'bela' });

      expect(tela.listar).toHaveBeenCalledTimes(1);
      expect(tela.ultimaConsulta().filtros).toEqual({ ...FILTROS_PEDIDOS_PADRAO, busca: 'bela' });
      expect(tela.raiz.querySelector<HTMLInputElement>('input[type="search"]')!.value).toBe('bela');
      expect(tela.navegar).toHaveBeenCalledWith(
        [],
        expect.objectContaining({
          queryParams: { busca: null },
          queryParamsHandling: 'merge',
          replaceUrl: true,
        }),
      );
    });

    it('CA-03: busca que muda volta à página 0, mantém os outros filtros e limpa a seleção', async () => {
      const tela = await criar();
      await tela.emitirFiltros({ periodo: '7-dias' });
      tela.tabela().paginaAlterada.emit({ pagina: 2, tamanho: 25 });
      await tela.estabilizar();
      await tela.selecionar(0);

      tela.fixture.componentRef.setInput('busca', 'serra');
      await tela.estabilizar();

      expect(tela.ultimaConsulta()).toEqual({
        ...CONSULTA_INICIAL,
        tamanho: 25,
        filtros: { busca: 'serra', situacao: 'todas', periodo: '7-dias' },
      });
      expect(tela.textoSelecao()).toBeNull();
    });

    it.each([undefined, ''])(
      'CA-03: com busca %o, os filtros atuais não mudam e a URL não é tocada',
      async (busca) => {
        const tela = await criar({ busca: 'serra' });
        await tela.emitirFiltros({ busca: 'lago' });
        const chamadas = tela.listar.mock.calls.length;
        tela.navegar.mockClear();

        tela.fixture.componentRef.setInput('busca', busca);
        await tela.estabilizar();

        expect(tela.listar).toHaveBeenCalledTimes(chamadas);
        expect(tela.ultimaConsulta().filtros.busca).toBe('lago');
        expect(tela.navegar).not.toHaveBeenCalled();
      },
    );

    it('Suposições: busca só com espaços é tratada como vazia', async () => {
      const tela = await criar({ busca: '   ' });
      await tela.emitirFiltros({ busca: 'lago' });
      const chamadas = tela.listar.mock.calls.length;

      tela.fixture.componentRef.setInput('busca', '  ');
      await tela.estabilizar();

      expect(tela.listar.mock.calls[0][0]).toEqual(CONSULTA_INICIAL);
      expect(tela.listar).toHaveBeenCalledTimes(chamadas);
      expect(tela.ultimaConsulta().filtros.busca).toBe('lago');
      expect(tela.navegar).not.toHaveBeenCalled();
    });

    it('Suposições: a busca recebida é aparada antes de virar filtro', async () => {
      const tela = await criar({ busca: '  bela  ' });

      expect(tela.ultimaConsulta().filtros.busca).toBe('bela');
      expect(tela.raiz.querySelector<HTMLInputElement>('input[type="search"]')!.value).toBe('bela');
      expect(tela.navegar).toHaveBeenCalledTimes(1);
    });

    it('CA-03: pela rota, o parâmetro sai da URL e a mesma busca funciona de novo', async () => {
      const duble = dubles();
      TestBed.configureTestingModule({
        providers: [
          ...provedores(duble),
          provideRouter([{ path: 'pedidos', component: TelaPedidos }], withComponentInputBinding()),
        ],
      });
      const rota = await RouterTestingHarness.create();
      const router = TestBed.inject(Router);
      const buscarGlobal = async () => {
        await rota.navigateByUrl('/pedidos?busca=bela');
        await vi.waitFor(() => expect(router.url).toBe('/pedidos'));
        await rota.fixture.whenStable();
      };

      await buscarGlobal();
      expect(duble.listar.mock.lastCall![0].filtros.busca).toBe('bela');
      const barra = rota.fixture.debugElement.query(By.directive(BarraFiltrosPedidos));
      (barra.componentInstance as BarraFiltrosPedidos).filtrosAlterados.emit({
        ...FILTROS_PEDIDOS_PADRAO,
      });
      await rota.fixture.whenStable();
      expect(duble.listar.mock.lastCall![0].filtros.busca).toBe('');

      await buscarGlobal();
      expect(duble.listar.mock.lastCall![0].filtros.busca).toBe('bela');
    });

    it('CA-04: novos filtros são consultados na página 0 e limpam a seleção', async () => {
      const tela = await criar();
      tela.tabela().paginaAlterada.emit({ pagina: 3, tamanho: 7 });
      await tela.estabilizar();
      await tela.selecionar(0);

      const select = await tela.loader.getHarness(
        MatSelectHarness.with({ selector: '[aria-label="Situação"]' }),
      );
      await select.clickOptions({ text: 'Entregue' });
      await tela.estabilizar();

      expect(tela.ultimaConsulta()).toEqual({
        ...CONSULTA_INICIAL,
        filtros: { ...FILTROS_PEDIDOS_PADRAO, situacao: 'entregue' },
      });
      expect(tela.textoSelecao()).toBeNull();
    });

    it('CA-05: a ordenação nova é consultada na página 0 e limpa a seleção', async () => {
      const tela = await criar();
      tela.tabela().paginaAlterada.emit({ pagina: 3, tamanho: 7 });
      await tela.estabilizar();
      await tela.selecionar(0);

      const ordenacao = await tela.loader.getHarness(MatSortHarness);
      const [total] = await ordenacao.getSortHeaders({ label: 'Total' });
      await total.click();
      await tela.estabilizar();

      expect(tela.ultimaConsulta()).toEqual({
        ...CONSULTA_INICIAL,
        ordenacao: { coluna: 'total', direcao: 'asc' },
      });
      expect(tela.textoSelecao()).toBeNull();
    });

    it('CA-05: a página e o tamanho novos são consultados e limpam a seleção', async () => {
      const tela = await criar();
      const paginador = await tela.loader.getHarness(MatPaginatorHarness);
      await tela.selecionar(0);

      await paginador.goToNextPage();
      await tela.estabilizar();
      expect(tela.ultimaConsulta()).toEqual({ ...CONSULTA_INICIAL, pagina: 1 });
      expect(tela.textoSelecao()).toBeNull();

      await tela.selecionar(0);
      await paginador.setPageSize(25);
      await tela.estabilizar();
      expect(tela.ultimaConsulta()).toEqual({ ...CONSULTA_INICIAL, tamanho: 25 });
      expect(tela.textoSelecao()).toBeNull();
    });

    it('CA-13: só o resultado da consulta mais recente é exibido', async () => {
      const tela = await criar();
      const antiga = adiada<PaginaDe<Pedido>>();
      const recente = adiada<PaginaDe<Pedido>>();
      tela.listar.mockReturnValueOnce(antiga.promessa).mockReturnValueOnce(recente.promessa);
      await tela.emitirFiltros({ busca: 'a' });
      await tela.emitirFiltros({ busca: 'ab' });

      recente.resolver(pagina([PEDIDOS[1]], 1));
      await tela.estabilizar();
      antiga.resolver(pagina([PEDIDOS[0], PEDIDOS[2]], 2));
      await tela.estabilizar();

      expect((await tela.linhas()).map((l) => l['numero'])).toEqual(['#10481']);
      expect(tela.subtitulo()).toBe('1 pedido nos últimos 30 dias');
    });

    it('CA-13: resposta antiga, mesmo com falha, não substitui a carga mais recente', async () => {
      const tela = await criar();
      const antiga = adiada<PaginaDe<Pedido>>();
      tela.listar.mockReturnValueOnce(antiga.promessa);
      await tela.emitirFiltros({ busca: 'a' });
      await tela.emitirFiltros({ busca: 'ab' });

      antiga.rejeitar({ mensagem: 'x' });
      await tela.estabilizar();

      expect(tela.tabela().estado()).toBe('pronto');
      expect((await tela.linhas()).length).toBe(3);
    });
  });

  describe('estados', () => {
    it('Estados (Carregando): tabela carregando, sem subtítulo e filtros utilizáveis', async () => {
      const duble = dubles();
      duble.listar.mockReturnValue(new Promise(() => undefined));
      const tela = await criar({ dubles: duble });

      expect(tela.tabela().estado()).toBe('carregando');
      expect(tela.raiz.querySelector('app-tabela-pedidos [aria-busy="true"]')).not.toBeNull();
      expect(tela.subtitulo()).toBeNull();
      const select = await tela.loader.getHarness(
        MatSelectHarness.with({ selector: '[aria-label="Período"]' }),
      );
      expect(await select.isDisabled()).toBe(false);
      await select.clickOptions({ text: 'Este ano' });
      await tela.estabilizar();
      expect(tela.ultimaConsulta().filtros.periodo).toBe('este-ano');
    });

    it('Estados (Vazio): sem filtro ativo, não oferece "Limpar filtros" na tabela', async () => {
      const duble = dubles();
      duble.listar.mockResolvedValue(pagina([], 0));
      const tela = await criar({ dubles: duble });

      expect(tela.raiz.querySelector('app-tabela-pedidos')!.textContent).toContain(
        'Nenhum pedido encontrado',
      );
      expect(tela.raiz.querySelector('app-tabela-pedidos app-mensagem-estado button')).toBeNull();
      expect(tela.subtitulo()).toBe('0 pedidos nos últimos 30 dias');
    });

    it.each([
      { busca: 'zzz' },
      { situacao: 'cancelado' },
      { periodo: '7-dias' },
    ] as Partial<FiltrosPedidos>[])(
      'Estados (Vazio): com o filtro %o, "Limpar filtros" da tabela volta ao padrão na página 0',
      async (filtro) => {
        const tela = await criar();
        tela.listar.mockResolvedValue(pagina([], 0));
        await tela.emitirFiltros(filtro);

        const limpar = await tela.loader.getHarness(
          MatButtonHarness.with({ ancestor: 'app-mensagem-estado', text: 'Limpar filtros' }),
        );
        await limpar.click();
        await tela.estabilizar();

        expect(tela.ultimaConsulta()).toEqual(CONSULTA_INICIAL);
        expect(tela.raiz.querySelector<HTMLInputElement>('input[type="search"]')!.value).toBe('');
      },
    );

    it('CA-12: na falha, a tabela entra em erro, sem subtítulo, e tentar de novo repete a consulta', async () => {
      const duble = dubles();
      duble.listar.mockRejectedValueOnce({ mensagem: 'detalhe interno' });
      const tela = await criar({ dubles: duble });

      expect(tela.tabela().estado()).toBe('erro');
      expect(tela.raiz.textContent).toContain('Não foi possível carregar.');
      expect(tela.raiz.textContent).not.toContain('detalhe interno');
      expect(tela.subtitulo()).toBeNull();

      await tela.clicar('Tentar de novo');

      expect(tela.listar).toHaveBeenCalledTimes(2);
      expect(tela.listar.mock.calls[1][0]).toEqual(tela.listar.mock.calls[0][0]);
      expect(tela.tabela().estado()).toBe('pronto');
      expect((await tela.linhas()).length).toBe(3);
    });
  });

  describe('seleção e cancelamento', () => {
    it('CA-06: a barra de seleção mostra a contagem e some sem seleção', async () => {
      const tela = await criar();
      expect(tela.textoSelecao()).toBeNull();

      await tela.selecionar(0, 1);
      expect(tela.textoSelecao()).toBe('2 pedidos selecionados');

      await tela.selecionar(0, 1);
      expect(tela.textoSelecao()).toBeNull();
    });

    it('CA-07: "Cancelar pedidos" abre o modal; voltar não cancela e devolve o foco', async () => {
      const tela = await criar();
      await tela.selecionar(0, 1);
      const origem = await tela.botao('Cancelar pedidos');
      await origem.focus();
      await origem.click();
      await tela.estabilizar();

      const dialogo = (await tela.modal())!;
      expect(await dialogo.getText()).toContain('Cancelar 2 pedidos?');
      expect(await dialogo.getText()).toContain(
        'Os clientes serão avisados por e-mail. Esta ação não pode ser desfeita.',
      );
      expect(
        await dialogo.getAllHarnesses(MatButtonHarness.with({ text: 'Cancelar pedidos' })),
      ).toHaveLength(1);

      await tela.responderModal('Voltar');

      expect(await tela.modal()).toBeNull();
      expect(tela.cancelar).not.toHaveBeenCalled();
      expect(tela.mostrar).not.toHaveBeenCalled();
      expect(tela.textoSelecao()).toBe('2 pedidos selecionados');
      expect(await origem.isFocused()).toBe(true);
    });

    it('CA-08: ao confirmar, cancela os 2, limpa a seleção, recarrega e avisa', async () => {
      const tela = await criar();
      tela.tabela().paginaAlterada.emit({ pagina: 2, tamanho: 7 });
      await tela.estabilizar();
      await tela.selecionar(0, 1);
      await tela.clicar('Cancelar pedidos');
      const chamadas = tela.listar.mock.calls.length;

      await tela.responderModal('Cancelar pedidos');

      expect(tela.cancelar).toHaveBeenCalledExactlyOnceWith([10482, 10481]);
      expect(tela.textoSelecao()).toBeNull();
      expect(tela.listar).toHaveBeenCalledTimes(chamadas + 1);
      expect(tela.ultimaConsulta()).toEqual({ ...CONSULTA_INICIAL, pagina: 2 });
      expect(tela.mostrar).toHaveBeenCalledExactlyOnceWith('2 pedidos cancelados.', {
        tipo: 'sucesso',
      });
    });

    it('CA-08 (Comportamento): a contagem do aviso é a devolvida pelo serviço', async () => {
      const tela = await criar();
      tela.cancelar.mockResolvedValue([10481]);
      await tela.selecionar(0, 1);
      await tela.clicar('Cancelar pedidos');

      await tela.responderModal('Cancelar pedidos');

      expect(tela.mostrar).toHaveBeenCalledExactlyOnceWith('1 pedido cancelado.', {
        tipo: 'sucesso',
      });
    });

    it('CA-09: se nada foi cancelado, o aviso neutro diz isso', async () => {
      const tela = await criar();
      tela.cancelar.mockResolvedValue([]);
      await tela.selecionar(0, 1);
      await tela.clicar('Cancelar pedidos');

      await tela.responderModal('Cancelar pedidos');

      expect(tela.mostrar).toHaveBeenCalledExactlyOnceWith('Nenhum pedido pôde ser cancelado.');
      expect(tela.textoSelecao()).toBeNull();
      expect(tela.listar).toHaveBeenCalledTimes(2);
      expect(tela.ultimaConsulta()).toEqual(CONSULTA_INICIAL);
    });

    it('CA-09: na falha, avisa o erro, mantém a seleção e não recarrega', async () => {
      const tela = await criar();
      tela.cancelar.mockRejectedValue({ mensagem: 'x' });
      await tela.selecionar(0, 1);
      await tela.clicar('Cancelar pedidos');

      await tela.responderModal('Cancelar pedidos');

      expect(tela.mostrar).toHaveBeenCalledExactlyOnceWith(
        'Não foi possível cancelar os pedidos.',
        {
          tipo: 'erro',
        },
      );
      expect(tela.textoSelecao()).toBe('2 pedidos selecionados');
      expect(tela.listar).toHaveBeenCalledTimes(1);
    });

    it('CA-10: a ação de linha "Cancelar pedido" confirma no singular e cancela a linha', async () => {
      const tela = await criar();
      await tela.selecionar(0);

      await tela.acaoDeLinha(1, 'Cancelar pedido');

      const dialogo = (await tela.modal())!;
      expect(await dialogo.getText()).toContain('Cancelar 1 pedido?');
      expect(await dialogo.getText()).toContain(
        'O cliente será avisado por e-mail. Esta ação não pode ser desfeita.',
      );
      await tela.responderModal('Cancelar pedido');

      expect(tela.cancelar).toHaveBeenCalledExactlyOnceWith([10481]);
      expect(tela.mostrar).toHaveBeenCalledExactlyOnceWith('1 pedido cancelado.', {
        tipo: 'sucesso',
      });
      expect(tela.textoSelecao()).toBeNull();
    });

    it('CA-10 (Interação): voltar do modal aberto pela linha devolve o foco a "Mais ações"', async () => {
      const tela = await criar();
      const gatilho = tela.raiz.querySelector<HTMLElement>(
        '[aria-label="Mais ações do pedido 10481"]',
      )!;
      gatilho.focus();
      await userEvent.keyboard('{Enter}');
      await tela.estabilizar();
      const item = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]')).find(
        (elemento) => elemento.textContent?.trim() === 'Cancelar pedido',
      )!;
      item.focus();
      await userEvent.keyboard('{Enter}');
      await vi.waitFor(async () => expect(await tela.modal()).not.toBeNull());

      await tela.responderModal('Voltar');

      expect(tela.cancelar).not.toHaveBeenCalled();
      await vi.waitFor(() => expect(document.activeElement).toBe(gatilho));
    });

    it.each(['resolve', 'rejeita'])(
      'Suposições: com o cancelamento pendente, novos pedidos são ignorados até o serviço que %s',
      async (desfecho) => {
        const tela = await criar();
        const pendente = adiada<number[]>();
        tela.cancelar.mockReturnValueOnce(pendente.promessa);
        await tela.selecionar(0, 1);
        await tela.clicar('Cancelar pedidos');
        await tela.responderModal('Cancelar pedidos');

        await tela.clicar('Cancelar pedidos');
        expect(await tela.modal()).toBeNull();
        await tela.acaoDeLinha(2, 'Cancelar pedido');
        expect(await tela.modal()).toBeNull();
        expect(tela.cancelar).toHaveBeenCalledTimes(1);

        if (desfecho === 'resolve') {
          pendente.resolver([10482, 10481]);
        } else {
          pendente.rejeitar({ mensagem: 'x' });
        }
        await tela.estabilizar();
        await tela.acaoDeLinha(2, 'Cancelar pedido');
        await tela.responderModal('Cancelar pedido');

        expect(tela.cancelar).toHaveBeenCalledTimes(2);
        expect(tela.cancelar).toHaveBeenLastCalledWith([10480]);
      },
    );

    it('CA-17: se a página ficou vazia após cancelar, consulta a última página válida', async () => {
      const tela = await criar();
      tela.listar.mockResolvedValue(pagina([PEDIDOS[0]], 8));
      tela.tabela().paginaAlterada.emit({ pagina: 1, tamanho: 7 });
      await tela.estabilizar();
      await tela.selecionar(0);
      await tela.clicar('Cancelar pedidos');
      tela.listar.mockClear();
      tela.listar
        .mockResolvedValueOnce(pagina([], 7))
        .mockResolvedValue(pagina(PEDIDOS.slice(1), 7));

      await tela.responderModal('Cancelar pedido');

      expect(tela.listar.mock.calls.map(([c]) => c.pagina)).toEqual([1, 0]);
      expect((await tela.linhas()).map((l) => l['numero'])).toEqual(['#10481', '#10480']);
      expect(tela.tabela().pagina()).toBe(0);
    });

    it('CA-17: com total 0 após cancelar, mostra o vazio sem nova consulta', async () => {
      const tela = await criar();
      await tela.selecionar(0);
      await tela.clicar('Cancelar pedidos');
      tela.listar.mockClear();
      tela.listar.mockResolvedValue(pagina([], 0));

      await tela.responderModal('Cancelar pedido');

      expect(tela.listar).toHaveBeenCalledTimes(1);
      expect(tela.subtitulo()).toBe('0 pedidos nos últimos 30 dias');
    });
  });

  describe('última página válida', () => {
    it('Suposições: fora do cancelamento, uma página vazia não dispara nova consulta', async () => {
      const tela = await criar();
      tela.listar.mockClear();
      tela.listar.mockResolvedValue(pagina([], 7));

      tela.tabela().paginaAlterada.emit({ pagina: 1, tamanho: 7 });
      await tela.estabilizar();

      expect(tela.listar).toHaveBeenCalledTimes(1);
      expect(tela.tabela().pagina()).toBe(1);
    });
  });

  describe('ações e colunas', () => {
    it('CA-11: "Importar planilha" mostra o aviso de em breve', async () => {
      const tela = await criar();

      await tela.clicar('Importar planilha');

      expect(tela.mostrar).toHaveBeenCalledExactlyOnceWith(EM_BREVE);
    });

    it.each(['Imprimir etiquetas', 'Marcar como enviado'])(
      'CA-11: "%s" mostra o aviso de em breve e mantém a seleção',
      async (acao) => {
        const tela = await criar();
        await tela.selecionar(0);

        await tela.clicar(acao);

        expect(tela.mostrar).toHaveBeenCalledExactlyOnceWith(EM_BREVE);
        expect(tela.textoSelecao()).toBe('1 pedido selecionado');
        expect(tela.cancelar).not.toHaveBeenCalled();
      },
    );

    it('CA-11: a ação de linha "Imprimir etiqueta" mostra o aviso de em breve, sem modal', async () => {
      const tela = await criar();

      await tela.acaoDeLinha(0, 'Imprimir etiqueta');

      expect(tela.mostrar).toHaveBeenCalledExactlyOnceWith(EM_BREVE);
      expect(await tela.modal()).toBeNull();
    });

    it('CA-14: colunas alteradas chegam à tabela, sem nova consulta nem perda da seleção', async () => {
      const tela = await criar();
      await tela.selecionar(0);

      tela.barra().colunasAlteradas.emit(['pagamento']);
      await tela.estabilizar();

      const colunas = Object.keys((await tela.linhas())[0]);
      expect(colunas).toContain('pagamento');
      expect(colunas).not.toContain('itens');
      expect(colunas).not.toContain('situacao');
      expect(tela.barra().colunasVisiveis()).toEqual(['pagamento']);
      expect(tela.listar).toHaveBeenCalledTimes(1);
      expect(tela.textoSelecao()).toBe('1 pedido selecionado');
    });

    it('CA-15: "+ Novo pedido" é um link para /pedidos/novo', async () => {
      const tela = await criar();

      const link = tela.raiz.querySelector('a[href="/pedidos/novo"]')!;

      expect(link.textContent?.trim()).toBe('+ Novo pedido');
    });
  });

  describe('acessibilidade e layout', () => {
    it('Interação: a ordem de foco vai do cabeçalho ao paginador', async () => {
      const tela = await criar();
      await tela.selecionar(0);
      const regioes = [
        'app-cabecalho-pagina',
        'app-barra-filtros-pedidos',
        'app-barra-selecao',
        'table',
        'mat-paginator',
      ];
      const visitadas: string[] = [];
      (await tela.botao('Importar planilha')).focus();
      await tela.estabilizar();

      for (let passo = 0; passo < 60; passo++) {
        const atual = document.activeElement!;
        if (!tela.raiz.contains(atual)) {
          break;
        }
        const regiao = regioes.find((seletor) => atual.closest(seletor))!;
        if (visitadas.at(-1) !== regiao) {
          visitadas.push(regiao);
        }
        await userEvent.tab();
      }

      expect(visitadas).toEqual(regioes);
    });

    it('Responsividade: em tela estreita só a tabela rola na horizontal', async () => {
      await page.viewport(375, 800);
      const tela = await criar();
      await tela.selecionar(0);
      const cartao = tela.raiz.querySelector('mat-card')!;
      const rolagem = tela.raiz.querySelector('table')!.parentElement!;
      const limite = cartao.getBoundingClientRect().right;

      expect(rolagem.scrollWidth).toBeGreaterThan(rolagem.clientWidth);
      expect(cartao.scrollWidth).toBeLessThanOrEqual(cartao.clientWidth);
      const controles = tela.raiz.querySelectorAll(
        'app-barra-filtros-pedidos :is(mat-form-field, button), app-barra-selecao button',
      );
      for (const controle of controles) {
        expect(controle.getBoundingClientRect().right).toBeLessThanOrEqual(limite);
      }
    });

    it('Comportamento (cartão): o cartão não tem padding e o conteúdo respeita os cantos arredondados', async () => {
      const tela = await criar();
      const cartao = tela.raiz.querySelector('mat-card')!;
      cartao.scrollIntoView({ block: 'end' });
      const caixa = cartao.getBoundingClientRect();

      expect(getComputedStyle(cartao).padding).toBe('0px');
      // O pixel do canto fica fora da curva: nenhum filho pode pintar ali.
      const noCanto = document.elementFromPoint(caixa.left + 1.5, caixa.bottom - 1.5);
      expect(noCanto === null || !cartao.contains(noCanto)).toBe(true);
    });
  });

  describe.each(['claro', 'escuro'] as TemaDeTeste[])('cores no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);

    it('COR: CA-16 fundo e borda do cartão', async () => {
      definirTema(tema);
      const tela = await criar();
      const cartao = tela.raiz.querySelector('mat-card')!;

      expect(corDe(cartao, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(cartao, 'border-top-color')).toBe(cor('--cor-borda'));
    });

    it('COR: (Interação) botões do cabeçalho com contorno de foco e camada de estado sem cor', async () => {
      definirTema(tema);
      const tela = await criar();
      const botao = Array.from(tela.raiz.querySelectorAll('button')).find(
        (b) => b.textContent?.trim() === 'Importar planilha',
      )!;
      const link = tela.raiz.querySelector<HTMLElement>('a[href="/pedidos/novo"]')!;
      const camada = (alvo: Element) =>
        getComputedStyle(alvo.querySelector('.mat-mdc-button-persistent-ripple')!, '::before')
          .opacity;

      for (const alvo of [botao, link]) {
        await userEvent.hover(alvo);
        expect(camada(alvo)).toBe('0');
      }

      await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
      for (const alvo of [botao, link]) {
        await userEvent.tab();
        expect(document.activeElement).toBe(alvo);
        expect(getComputedStyle(alvo).outlineStyle).toBe('solid');
        expect(getComputedStyle(alvo).outlineWidth).toBe('2px');
        expect(corDe(alvo, 'outline-color')).toBe(cor('--cor-foco'));
        expect(camada(alvo)).toBe('0');
      }
    });

    it('COR: (Cabeçalho) "Importar planilha" é secundário, no padrão e no hover', async () => {
      definirTema(tema);
      const tela = await criar();
      const botao = Array.from(tela.raiz.querySelectorAll('button')).find(
        (b) => b.textContent?.trim() === 'Importar planilha',
      )!;

      expect(corDe(botao, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(botao, 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(botao, 'color')).toBe(cor('--cor-texto'));

      await userEvent.hover(botao);
      expect(corDe(botao, 'border-top-color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(botao, 'color')).toBe(cor('--cor-primaria-texto'));
    });

    it('COR: (Cabeçalho) "+ Novo pedido" é primário, no padrão e no hover', async () => {
      definirTema(tema);
      const tela = await criar();
      const link = tela.raiz.querySelector('a[href="/pedidos/novo"]')!;

      expect(corDe(link, 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(link, 'color')).toBe(cor('--cor-texto-sobre-primaria'));

      await userEvent.hover(link);
      expect(corDe(link, 'background-color')).toBe(cor('--cor-primaria-escura'));
      expect(corDe(link, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    });
  });
});
