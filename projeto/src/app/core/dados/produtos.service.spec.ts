import { TestBed } from '@angular/core/testing';
import { FiltroProdutos, Produto } from '../modelos';
import { CONFIG_MOCK } from './config';
import { ProdutosService } from './produtos.service';
import { provideDadosMock } from './provide-dados-mock';

describe('ProdutosService (mock)', () => {
  let servico: ProdutosService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideDadosMock(),
        { provide: CONFIG_MOCK, useValue: { atrasoMs: 0, falhar: false } },
      ],
    });
    servico = TestBed.inject(ProdutosService);
  });

  const listar = (filtro: FiltroProdutos, pagina = 0, tamanho = 8) =>
    servico.listar({ filtro, pagina, tamanho });

  it('CA-09: "todos" tem total 328 e começa pelos 4 produtos do mockup', async () => {
    const pagina = await listar('todos');

    expect(pagina.total).toBe(328);
    expect(pagina.itens).toHaveLength(8);
    const linha = (p: Produto) => [
      p.sku,
      p.nome,
      p.categoria,
      p.preco,
      p.estoque,
      p.percentualEstoque,
      p.situacao,
      p.podeRepor,
      p.imagemUrl,
    ];
    expect(pagina.itens.slice(0, 5).map(linha)).toEqual([
      [
        '10231',
        'Café torrado em grãos 1 kg',
        'Grãos',
        58.9,
        412,
        82,
        'em-estoque',
        true,
        'assets/produtos/cafe.svg',
      ],
      [
        '20417',
        'Leite integral 1 L (caixa com 12)',
        'Laticínios',
        71.4,
        36,
        18,
        'estoque-baixo',
        true,
        'assets/produtos/leite.svg',
      ],
      [
        '30882',
        'Suco de laranja integral 900 ml',
        'Bebidas',
        14.25,
        0,
        0,
        'em-falta',
        true,
        'assets/produtos/suco.svg',
      ],
      [
        '40105',
        'Detergente neutro 500 ml',
        'Limpeza',
        3.79,
        1280,
        64,
        'em-estoque',
        false,
        'assets/produtos/detergente.svg',
      ],
      ['10377', 'Açúcar cristal 5 kg', 'Grãos', 21.9, 54, 27, 'estoque-baixo', true, null],
    ]);
  });

  it('Regras do mock: os 323 produtos gerados respeitam os limites e têm SKU único', async () => {
    const produtos = await servico.todos();
    const gerados = produtos.slice(5);

    expect(produtos).toHaveLength(328);
    expect(new Set(produtos.map((p) => p.sku)).size).toBe(328);
    expect(gerados.every((p) => /^\d{5}$/.test(p.sku))).toBe(true);
    const categorias = await servico.categorias();
    gerados.forEach((p, indice) => {
      expect(p.categoria).toBe(categorias[indice % 4]);
      expect(p.nome).toBe(`${p.categoria} item ${indice + 1}`);
      expect(p.preco).toBeGreaterThanOrEqual(2);
      expect(p.preco).toBeLessThanOrEqual(120);
      expect(p.imagemUrl).toBeNull();
      expect(p.podeRepor).toBe(true);
    });
    const emFalta = gerados.filter((p) => p.situacao === 'em-falta');
    expect(emFalta).toHaveLength(16);
    expect(emFalta.every((p) => p.estoque === 0 && p.percentualEstoque === 0)).toBe(true);
    const emEstoque = gerados.filter((p) => p.situacao === 'em-estoque');
    expect(emEstoque).toHaveLength(307);
    expect(
      emEstoque.every(
        (p) =>
          p.estoque >= 50 &&
          p.estoque <= 1500 &&
          p.percentualEstoque >= 40 &&
          p.percentualEstoque <= 100,
      ),
    ).toBe(true);
  });

  it('CA-09: "em-falta" tem total 17, só com produtos em falta', async () => {
    const pagina = await listar('em-falta', 0, 50);

    expect(pagina.total).toBe(17);
    expect(pagina.itens).toHaveLength(17);
    expect(pagina.itens.every((p) => p.situacao === 'em-falta')).toBe(true);
  });

  it('CA-09: "Bebidas" traz só essa categoria', async () => {
    const pagina = await listar('Bebidas', 0, 400);

    expect(pagina.total).toBeGreaterThan(1);
    expect(pagina.total).toBe(pagina.itens.length);
    expect(pagina.itens.every((p) => p.categoria === 'Bebidas')).toBe(true);
  });

  it('Regras do mock: pagina depois de filtrar; categoria desconhecida e página além do fim ficam vazias', async () => {
    const produtos = await servico.todos();

    expect((await listar('todos', 1)).itens).toEqual(produtos.slice(8, 16));
    expect((await listar('todos', 40)).itens).toHaveLength(8);
    expect(await listar('todos', 41)).toEqual({ itens: [], total: 328 });
    expect(await listar('Outros')).toEqual({ itens: [], total: 0 });
  });

  it('Regras do mock: categorias devolve as quatro, na ordem', async () => {
    expect(await servico.categorias()).toEqual(['Grãos', 'Laticínios', 'Bebidas', 'Limpeza']);
  });

  it('CA-10: reposicaoPendente devolve as 3 linhas do mockup', async () => {
    expect(await servico.reposicaoPendente()).toEqual([
      {
        sku: '30882',
        nome: 'Suco de laranja integral 900 ml',
        imagemUrl: 'assets/produtos/suco.svg',
        fornecedor: 'Cítricos do Vale',
        estoque: 0,
        percentualEstoque: 0,
        situacao: 'em-falta',
        minimo: 120,
        sugestaoCompra: 480,
        previsao: '2026-12-27',
      },
      {
        sku: '20417',
        nome: 'Leite integral 1 L (caixa com 12)',
        imagemUrl: 'assets/produtos/leite.svg',
        fornecedor: 'Laticínios Campo Novo',
        estoque: 36,
        percentualEstoque: 18,
        situacao: 'estoque-baixo',
        minimo: 200,
        sugestaoCompra: 600,
        previsao: '2026-12-24',
      },
      {
        sku: '10377',
        nome: 'Açúcar cristal 5 kg',
        imagemUrl: null,
        fornecedor: 'Usina Três Rios',
        estoque: 54,
        percentualEstoque: 27,
        situacao: 'estoque-baixo',
        minimo: 200,
        sugestaoCompra: 300,
        previsao: '2026-12-29',
      },
    ]);
  });

  it('Suposições: alterar o que foi devolvido não altera os dados do serviço', async () => {
    (await servico.todos())[0].nome = 'x';
    (await listar('todos')).itens[0].estoque = -1;
    (await servico.categorias()).pop();
    (await servico.reposicaoPendente())[0].minimo = -1;

    expect((await servico.todos())[0]).toMatchObject({
      nome: 'Café torrado em grãos 1 kg',
      estoque: 412,
    });
    expect(await servico.categorias()).toHaveLength(4);
    expect((await servico.reposicaoPendente())[0].minimo).toBe(120);
  });
});
