import { TestBed } from '@angular/core/testing';
import { FILTROS_PEDIDOS_PADRAO, NovoPedido, ORDENACAO_PEDIDOS_PADRAO } from '../modelos';
import {
  AtividadesService,
  ClientesService,
  CONFIG_MOCK,
  PainelService,
  PedidosService,
  ProdutosService,
  provideDadosMock,
  SessaoService,
} from './index';

const NOVO: NovoPedido = {
  clienteId: 'c1',
  email: 'a@b.com',
  dataEntrega: null,
  desconto: 0,
  pagamento: 'pix',
  enviarConfirmacao: false,
  entregaAgendada: false,
  urgente: false,
  observacoes: '',
  anexo: null,
  itens: [{ sku: '10231', nome: 'Café', quantidade: 1, precoUnitario: 58.9 }],
};

const METODOS: [string, () => Promise<unknown>][] = [
  [
    'PedidosService.listar',
    () =>
      TestBed.inject(PedidosService).listar({
        pagina: 0,
        tamanho: 7,
        ordenacao: ORDENACAO_PEDIDOS_PADRAO,
        filtros: FILTROS_PEDIDOS_PADRAO,
      }),
  ],
  ['PedidosService.obter', () => TestBed.inject(PedidosService).obter(10482)],
  ['PedidosService.criar', () => TestBed.inject(PedidosService).criar(NOVO)],
  ['PedidosService.desfazerCriacao', () => TestBed.inject(PedidosService).desfazerCriacao(10482)],
  ['PedidosService.cancelar', () => TestBed.inject(PedidosService).cancelar([10482])],
  [
    'ProdutosService.listar',
    () => TestBed.inject(ProdutosService).listar({ pagina: 0, tamanho: 8, filtro: 'todos' }),
  ],
  ['ProdutosService.categorias', () => TestBed.inject(ProdutosService).categorias()],
  ['ProdutosService.reposicaoPendente', () => TestBed.inject(ProdutosService).reposicaoPendente()],
  ['ProdutosService.todos', () => TestBed.inject(ProdutosService).todos()],
  ['PainelService.carregar', () => TestBed.inject(PainelService).carregar()],
  ['ClientesService.listar', () => TestBed.inject(ClientesService).listar()],
  ['AtividadesService.recentes', () => TestBed.inject(AtividadesService).recentes(4)],
  ['SessaoService.entrar', () => TestBed.inject(SessaoService).entrar('a@b.com', 's')],
];

function configurar(falhar: boolean, atrasoMs: number): void {
  TestBed.configureTestingModule({
    providers: [provideDadosMock(), { provide: CONFIG_MOCK, useValue: { atrasoMs, falhar } }],
  });
}

describe('contratos de dados (mock)', () => {
  beforeEach(() => sessionStorage.removeItem('lume-sessao'));
  afterEach(() => {
    vi.useRealTimers();
    sessionStorage.removeItem('lume-sessao');
  });

  it.each(METODOS)('CA-14: com falhar, %s rejeita com ErroDados', async (_, chamar) => {
    configurar(true, 0);

    await expect(chamar()).rejects.toEqual({ mensagem: 'Falha simulada.' });

    expect(TestBed.inject(PedidosService).emSeparacao()).toBe(12);
    expect(TestBed.inject(SessaoService).usuario()).toBeNull();
    expect(sessionStorage.getItem('lume-sessao')).toBeNull();
  });

  it.each(METODOS)('CA-15: %s só resolve depois de atrasoMs', async (_, chamar) => {
    configurar(false, 400);
    vi.useFakeTimers();
    let resolvido = false;

    const promessa = chamar().then(() => (resolvido = true));
    await vi.advanceTimersByTimeAsync(399);
    expect(resolvido).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(resolvido).toBe(true);
    await promessa;
  });

  it('CA-14: a falha simulada também só chega depois de atrasoMs', async () => {
    configurar(true, 400);
    vi.useFakeTimers();
    let rejeitado = false;

    const promessa = TestBed.inject(ClientesService)
      .listar()
      .catch(() => (rejeitado = true));
    await vi.advanceTimersByTimeAsync(399);
    expect(rejeitado).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(rejeitado).toBe(true);
    await promessa;
  });
});
