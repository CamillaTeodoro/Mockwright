import { Pedido, SituacaoPedido } from './pedidos';

export interface IndicadorPainel {
  chave: 'faturamento' | 'pedidos' | 'itens-estoque' | 'produtos-em-falta';
  rotulo: string;
  valor: string; // valor já formatado: "R$ 184.320"
  icone: string; // nome do Material Symbol
  tom: 'padrao' | 'erro'; // cor do ícone
  variacaoTexto: string; // "12,4%" ou "5 itens"
  variacaoDirecao: 'sobe' | 'desce'; // seta ▲ ou ▼
  variacaoAvaliacao: 'boa' | 'ruim'; // cor verde ou vermelha
  variacaoComplemento: string; // "em relação a novembro"
}

export interface PontoMensal {
  mes: string; // "jan" … "dez"
  valor: number;
}

export interface FaturamentoMensal {
  anoAtual: number;
  anoAnterior: number;
  atual: PontoMensal[]; // 12 pontos
  anterior: PontoMensal[]; // 12 pontos
}

export interface FatiaSituacao {
  situacao: SituacaoPedido;
  percentual: number;
}

export interface PedidosPorSituacao {
  total: number;
  fatias: FatiaSituacao[];
}

export interface VendaCategoria {
  categoria: string;
  valor: number;
}

export interface DadosPainel {
  indicadores: IndicadorPainel[];
  faturamento: FaturamentoMensal;
  pedidosPorSituacao: PedidosPorSituacao;
  vendasPorCategoria: VendaCategoria[];
  ultimosPedidos: Pedido[];
}
