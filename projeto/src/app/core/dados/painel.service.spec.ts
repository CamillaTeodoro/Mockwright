import { TestBed } from '@angular/core/testing';
import { CONFIG_MOCK, DATA_ATUAL } from './config';
import { PainelService } from './painel.service';
import { PedidosService } from './pedidos.service';
import { provideDadosMock } from './provide-dados-mock';

describe('PainelService (mock)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideDadosMock(),
        { provide: CONFIG_MOCK, useValue: { atrasoMs: 0, falhar: false } },
      ],
    });
  });

  const carregar = () => TestBed.inject(PainelService).carregar();

  it('CA-11: traz 4 indicadores, 12 pontos por série, 4 fatias somando 100 e 5 categorias', async () => {
    const dados = await carregar();

    expect(dados.indicadores).toHaveLength(4);
    expect(dados.faturamento.atual).toHaveLength(12);
    expect(dados.faturamento.anterior).toHaveLength(12);
    expect(dados.pedidosPorSituacao.fatias).toHaveLength(4);
    expect(dados.pedidosPorSituacao.fatias.reduce((s, f) => s + f.percentual, 0)).toBe(100);
    expect(dados.vendasPorCategoria).toHaveLength(5);
  });

  it('Regras do mock (Painel): os indicadores são os do mockup', async () => {
    const { indicadores } = await carregar();

    expect(
      indicadores.map((i) => [
        i.chave,
        i.rotulo,
        i.valor,
        i.icone,
        i.tom,
        i.variacaoTexto,
        i.variacaoDirecao,
        i.variacaoAvaliacao,
        i.variacaoComplemento,
      ]),
    ).toEqual([
      [
        'faturamento',
        'Faturamento do mês',
        'R$ 184.320',
        'bar_chart',
        'padrao',
        '12,4%',
        'sobe',
        'boa',
        'em relação a novembro',
      ],
      [
        'pedidos',
        'Pedidos',
        '1.248',
        'receipt_long',
        'padrao',
        '6,1%',
        'sobe',
        'boa',
        'em relação a novembro',
      ],
      [
        'itens-estoque',
        'Itens em estoque',
        '9.412',
        'inventory_2',
        'padrao',
        '3,8%',
        'desce',
        'ruim',
        'em relação a novembro',
      ],
      [
        'produtos-em-falta',
        'Produtos em falta',
        '17',
        'warning',
        'erro',
        '5 itens',
        'sobe',
        'ruim',
        'desde a semana passada',
      ],
    ]);
  });

  it('Regras do mock (Painel): faturamento, situações e vendas têm os valores da spec', async () => {
    const { faturamento, pedidosPorSituacao, vendasPorCategoria } = await carregar();
    const meses = 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ');

    expect([faturamento.anoAtual, faturamento.anoAnterior]).toEqual([2026, 2025]);
    expect(faturamento.atual.map((p) => p.mes)).toEqual(meses);
    expect(faturamento.anterior.map((p) => p.mes)).toEqual(meses);
    expect(faturamento.atual.map((p) => p.valor)).toEqual([
      63200, 71600, 86300, 80000, 103200, 111600, 120000, 107400, 134700, 147400, 164000, 184320,
    ]);
    expect(faturamento.anterior.map((p) => p.valor)).toEqual([
      44200, 52600, 56800, 63200, 69500, 82100, 75800, 88400, 96800, 111600, 120000, 132600,
    ]);
    expect(pedidosPorSituacao).toEqual({
      total: 1248,
      fatias: [
        { situacao: 'entregue', percentual: 58 },
        { situacao: 'em-transporte', percentual: 22 },
        { situacao: 'em-separacao', percentual: 14 },
        { situacao: 'cancelado', percentual: 6 },
      ],
    });
    expect(vendasPorCategoria.map((v) => [v.categoria, v.valor])).toEqual([
      ['Grãos', 42000],
      ['Laticínios', 31000],
      ['Limpeza', 24000],
      ['Bebidas', 48000],
      ['Outros', 11000],
    ]);
  });

  it('Regras do mock (Painel): ultimosPedidos não depende do período, mesmo em outro ano', async () => {
    TestBed.overrideProvider(DATA_ATUAL, { useValue: () => new Date(2028, 0, 1, 12, 0) });

    const { ultimosPedidos } = await carregar();

    expect(ultimosPedidos.map((p) => p.numero)).toEqual([10482, 10481, 10480, 10479, 10478]);
  });

  it('Suposições: alterar os dados do painel não altera a resposta seguinte', async () => {
    const primeira = await carregar();
    primeira.indicadores[0].valor = 'x';
    primeira.faturamento.atual[0].valor = -1;
    primeira.pedidosPorSituacao.fatias[0].percentual = -1;
    primeira.vendasPorCategoria[0].valor = -1;
    primeira.ultimosPedidos[0].total = -1;

    const segunda = await carregar();

    expect(segunda.indicadores[0].valor).toBe('R$ 184.320');
    expect(segunda.faturamento.atual[0].valor).toBe(63200);
    expect(segunda.pedidosPorSituacao.fatias[0].percentual).toBe(58);
    expect(segunda.vendasPorCategoria[0].valor).toBe(42000);
    expect(segunda.ultimosPedidos[0].total).toBe(3214.9);
  });

  it('Regras do mock (Painel): ultimosPedidos são os 5 mais recentes, inclusive os recém-criados', async () => {
    const numeros = async () => (await carregar()).ultimosPedidos.map((p) => p.numero);
    expect(await numeros()).toEqual([10482, 10481, 10480, 10479, 10478]);

    await TestBed.inject(PedidosService).criar({
      clienteId: 'c2',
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
    });

    expect(await numeros()).toEqual([10483, 10482, 10481, 10480, 10479]);
  });
});
