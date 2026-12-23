import { TestBed } from '@angular/core/testing';
import {
  ColunaOrdenavelPedido,
  ConsultaPedidos,
  FILTROS_PEDIDOS_PADRAO,
  FiltrosPedidos,
  NovoPedido,
  ORDENACAO_PEDIDOS_PADRAO,
  Pedido,
} from '../modelos';
import { CONFIG_MOCK, DATA_ATUAL } from './config';
import { PedidosService } from './pedidos.service';
import { provideDadosMock } from './provide-dados-mock';

function consulta(
  filtros: Partial<FiltrosPedidos> = {},
  extras: Partial<ConsultaPedidos> = {},
): ConsultaPedidos {
  return {
    pagina: 0,
    tamanho: 7,
    ordenacao: ORDENACAO_PEDIDOS_PADRAO,
    filtros: { ...FILTROS_PEDIDOS_PADRAO, ...filtros },
    ...extras,
  };
}

function novoPedido(extras: Partial<NovoPedido> = {}): NovoPedido {
  return {
    clienteId: 'c1',
    email: 'compras@belavista.com.br',
    dataEntrega: null,
    desconto: 5,
    pagamento: 'boleto',
    enviarConfirmacao: true,
    entregaAgendada: false,
    urgente: false,
    observacoes: '',
    anexo: null,
    itens: [
      { sku: '10231', nome: 'Café', quantidade: 24, precoUnitario: 58.9 },
      { sku: '40105', nome: 'Detergente', quantidade: 120, precoUnitario: 3.79 },
    ],
    ...extras,
  };
}

describe('PedidosService (mock)', () => {
  let servico: PedidosService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideDadosMock(),
        { provide: CONFIG_MOCK, useValue: { atrasoMs: 0, falhar: false } },
      ],
    });
    servico = TestBed.inject(PedidosService);
  });

  async function todos(filtros: Partial<FiltrosPedidos> = {}): Promise<Pedido[]> {
    return (await servico.listar(consulta(filtros, { tamanho: 2000 }))).itens;
  }

  it('CA-01: a primeira página padrão traz os 7 pedidos do mockup e total 1.248', async () => {
    const pagina = await servico.listar(consulta());

    const linha = (p: Pedido) => [
      p.numero,
      p.cliente,
      p.data,
      p.itens,
      p.pagamento,
      p.situacao,
      p.total,
    ];
    expect(pagina.total).toBe(1248);
    expect(pagina.itens.map(linha)).toEqual([
      [
        10482,
        'Mercado Bela Vista',
        '2026-12-22T09:14:00',
        18,
        'Boleto 28 dias',
        'em-separacao',
        3214.9,
      ],
      [10481, 'Padaria Dois Irmãos', '2026-12-22T08:40:00', 6, 'Pix', 'em-transporte', 842],
      [
        10480,
        'Empório Serra Azul',
        '2026-12-21T17:02:00',
        32,
        'Cartão de crédito',
        'entregue',
        5670.35,
      ],
      [10479, 'Restaurante Quintal', '2026-12-21T15:26:00', 9, 'Pix', 'cancelado', 1108.6],
      [10478, 'Mercearia do Lago', '2026-12-20T11:48:00', 14, 'Boleto 14 dias', 'entregue', 2390],
      [
        10477,
        'Cantina Girassol',
        '2026-12-20T10:05:00',
        21,
        'Cartão de crédito',
        'em-transporte',
        4027.15,
      ],
      [10476, 'Hortifruti Boa Safra', '2026-12-19T16:33:00', 11, 'Pix', 'entregue', 1765.4],
    ]);
  });

  it('Regras do mock: os pedidos gerados são determinísticos, decrescentes e dentro dos limites', async () => {
    const lista = await todos();
    const gerados = lista.slice(7);

    expect(gerados).toHaveLength(1241);
    expect(gerados.map((p) => p.numero)).toEqual(gerados.map((_, i) => 10475 - i));
    expect(gerados[0].data).toBe('2026-12-19T16:00:00');
    expect(gerados.at(-1)?.data).toBe('2026-11-24T00:00:00');
    expect(gerados.every((p, i) => i === 0 || p.data < gerados[i - 1].data)).toBe(true);
    expect(gerados.every((p) => p.total >= 300 && p.total <= 6000)).toBe(true);
    expect(gerados.map((p) => p.situacao)).toEqual(
      gerados.map((_, i) => {
        if (i < 11) return 'em-separacao';
        if (i < 31) return 'em-transporte';
        return i % 25 === 0 ? 'cancelado' : 'entregue';
      }),
    );
    // Rodízio de clientes e pagamentos na lista toda.
    const clientes = [
      'Mercado Bela Vista',
      'Padaria Dois Irmãos',
      'Empório Serra Azul',
      'Restaurante Quintal',
      'Mercearia do Lago',
      'Cantina Girassol',
      'Hortifruti Boa Safra',
    ];
    const pagamentos = ['Boleto 28 dias', 'Pix', 'Cartão de crédito', 'Boleto 14 dias'];
    expect(gerados.map((p) => p.cliente)).toEqual(gerados.map((_, i) => clientes[i % 7]));
    expect(gerados.map((p) => p.pagamento)).toEqual(gerados.map((_, i) => pagamentos[i % 4]));
    // Datas uniformes: 25 dias e 16 h em 1.240 intervalos (1.788,4 s, gravados sem milissegundos).
    const intervalos = gerados
      .slice(1)
      .map((p, i) => (Date.parse(gerados[i].data) - Date.parse(p.data)) / 1000);
    expect(new Set(intervalos)).toEqual(new Set([1788, 1789]));

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideDadosMock(),
        { provide: CONFIG_MOCK, useValue: { atrasoMs: 0, falhar: false } },
      ],
    });
    servico = TestBed.inject(PedidosService);
    expect(await todos()).toEqual(lista);
  });

  it('CA-02: a busca por "bela" ignora maiúsculas e devolve só clientes que a contêm', async () => {
    for (const busca of ['bela', 'BELA', 'béla']) {
      const itens = await todos({ busca });
      expect(itens.length).toBeGreaterThan(1);
      expect(itens.every((p) => p.cliente === 'Mercado Bela Vista')).toBe(true);
    }
  });

  it('CA-02: a busca sem acento encontra cliente com acento', async () => {
    const itens = await todos({ busca: 'emporio' });

    expect(itens.length).toBeGreaterThan(1);
    expect(itens.every((p) => p.cliente === 'Empório Serra Azul')).toBe(true);
  });

  it.each(['10482', '#10482'])('CA-02: a busca "%s" devolve o pedido 10482', async (busca) => {
    const pagina = await servico.listar(consulta({ busca }));

    expect(pagina.total).toBe(1);
    expect(pagina.itens[0].numero).toBe(10482);
  });

  it.each(['  #10482  ', ' 10482', 'bela '])(
    'Suposições: a busca "%s" apara os espaços antes de ignorar o "#"',
    async (busca) => {
      const pagina = await servico.listar(consulta({ busca }));

      expect(pagina.itens[0].numero).toBe(10482);
      expect(pagina.total).toBe((await servico.listar(consulta({ busca: busca.trim() }))).total);
    },
  );

  it('CA-02: a busca por parte do número usa "contém" e a sem resultado fica vazia', async () => {
    const parte = await todos({ busca: '048' });
    expect(parte.map((p) => p.numero)).toContain(10482);
    expect(parte.every((p) => String(p.numero).includes('048'))).toBe(true);

    expect(await servico.listar(consulta({ busca: 'zzz' }))).toEqual({ itens: [], total: 0 });
  });

  it('CA-03: o filtro "em-separacao" tem total 12', async () => {
    const pagina = await servico.listar(consulta({ situacao: 'em-separacao' }));

    expect(pagina.total).toBe(12);
    expect(pagina.itens.every((p) => p.situacao === 'em-separacao')).toBe(true);
    expect(servico.emSeparacao()).toBe(12);
  });

  const colunas: ColunaOrdenavelPedido[] = ['numero', 'cliente', 'data', 'total'];
  const casos = colunas.flatMap((coluna) =>
    (['asc', 'desc'] as const).map((direcao) => ({ coluna, direcao })),
  );

  it.each(casos)('CA-04: ordena por $coluna ($direcao)', async ({ coluna, direcao }) => {
    const { itens } = await servico.listar(
      consulta({}, { tamanho: 2000, ordenacao: { coluna, direcao } }),
    );
    const colador = new Intl.Collator('pt-BR');
    const comparar = (a: Pedido, b: Pedido) =>
      coluna === 'numero' || coluna === 'total'
        ? a[coluna] - b[coluna]
        : colador.compare(a[coluna], b[coluna]);
    const esperado = [...itens].sort((a, b) =>
      direcao === 'asc' ? comparar(a, b) : comparar(b, a),
    );

    expect(itens).toHaveLength(1248);
    expect(itens.map((p) => p[coluna])).toEqual(esperado.map((p) => p[coluna]));
    expect(comparar(itens[0], itens[1247]) * (direcao === 'asc' ? 1 : -1)).toBeLessThan(0);
  });

  it('Suposições: no empate da ordenação, o pedido mais recente vem primeiro', async () => {
    for (const direcao of ['asc', 'desc'] as const) {
      const { itens } = await servico.listar(
        consulta({ busca: 'bela' }, { tamanho: 2000, ordenacao: { coluna: 'cliente', direcao } }),
      );
      const datas = itens.map((p) => p.data);
      expect(datas).toEqual([...datas].sort().reverse());
    }
  });

  it('CA-05: o período "7-dias" só traz pedidos de 17/12/2026 em diante', async () => {
    const itens = await todos({ periodo: '7-dias' });
    const todosOsPedidos = await todos();

    expect(itens.length).toBeGreaterThan(7);
    expect(itens).toEqual(todosOsPedidos.filter((p) => p.data >= '2026-12-17'));
    expect(itens.length).toBeLessThan(todosOsPedidos.length);
  });

  it('Regras do mock: os períodos "30-dias" e "este-ano" incluem os 1.248 pedidos', async () => {
    for (const periodo of ['30-dias', 'este-ano'] as const) {
      expect((await servico.listar(consulta({ periodo }))).total).toBe(1248);
    }
  });

  function emOutraData(agora: Date): void {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideDadosMock(),
        { provide: CONFIG_MOCK, useValue: { atrasoMs: 0, falhar: false } },
        { provide: DATA_ATUAL, useValue: () => agora },
      ],
    });
    servico = TestBed.inject(PedidosService);
  }

  it('CA-05: o período conta a partir do início do primeiro dia', async () => {
    emOutraData(new Date(2026, 11, 25, 23, 0));
    expect((await todos({ periodo: '7-dias' })).map((p) => p.numero)).toContain(10476);

    emOutraData(new Date(2026, 11, 26, 0, 0));
    expect((await todos({ periodo: '7-dias' })).map((p) => p.numero)).not.toContain(10476);
  });

  it('Regras do mock: "30-dias" e "este-ano" excluem o que está fora do período', async () => {
    emOutraData(new Date(2027, 0, 5, 12, 0));
    const recentes = await todos({ periodo: '30-dias' });

    expect(recentes.length).toBeGreaterThan(7);
    expect(recentes.length).toBeLessThan(1248);
    expect(recentes.every((p) => p.data >= '2026-12-07')).toBe(true);
    expect(await todos({ periodo: 'este-ano' })).toEqual([]);
  });

  it('Regras do mock: busca, situação e período se combinam e o total conta o resultado', async () => {
    const pagina = await servico.listar(
      consulta({ busca: 'bela', situacao: 'em-separacao', periodo: '7-dias' }, { tamanho: 1 }),
    );

    expect(pagina.itens.map((p) => p.numero)).toEqual([10482]);
    // O 10482 e dois pedidos gerados de 19/12.
    expect(pagina.total).toBe(3);
    expect((await servico.listar(consulta({ busca: '104#82' }))).total).toBe(0);
  });

  it('Regras do mock: pagina depois de filtrar e devolve vazio além do fim', async () => {
    const segunda = await servico.listar(consulta({}, { pagina: 1 }));
    const alem = await servico.listar(consulta({}, { pagina: 500 }));
    const ultima = await servico.listar(consulta({}, { pagina: 178 }));

    expect(segunda.itens[0].numero).toBe(10475);
    expect(ultima.itens).toHaveLength(2);
    expect(alem).toEqual({ itens: [], total: 1248 });
  });

  it('Contratos: obter devolve o pedido pelo número ou null', async () => {
    expect((await servico.obter(10482))?.cliente).toBe('Mercado Bela Vista');
    expect(await servico.obter(99999)).toBeNull();
  });

  it('Suposições: alterar um pedido devolvido não altera os dados do serviço', async () => {
    const [deListar] = (await servico.listar(consulta())).itens;
    const deObter = await servico.obter(10482);
    const criado = await servico.criar(novoPedido());

    deListar.cliente = 'outro';
    deObter!.situacao = 'cancelado';
    criado.total = 0;

    expect(await servico.obter(10482)).toMatchObject({
      cliente: 'Mercado Bela Vista',
      situacao: 'em-separacao',
    });
    expect((await servico.obter(10483))?.total).toBe(1774.98);
  });

  it('CA-06: criar devolve o 10483 com desconto, soma em separação e vai para o topo', async () => {
    expect(servico.emSeparacao()).toBe(12);

    const criado = await servico.criar(novoPedido());

    expect(criado).toEqual({
      numero: 10483,
      cliente: 'Mercado Bela Vista',
      data: '2026-12-23T12:00:00',
      itens: 144,
      pagamento: 'Boleto',
      situacao: 'em-separacao',
      total: 1774.98,
    });
    expect(servico.emSeparacao()).toBe(13);
    const pagina = await servico.listar(consulta());
    expect(pagina.total).toBe(1249);
    expect(pagina.itens[0]).toEqual(criado);
  });

  it.each([
    ['pix', 'Pix'],
    ['cartao', 'Cartão de crédito'],
  ] as const)('CA-06: o pagamento %s vira "%s"', async (pagamento, rotulo) => {
    expect((await servico.criar(novoPedido({ pagamento }))).pagamento).toBe(rotulo);
  });

  it('CA-06: arredonda o total a 2 casas e numera os pedidos em sequência', async () => {
    const item = { sku: '1', nome: 'x', quantidade: 3, precoUnitario: 0.35 };

    const primeiro = await servico.criar(novoPedido({ desconto: 10, itens: [item] }));
    const segundo = await servico.criar(novoPedido({ desconto: 0, itens: [item] }));

    expect(primeiro.total).toBe(0.95);
    expect(segundo.total).toBe(1.05);
    expect([primeiro.numero, segundo.numero]).toEqual([10483, 10484]);
    expect((await servico.listar(consulta())).itens.map((p) => p.numero).slice(0, 2)).toEqual([
      10484, 10483,
    ]);
  });

  it('Suposições: criar com cliente inexistente rejeita e não grava', async () => {
    await expect(servico.criar(novoPedido({ clienteId: 'c99' }))).rejects.toEqual({
      mensagem: 'Cliente não encontrado.',
    });
    expect(servico.emSeparacao()).toBe(12);
    expect((await servico.listar(consulta())).total).toBe(1248);
  });

  it('CA-07: desfazer a criação remove o 10483 e volta a 12 em separação', async () => {
    await servico.criar(novoPedido());

    await servico.desfazerCriacao(10483);

    expect(servico.emSeparacao()).toBe(12);
    expect(await servico.obter(10483)).toBeNull();
    expect((await servico.listar(consulta())).total).toBe(1248);
  });

  it('Regras do mock: desfazer um número inexistente rejeita com ErroDados', async () => {
    await expect(servico.desfazerCriacao(10483)).rejects.toEqual({
      mensagem: 'Pedido não encontrado.',
    });
  });

  it('CA-08: cancelar [10482, 10480] devolve só o 10482, que passa a cancelado', async () => {
    expect(await servico.cancelar([10482, 10480])).toEqual([10482]);

    expect((await servico.obter(10482))?.situacao).toBe('cancelado');
    expect((await servico.obter(10480))?.situacao).toBe('entregue');
    expect(servico.emSeparacao()).toBe(11);
  });

  it('CA-08: cancela em-transporte e ignora cancelado, inexistente e repetido', async () => {
    expect(await servico.cancelar([10481, 10479, 99999, 10481])).toEqual([10481]);

    expect((await servico.obter(10481))?.situacao).toBe('cancelado');
    expect(servico.emSeparacao()).toBe(12);
    expect(await servico.cancelar([])).toEqual([]);
  });
});
