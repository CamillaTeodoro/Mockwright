export interface Cliente {
  id: string;
  nome: string;
}

export type FormaPagamento = 'pix' | 'boleto' | 'cartao';

export interface ItemPedido {
  sku: string;
  nome: string;
  quantidade: number;
  precoUnitario: number;
}

export interface DadosPedido {
  clienteId: string;
  email: string;
  dataEntrega: Date | null;
  desconto: number;
  pagamento: FormaPagamento;
  enviarConfirmacao: boolean;
  entregaAgendada: boolean;
  urgente: boolean;
  observacoes: string;
  anexo: File | null;
}

export interface NovoPedido extends DadosPedido {
  itens: ItemPedido[];
}
