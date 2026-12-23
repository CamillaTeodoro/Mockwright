import { Produto, ReposicaoPendente } from '../../modelos';

export const CATEGORIAS: readonly string[] = ['Grãos', 'Laticínios', 'Bebidas', 'Limpeza'];

const TOTAL_PRODUTOS = 328;
const GERADOS_EM_FALTA = 16;
/** Passo ímpar: espalha os produtos em falta por todas as categorias. */
const PASSO_EM_FALTA = 19;

const CAFE: Produto = {
  sku: '10231',
  nome: 'Café torrado em grãos 1 kg',
  categoria: 'Grãos',
  preco: 58.9,
  estoque: 412,
  percentualEstoque: 82,
  situacao: 'em-estoque',
  podeRepor: true,
  imagemUrl: 'assets/produtos/cafe.svg',
};
const LEITE: Produto = {
  sku: '20417',
  nome: 'Leite integral 1 L (caixa com 12)',
  categoria: 'Laticínios',
  preco: 71.4,
  estoque: 36,
  percentualEstoque: 18,
  situacao: 'estoque-baixo',
  podeRepor: true,
  imagemUrl: 'assets/produtos/leite.svg',
};
const SUCO: Produto = {
  sku: '30882',
  nome: 'Suco de laranja integral 900 ml',
  categoria: 'Bebidas',
  preco: 14.25,
  estoque: 0,
  percentualEstoque: 0,
  situacao: 'em-falta',
  podeRepor: true,
  imagemUrl: 'assets/produtos/suco.svg',
};
const DETERGENTE: Produto = {
  sku: '40105',
  nome: 'Detergente neutro 500 ml',
  categoria: 'Limpeza',
  preco: 3.79,
  estoque: 1280,
  percentualEstoque: 64,
  situacao: 'em-estoque',
  podeRepor: false,
  imagemUrl: 'assets/produtos/detergente.svg',
};
const ACUCAR: Produto = {
  sku: '10377',
  nome: 'Açúcar cristal 5 kg',
  categoria: 'Grãos',
  preco: 21.9,
  estoque: 54,
  percentualEstoque: 27,
  situacao: 'estoque-baixo',
  podeRepor: true,
  imagemUrl: null,
};

/** Os 328 produtos, sempre iguais. */
export function gerarProdutos(): Produto[] {
  const doMockup = [CAFE, LEITE, SUCO, DETERGENTE, ACUCAR];
  const gerados = Array.from({ length: TOTAL_PRODUTOS - doMockup.length }, (_, indice): Produto => {
    const categoria = CATEGORIAS[indice % CATEGORIAS.length];
    const emFalta = indice % PASSO_EM_FALTA === 0 && indice / PASSO_EM_FALTA < GERADOS_EM_FALTA;
    return {
      sku: String(50001 + indice),
      nome: `${categoria} item ${indice + 1}`,
      categoria,
      // Em centavos, entre R$ 2,00 e R$ 120,00.
      preco: (200 + ((indice * 3571) % 11801)) / 100,
      estoque: emFalta ? 0 : 50 + ((indice * 97) % 1451),
      percentualEstoque: emFalta ? 0 : 40 + ((indice * 13) % 61),
      situacao: emFalta ? 'em-falta' : 'em-estoque',
      podeRepor: true,
      imagemUrl: null,
    };
  });
  return [...doMockup.map((produto) => ({ ...produto })), ...gerados];
}

function reposicao(
  { sku, nome, imagemUrl, estoque, percentualEstoque, situacao }: Produto,
  fornecedor: string,
  minimo: number,
  sugestaoCompra: number,
  previsao: string,
): ReposicaoPendente {
  return {
    sku,
    nome,
    imagemUrl,
    fornecedor,
    estoque,
    percentualEstoque,
    situacao,
    minimo,
    sugestaoCompra,
    previsao,
  };
}

export const REPOSICAO_PENDENTE: readonly ReposicaoPendente[] = [
  reposicao(SUCO, 'Cítricos do Vale', 120, 480, '2026-12-27'),
  reposicao(LEITE, 'Laticínios Campo Novo', 200, 600, '2026-12-24'),
  reposicao(ACUCAR, 'Usina Três Rios', 200, 300, '2026-12-29'),
];
