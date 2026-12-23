import { startOfDay, subDays } from 'date-fns';
import {
  ColunaOrdenavelPedido,
  ConsultaPedidos,
  PaginaDe,
  Pedido,
  PeriodoPedidos,
} from '../../modelos';

const colador = new Intl.Collator('pt-BR');

const COMPARADORES: Record<ColunaOrdenavelPedido, (a: Pedido, b: Pedido) => number> = {
  numero: (a, b) => a.numero - b.numero,
  cliente: (a, b) => colador.compare(a.cliente, b.cliente),
  data: (a, b) => a.data.localeCompare(b.data),
  total: (a, b) => a.total - b.total,
};

function semAcentos(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

function noPeriodo(periodo: PeriodoPedidos, agora: Date): (pedido: Pedido) => boolean {
  if (periodo === 'este-ano') {
    return (pedido) => new Date(pedido.data).getFullYear() === agora.getFullYear();
  }
  const inicio = startOfDay(subDays(agora, periodo === '7-dias' ? 6 : 29));
  return (pedido) => new Date(pedido.data) >= inicio;
}

/** Busca, situação, período, ordenação e paginação, nesta ordem. */
export function consultarPedidos(
  pedidos: readonly Pedido[],
  { pagina, tamanho, ordenacao, filtros }: ConsultaPedidos,
  agora: Date,
): PaginaDe<Pedido> {
  const termo = semAcentos(filtros.busca.trim().replace(/^#/, ''));
  const dentroDoPeriodo = noPeriodo(filtros.periodo, agora);
  const sentido = ordenacao.direcao === 'asc' ? 1 : -1;
  const comparar = COMPARADORES[ordenacao.coluna];

  const filtrados = pedidos
    .filter(
      (pedido) =>
        String(pedido.numero).includes(termo) || semAcentos(pedido.cliente).includes(termo),
    )
    .filter((pedido) => filtros.situacao === 'todas' || pedido.situacao === filtros.situacao)
    .filter(dentroDoPeriodo)
    .sort((a, b) => sentido * comparar(a, b));

  const inicio = pagina * tamanho;
  return {
    itens: filtrados.slice(inicio, inicio + tamanho).map((pedido) => ({ ...pedido })),
    total: filtrados.length,
  };
}
