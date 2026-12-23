export type SituacaoEstoque = 'em-estoque' | 'estoque-baixo' | 'em-falta';

export interface Produto {
  sku: string; // "10231"
  nome: string;
  categoria: string; // "Grãos"
  preco: number;
  estoque: number; // unidades
  percentualEstoque: number; // 0 a 100, largura da barra
  situacao: SituacaoEstoque;
  podeRepor: boolean;
  imagemUrl: string | null;
}

export type FiltroProdutos = 'todos' | 'em-falta' | string; // string = nome da categoria

export interface ConsultaProdutos {
  pagina: number;
  tamanho: number;
  filtro: FiltroProdutos;
}

export interface ReposicaoPendente {
  sku: string;
  nome: string;
  imagemUrl: string | null;
  fornecedor: string;
  estoque: number;
  percentualEstoque: number;
  situacao: SituacaoEstoque;
  minimo: number;
  sugestaoCompra: number;
  previsao: string; // ISO, só data
}
