import { formatDate, formatNumber } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { AvisoService } from '../../../core/aviso/aviso.service';
import { DATA_ATUAL, PainelService } from '../../../core/dados';
import {
  DadosPainel,
  EstadoCarga,
  PontoMensal,
  ROTULOS_SITUACAO_PEDIDO,
  RotuloSituacaoPedido,
} from '../../../core/modelos';
import { CabecalhoPagina } from '../../../shared/ui/cabecalho-pagina/cabecalho-pagina';
import { GraficoBarras } from '../../../shared/ui/grafico-barras/grafico-barras';
import { GraficoLinhas } from '../../../shared/ui/grafico-linhas/grafico-linhas';
import { GraficoRosca } from '../../../shared/ui/grafico-rosca/grafico-rosca';
import { CorFatia } from '../../../shared/ui/grafico-rosca/opcoes-grafico-rosca';
import { Indicador } from '../../../shared/ui/indicador/indicador';
import { MensagemEstado } from '../../../shared/ui/mensagem-estado/mensagem-estado';
import { SeletorSegmentado } from '../../../shared/ui/seletor-segmentado/seletor-segmentado';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { TabelaUltimosPedidos } from '../tabela-ultimos-pedidos/tabela-ultimos-pedidos';

const COR_FATIA: Record<RotuloSituacaoPedido['tokenCor'], CorFatia> = {
  '--cor-sucesso': 'sucesso',
  '--cor-info': 'info',
  '--cor-destaque': 'destaque',
  '--cor-erro': 'erro',
};

/** Conteúdo antes da primeira carga; não chega à tela, que só o lê no estado "pronto". */
const SEM_DADOS: DadosPainel = {
  indicadores: [],
  faturamento: { anoAtual: 0, anoAnterior: 0, atual: [], anterior: [] },
  pedidosPorSituacao: { total: 0, fatias: [] },
  vendasPorCategoria: [],
  ultimosPedidos: [],
};

/** Rota /painel: indicadores, gráficos e os últimos pedidos do mês. */
@Component({
  selector: 'app-tela-painel',
  imports: [
    CabecalhoPagina,
    GraficoBarras,
    GraficoLinhas,
    GraficoRosca,
    Indicador,
    MatButtonModule,
    MatCardModule,
    MensagemEstado,
    RouterLink,
    SeletorSegmentado,
    Skeleton,
    TabelaUltimosPedidos,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tela-painel.html',
  styleUrl: './tela-painel.scss',
})
export class TelaPainel {
  private readonly servico = inject(PainelService);
  private readonly aviso = inject(AvisoService);
  private readonly idioma = inject(LOCALE_ID);
  private readonly hoje = inject(DATA_ATUAL)();

  protected readonly estado = signal<EstadoCarga>('carregando');
  protected readonly dados = signal(SEM_DADOS);
  protected readonly periodo = signal('12');

  protected readonly subtitulo = this.montarSubtitulo();
  protected readonly opcoesPeriodo = [
    { valor: '6', rotulo: $localize`6 meses` },
    { valor: '12', rotulo: $localize`12 meses` },
  ];
  /** Quantos indicadores e cartões reservar enquanto os dados não chegam. */
  protected readonly indicadoresCarregando = [0, 1, 2, 3];
  protected readonly titulosCartoes = {
    faturamento: $localize`Faturamento por mês`,
    situacao: $localize`Pedidos por situação`,
    ultimos: $localize`Últimos pedidos`,
    categorias: $localize`Vendas por categoria`,
  };

  protected readonly faturamento = computed(() => {
    const { anoAtual, anoAnterior, atual, anterior } = this.dados().faturamento;
    const meses = Number(this.periodo());
    const valores = (pontos: PontoMensal[]) => pontos.slice(-meses).map((ponto) => ponto.valor);
    return {
      categorias: atual.slice(-meses).map((ponto) => ponto.mes),
      atual: { nome: String(anoAtual), valores: valores(atual) },
      anterior: { nome: String(anoAnterior), valores: valores(anterior) },
      descricao: $localize`Gráfico de linhas: faturamento mensal de ${anoAtual}:anoAtual: comparado a ${anoAnterior}:anoAnterior:`,
    };
  });

  protected readonly rosca = computed(() => {
    const { total, fatias } = this.dados().pedidosPorSituacao;
    return {
      total: formatNumber(total, this.idioma),
      fatias: fatias.map(({ situacao, percentual }) => {
        const { rotulo, tokenCor } = ROTULOS_SITUACAO_PEDIDO[situacao];
        return { rotulo, percentual, cor: COR_FATIA[tokenCor] };
      }),
    };
  });

  constructor() {
    void this.carregar();
  }

  protected async carregar(): Promise<void> {
    this.estado.set('carregando');
    try {
      this.dados.set(await this.servico.carregar());
      this.estado.set('pronto');
    } catch {
      this.estado.set('erro');
    }
  }

  protected exportar(): void {
    this.aviso.mostrar($localize`Funcionalidade em breve.`);
  }

  private montarSubtitulo(): string {
    const mes = formatDate(this.hoje, 'MMMM', this.idioma);
    const ano = this.hoje.getFullYear();
    return $localize`Resumo da operação em ${mes}:mes: de ${ano}:ano:`;
  }
}
