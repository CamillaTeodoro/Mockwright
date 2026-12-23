import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import {
  ColunaOpcionalPedido,
  ColunaOrdenavelPedido,
  EstadoCarga,
  OrdenacaoPedidos,
  Pedido,
  ROTULOS_SITUACAO_PEDIDO,
  RotuloSituacaoPedido,
} from '../../../core/modelos';
import { Etiqueta } from '../../../shared/ui/etiqueta/etiqueta';
import { MensagemEstado } from '../../../shared/ui/mensagem-estado/mensagem-estado';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { AcaoLinhaPedido, MudancaPaginaPedidos } from './eventos-tabela-pedidos';

/** Linha do corpo: um pedido ou, durante a carga, o índice de um espaço reservado. */
type Linha = Pedido | number;

const COLUNAS_OPCIONAIS: readonly ColunaOpcionalPedido[] = ['itens', 'pagamento', 'situacao'];
const MAXIMO_LINHAS_CARREGANDO = 10;

/** Uma página de pedidos: seleção, ordenação, ações por linha e paginação. Não busca dados. */
@Component({
  selector: 'app-tabela-pedidos',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    Etiqueta,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    MatMenuModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    MensagemEstado,
    RouterLink,
    Skeleton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tabela-pedidos.html',
  styleUrl: './tabela-pedidos.scss',
})
export class TabelaPedidos {
  readonly pedidos = input.required<Pedido[]>();
  readonly total = input.required<number>();
  readonly pagina = input.required<number>();
  readonly tamanho = input.required<number>();
  readonly ordenacao = input.required<OrdenacaoPedidos>();
  readonly estado = input.required<EstadoCarga>();
  readonly selecionados = model<number[]>([]);
  readonly colunasVisiveis = input<ColunaOpcionalPedido[]>([...COLUNAS_OPCIONAIS]);
  readonly filtrosAtivos = input(false);

  readonly ordenacaoAlterada = output<OrdenacaoPedidos>();
  readonly paginaAlterada = output<MudancaPaginaPedidos>();
  readonly acaoLinha = output<AcaoLinhaPedido>();
  readonly tentarNovamente = output<void>();
  readonly limparFiltros = output<void>();

  protected readonly tamanhos = [7, 25, 50];
  protected readonly rotuloSelecionarTodos = $localize`Selecionar todos`;
  protected readonly rotuloTentar = $localize`Tentar de novo`;
  protected readonly rotuloLimpar = $localize`Limpar filtros`;
  protected readonly mensagemErro = $localize`Não foi possível carregar.`;
  protected readonly mensagemVazio = $localize`Nenhum pedido encontrado`;

  protected readonly colunas = computed(() => [
    'selecao',
    'numero',
    'cliente',
    'data',
    ...COLUNAS_OPCIONAIS.filter((coluna) => this.colunasVisiveis().includes(coluna)),
    'total',
    'acoes',
  ]);

  /** Pedidos exibidos: nenhum enquanto carrega ou depois de uma falha. */
  private readonly exibidos = computed(() => (this.estado() === 'pronto' ? this.pedidos() : []));

  protected readonly linhas = computed<Linha[]>(() => {
    if (this.estado() !== 'carregando') {
      return this.exibidos();
    }
    const quantidade = Math.min(this.tamanho(), MAXIMO_LINHAS_CARREGANDO);
    return Array.from({ length: quantidade }, (_, indice) => indice);
  });

  protected readonly vazio = computed(
    () => this.estado() === 'pronto' && this.pedidos().length === 0,
  );

  protected readonly semLinhas = computed(() => this.exibidos().length === 0);

  protected readonly todosSelecionados = computed(
    () => !this.semLinhas() && this.exibidos().every((p) => this.selecionado(p.numero)),
  );

  protected readonly selecaoParcial = computed(
    () => !this.todosSelecionados() && this.exibidos().some((p) => this.selecionado(p.numero)),
  );

  protected readonly ehEsqueleto = (_: number, linha: Linha): boolean => typeof linha === 'number';

  protected readonly chaveLinha = (_: number, linha: Linha): number =>
    typeof linha === 'number' ? linha : linha.numero;

  protected situacaoDe(pedido: Pedido): RotuloSituacaoPedido {
    return ROTULOS_SITUACAO_PEDIDO[pedido.situacao];
  }

  protected selecionado(numero: number): boolean {
    return this.selecionados().includes(numero);
  }

  protected selecionar(numero: number, marcado: boolean): void {
    this.selecionados.update((atual) =>
      marcado ? [...atual, numero] : atual.filter((outro) => outro !== numero),
    );
  }

  protected selecionarTodos(marcado: boolean): void {
    this.selecionados.set(marcado ? this.exibidos().map((pedido) => pedido.numero) : []);
  }

  protected rotuloSelecao(numero: number): string {
    return $localize`Selecionar pedido ${numero}:NUMERO:`;
  }

  protected rotuloAcoes(numero: number): string {
    return $localize`Mais ações do pedido ${numero}:NUMERO:`;
  }

  protected ordenar({ active, direction }: Sort): void {
    this.ordenacaoAlterada.emit({
      coluna: active as ColunaOrdenavelPedido,
      direcao: direction === 'desc' ? 'desc' : 'asc',
    });
  }

  protected paginar({ pageIndex, pageSize }: PageEvent): void {
    const pagina = pageSize === this.tamanho() ? pageIndex : 0;
    this.paginaAlterada.emit({ pagina, tamanho: pageSize });
  }

  protected encerrado(pedido: Pedido): boolean {
    return pedido.situacao === 'entregue' || pedido.situacao === 'cancelado';
  }
}
