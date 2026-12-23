export type SituacaoPedido = 'em-separacao' | 'em-transporte' | 'entregue' | 'cancelado';

export interface Pedido {
  numero: number; // 10482, exibido como "#10482"
  cliente: string;
  data: string; // ISO 8601, ex.: "2026-12-22T09:14:00"
  itens: number;
  pagamento: string; // "Boleto 28 dias", "Pix", "Cartão de crédito"
  situacao: SituacaoPedido;
  total: number; // em reais
}

export type ColunaOrdenavelPedido = 'numero' | 'cliente' | 'data' | 'total';

export interface OrdenacaoPedidos {
  coluna: ColunaOrdenavelPedido;
  direcao: 'asc' | 'desc';
}

export type PeriodoPedidos = '30-dias' | '7-dias' | 'este-ano';

export interface FiltrosPedidos {
  busca: string;
  situacao: SituacaoPedido | 'todas';
  periodo: PeriodoPedidos;
}

export interface ConsultaPedidos {
  pagina: number; // começa em 0
  tamanho: number;
  ordenacao: OrdenacaoPedidos;
  filtros: FiltrosPedidos;
}

export interface PaginaDe<T> {
  itens: T[];
  total: number;
}

export type ColunaOpcionalPedido = 'itens' | 'pagamento' | 'situacao';

export const FILTROS_PEDIDOS_PADRAO: FiltrosPedidos = {
  busca: '',
  situacao: 'todas',
  periodo: '30-dias',
};

export const ORDENACAO_PEDIDOS_PADRAO: OrdenacaoPedidos = { coluna: 'data', direcao: 'desc' };
