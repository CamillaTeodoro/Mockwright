import { Signal } from '@angular/core';
import { ConsultaPedidos, NovoPedido, PaginaDe, Pedido } from '../modelos';

/** Todos os métodos assíncronos rejeitam com `ErroDados`. */
export abstract class PedidosService {
  /** Contagem de pedidos `em-separacao`. */
  abstract readonly emSeparacao: Signal<number>;
  abstract listar(consulta: ConsultaPedidos): Promise<PaginaDe<Pedido>>;
  abstract obter(numero: number): Promise<Pedido | null>;
  abstract criar(novo: NovoPedido): Promise<Pedido>;
  abstract desfazerCriacao(numero: number): Promise<void>;
  /** Devolve os números efetivamente cancelados. */
  abstract cancelar(numeros: number[]): Promise<number[]>;
}
