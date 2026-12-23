import { inject, Injectable } from '@angular/core';
import { DadosPainel, IndicadorPainel, PontoMensal } from '../../modelos';
import { CONFIG_MOCK } from '../config';
import { PainelService } from '../painel.service';
import { BancoPedidos } from './banco-pedidos';
import { responder } from './responder';

const MESES = [
  $localize`jan`,
  $localize`fev`,
  $localize`mar`,
  $localize`abr`,
  $localize`mai`,
  $localize`jun`,
  $localize`jul`,
  $localize`ago`,
  $localize`set`,
  $localize`out`,
  $localize`nov`,
  $localize`dez`,
];
const FATURAMENTO_ATUAL = [
  63200, 71600, 86300, 80000, 103200, 111600, 120000, 107400, 134700, 147400, 164000, 184320,
];
const FATURAMENTO_ANTERIOR = [
  44200, 52600, 56800, 63200, 69500, 82100, 75800, 88400, 96800, 111600, 120000, 132600,
];

const INDICADORES: readonly IndicadorPainel[] = [
  {
    chave: 'faturamento',
    rotulo: $localize`Faturamento do mês`,
    valor: 'R$ 184.320',
    icone: 'bar_chart',
    tom: 'padrao',
    variacaoTexto: '12,4%',
    variacaoDirecao: 'sobe',
    variacaoAvaliacao: 'boa',
    variacaoComplemento: $localize`em relação a novembro`,
  },
  {
    chave: 'pedidos',
    rotulo: $localize`Pedidos`,
    valor: '1.248',
    icone: 'receipt_long',
    tom: 'padrao',
    variacaoTexto: '6,1%',
    variacaoDirecao: 'sobe',
    variacaoAvaliacao: 'boa',
    variacaoComplemento: $localize`em relação a novembro`,
  },
  {
    chave: 'itens-estoque',
    rotulo: $localize`Itens em estoque`,
    valor: '9.412',
    icone: 'inventory_2',
    tom: 'padrao',
    variacaoTexto: '3,8%',
    variacaoDirecao: 'desce',
    variacaoAvaliacao: 'ruim',
    variacaoComplemento: $localize`em relação a novembro`,
  },
  {
    chave: 'produtos-em-falta',
    rotulo: $localize`Produtos em falta`,
    valor: '17',
    icone: 'warning',
    tom: 'erro',
    variacaoTexto: $localize`5 itens`,
    variacaoDirecao: 'sobe',
    variacaoAvaliacao: 'ruim',
    variacaoComplemento: $localize`desde a semana passada`,
  },
];

function serie(valores: readonly number[]): PontoMensal[] {
  return valores.map((valor, indice) => ({ mes: MESES[indice], valor }));
}

@Injectable()
export class PainelMockService extends PainelService {
  private readonly config = inject(CONFIG_MOCK);
  private readonly banco = inject(BancoPedidos);

  carregar(): Promise<DadosPainel> {
    return responder(this.config, () => ({
      indicadores: INDICADORES.map((indicador) => ({ ...indicador })),
      faturamento: {
        anoAtual: 2026,
        anoAnterior: 2025,
        atual: serie(FATURAMENTO_ATUAL),
        anterior: serie(FATURAMENTO_ANTERIOR),
      },
      pedidosPorSituacao: {
        total: 1248,
        fatias: [
          { situacao: 'entregue', percentual: 58 },
          { situacao: 'em-transporte', percentual: 22 },
          { situacao: 'em-separacao', percentual: 14 },
          { situacao: 'cancelado', percentual: 6 },
        ],
      },
      vendasPorCategoria: [
        { categoria: 'Grãos', valor: 42000 },
        { categoria: 'Laticínios', valor: 31000 },
        { categoria: 'Limpeza', valor: 24000 },
        { categoria: 'Bebidas', valor: 48000 },
        { categoria: 'Outros', valor: 11000 },
      ],
      // Sem recorte de período: os mais recentes de todos (datas ISO ordenam como texto).
      ultimosPedidos: [...this.banco.pedidos()]
        .sort((x, y) => y.data.localeCompare(x.data))
        .slice(0, 5)
        .map((pedido) => ({ ...pedido })),
    }));
  }
}
