import { computed, inject, Injectable } from '@angular/core';
import { format } from 'date-fns';
import {
  ConsultaPedidos,
  ErroDados,
  FormaPagamento,
  NovoPedido,
  PaginaDe,
  Pedido,
} from '../../modelos';
import { CONFIG_MOCK, DATA_ATUAL } from '../config';
import { PedidosService } from '../pedidos.service';
import { BancoPedidos } from './banco-pedidos';
import { CLIENTES } from './clientes';
import { consultarPedidos } from './consulta-pedidos';
import { responder } from './responder';
import { FORMATO_DATA_HORA } from './semente-pedidos';

const PAGAMENTOS: Record<FormaPagamento, string> = {
  pix: 'Pix',
  boleto: 'Boleto',
  cartao: 'Cartão de crédito',
};

/** Calculado em centavos, para o arredondamento a 2 casas ser exato. */
function totalComDesconto({ itens, desconto }: NovoPedido): number {
  const subtotal = itens.reduce(
    (soma, item) => soma + item.quantidade * Math.round(item.precoUnitario * 100),
    0,
  );
  return Math.round((subtotal * (100 - desconto)) / 100) / 100;
}

@Injectable()
export class PedidosMockService extends PedidosService {
  private readonly config = inject(CONFIG_MOCK);
  private readonly agora = inject(DATA_ATUAL);
  private readonly banco = inject(BancoPedidos);

  readonly emSeparacao = computed(
    () => this.banco.pedidos().filter((pedido) => pedido.situacao === 'em-separacao').length,
  );

  listar(consulta: ConsultaPedidos): Promise<PaginaDe<Pedido>> {
    return responder(this.config, () =>
      consultarPedidos(this.banco.pedidos(), consulta, this.agora()),
    );
  }

  obter(numero: number): Promise<Pedido | null> {
    return responder(this.config, () => {
      const pedido = this.banco.pedidos().find((item) => item.numero === numero);
      return pedido ? { ...pedido } : null;
    });
  }

  criar(novo: NovoPedido): Promise<Pedido> {
    return responder(this.config, () => {
      const cliente = CLIENTES.find((item) => item.id === novo.clienteId);
      if (!cliente) {
        throw { mensagem: $localize`Cliente não encontrado.` } satisfies ErroDados;
      }
      const pedidos = this.banco.pedidos();
      const pedido: Pedido = {
        numero: Math.max(...pedidos.map((item) => item.numero)) + 1,
        cliente: cliente.nome,
        data: format(this.agora(), FORMATO_DATA_HORA),
        itens: novo.itens.reduce((soma, item) => soma + item.quantidade, 0),
        pagamento: PAGAMENTOS[novo.pagamento],
        situacao: 'em-separacao',
        total: totalComDesconto(novo),
      };
      this.banco.substituir([pedido, ...pedidos]);
      return { ...pedido };
    });
  }

  desfazerCriacao(numero: number): Promise<void> {
    return responder(this.config, () => {
      const pedidos = this.banco.pedidos();
      const restantes = pedidos.filter((item) => item.numero !== numero);
      if (restantes.length === pedidos.length) {
        throw { mensagem: $localize`Pedido não encontrado.` } satisfies ErroDados;
      }
      this.banco.substituir(restantes);
    });
  }

  cancelar(numeros: number[]): Promise<number[]> {
    return responder(this.config, () => {
      const pedidos = this.banco.pedidos();
      const cancelados = [...new Set(numeros)].filter((numero) =>
        pedidos.some(
          (item) =>
            item.numero === numero &&
            (item.situacao === 'em-separacao' || item.situacao === 'em-transporte'),
        ),
      );
      this.banco.substituir(
        pedidos.map((item) =>
          cancelados.includes(item.numero) ? { ...item, situacao: 'cancelado' } : item,
        ),
      );
      return cancelados;
    });
  }
}
