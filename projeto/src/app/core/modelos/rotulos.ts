import { Tom } from './comum';
import { SituacaoPedido } from './pedidos';
import { SituacaoEstoque } from './produtos';

export interface RotuloSituacaoPedido {
  rotulo: string;
  tom: Tom;
  tokenCor: '--cor-destaque' | '--cor-info' | '--cor-sucesso' | '--cor-erro'; // cor no gráfico
}

export interface RotuloSituacaoEstoque {
  rotulo: string;
  tom: Tom;
  tokenCorBarra: '--cor-sucesso' | '--cor-destaque' | null; // null: sem preenchimento
}

export const ROTULOS_SITUACAO_PEDIDO: Record<SituacaoPedido, RotuloSituacaoPedido> = {
  'em-separacao': { rotulo: $localize`Em separação`, tom: 'alerta', tokenCor: '--cor-destaque' },
  'em-transporte': { rotulo: $localize`Em transporte`, tom: 'info', tokenCor: '--cor-info' },
  entregue: { rotulo: $localize`Entregue`, tom: 'sucesso', tokenCor: '--cor-sucesso' },
  cancelado: { rotulo: $localize`Cancelado`, tom: 'erro', tokenCor: '--cor-erro' },
};

export const ROTULOS_SITUACAO_ESTOQUE: Record<SituacaoEstoque, RotuloSituacaoEstoque> = {
  'em-estoque': { rotulo: $localize`Em estoque`, tom: 'sucesso', tokenCorBarra: '--cor-sucesso' },
  'estoque-baixo': {
    rotulo: $localize`Estoque baixo`,
    tom: 'alerta',
    tokenCorBarra: '--cor-destaque',
  },
  'em-falta': { rotulo: $localize`Em falta`, tom: 'erro', tokenCorBarra: null },
};
