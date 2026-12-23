import { Pedido } from '../../../core/modelos';

export interface AcaoLinhaPedido {
  acao: 'imprimir-etiqueta' | 'cancelar';
  pedido: Pedido;
}

export interface MudancaPaginaPedidos {
  pagina: number; // começa em 0
  tamanho: number;
}
