import { format } from 'date-fns';
import { Pedido, SituacaoPedido } from '../../modelos';
import { CLIENTES } from './clientes';

export const FORMATO_DATA_HORA = "yyyy-MM-dd'T'HH:mm:ss";

const TOTAL_PEDIDOS = 1248;
/** Somados ao #10482 do mockup, completam os 12 do contador. */
const GERADOS_EM_SEPARACAO = 11;
const GERADOS_EM_TRANSPORTE = 20;
const PAGAMENTOS = ['Boleto 28 dias', 'Pix', 'Cartão de crédito', 'Boleto 14 dias'];

function pedido(
  numero: number,
  cliente: string,
  data: string,
  itens: number,
  pagamento: string,
  situacao: SituacaoPedido,
  total: number,
): Pedido {
  return { numero, cliente, data, itens, pagamento, situacao, total };
}

const DO_MOCKUP: readonly Pedido[] = [
  pedido(
    10482,
    'Mercado Bela Vista',
    '2026-12-22T09:14:00',
    18,
    'Boleto 28 dias',
    'em-separacao',
    3214.9,
  ),
  pedido(10481, 'Padaria Dois Irmãos', '2026-12-22T08:40:00', 6, 'Pix', 'em-transporte', 842),
  pedido(
    10480,
    'Empório Serra Azul',
    '2026-12-21T17:02:00',
    32,
    'Cartão de crédito',
    'entregue',
    5670.35,
  ),
  pedido(10479, 'Restaurante Quintal', '2026-12-21T15:26:00', 9, 'Pix', 'cancelado', 1108.6),
  pedido(10478, 'Mercearia do Lago', '2026-12-20T11:48:00', 14, 'Boleto 14 dias', 'entregue', 2390),
  pedido(
    10477,
    'Cantina Girassol',
    '2026-12-20T10:05:00',
    21,
    'Cartão de crédito',
    'em-transporte',
    4027.15,
  ),
  pedido(10476, 'Hortifruti Boa Safra', '2026-12-19T16:33:00', 11, 'Pix', 'entregue', 1765.4),
];

function situacaoGerada(indice: number): SituacaoPedido {
  if (indice < GERADOS_EM_SEPARACAO) {
    return 'em-separacao';
  }
  if (indice < GERADOS_EM_SEPARACAO + GERADOS_EM_TRANSPORTE) {
    return 'em-transporte';
  }
  return indice % 25 === 0 ? 'cancelado' : 'entregue';
}

/** Os 1.248 pedidos, do mais recente para o mais antigo, sempre iguais. */
export function gerarPedidos(): Pedido[] {
  const inicio = new Date(2026, 10, 24, 0, 0).getTime();
  const fim = new Date(2026, 11, 19, 16, 0).getTime();
  const quantidade = TOTAL_PEDIDOS - DO_MOCKUP.length;
  const passo = (fim - inicio) / (quantidade - 1);
  const primeiroNumero = DO_MOCKUP[DO_MOCKUP.length - 1].numero - 1;

  const gerados = Array.from({ length: quantidade }, (_, indice) =>
    pedido(
      primeiroNumero - indice,
      CLIENTES[indice % CLIENTES.length].nome,
      format(new Date(fim - indice * passo), FORMATO_DATA_HORA),
      1 + ((indice * 7) % 40),
      PAGAMENTOS[indice % PAGAMENTOS.length],
      situacaoGerada(indice),
      // Em centavos, entre R$ 300,00 e R$ 6.000,00.
      (30000 + ((indice * 104729) % 570001)) / 100,
    ),
  );

  return [...DO_MOCKUP.map((item) => ({ ...item })), ...gerados];
}
