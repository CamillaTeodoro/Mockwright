import { formatNumber } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  LOCALE_ID,
  signal,
  untracked,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AvisoService } from '../../../core/aviso/aviso.service';
import { PedidosService } from '../../../core/dados';
import {
  ColunaOpcionalPedido,
  ConsultaPedidos,
  EstadoCarga,
  FILTROS_PEDIDOS_PADRAO,
  FiltrosPedidos,
  OrdenacaoPedidos,
  ORDENACAO_PEDIDOS_PADRAO,
  Pedido,
  PeriodoPedidos,
} from '../../../core/modelos';
import { CabecalhoPagina } from '../../../shared/ui/cabecalho-pagina/cabecalho-pagina';
import { abrirModalConfirmacao } from '../../../shared/ui/modal-confirmacao/abrir-modal-confirmacao';
import { BarraFiltrosPedidos } from '../barra-filtros-pedidos/barra-filtros-pedidos';
import { BarraSelecao } from '../barra-selecao/barra-selecao';
import { AcaoLinhaPedido, MudancaPaginaPedidos } from '../tabela-pedidos/eventos-tabela-pedidos';
import { TabelaPedidos } from '../tabela-pedidos/tabela-pedidos';

/** Lista de pedidos: a consulta vai para o serviço; a tela guarda o estado e trata as ações. */
@Component({
  selector: 'app-tela-pedidos',
  imports: [
    BarraFiltrosPedidos,
    BarraSelecao,
    CabecalhoPagina,
    MatButtonModule,
    MatCardModule,
    RouterLink,
    TabelaPedidos,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tela-pedidos.html',
  styleUrl: './tela-pedidos.scss',
})
export class TelaPedidos {
  /** Parâmetro de consulta `?busca=`, vindo da busca global. */
  readonly busca = input<string | undefined>();

  private readonly servico = inject(PedidosService);
  private readonly aviso = inject(AvisoService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);
  private readonly locale = inject(LOCALE_ID);

  protected readonly consulta = signal<ConsultaPedidos>({
    pagina: 0,
    tamanho: 7,
    ordenacao: ORDENACAO_PEDIDOS_PADRAO,
    filtros: FILTROS_PEDIDOS_PADRAO,
  });
  protected readonly colunasVisiveis = signal<ColunaOpcionalPedido[]>([
    'itens',
    'pagamento',
    'situacao',
  ]);
  protected readonly selecionados = signal<number[]>([]);
  protected readonly estado = signal<EstadoCarga>('carregando');
  protected readonly pedidos = signal<Pedido[]>([]);
  protected readonly total = signal(0);

  protected readonly trilha = [$localize`Operação`, $localize`Pedidos`];
  protected readonly titulo = $localize`Pedidos`;

  protected readonly subtitulo = computed(() =>
    this.estado() === 'pronto'
      ? this.textoSubtitulo(this.total(), this.consulta().filtros.periodo)
      : null,
  );

  protected readonly filtrosAtivos = computed(() => {
    const { busca, situacao, periodo } = this.consulta().filtros;
    return (
      busca !== FILTROS_PEDIDOS_PADRAO.busca ||
      situacao !== FILTROS_PEDIDOS_PADRAO.situacao ||
      periodo !== FILTROS_PEDIDOS_PADRAO.periodo
    );
  });

  /** Ordem da chamada mais recente de `listar`: respostas de chamadas anteriores são ignoradas. */
  private ultimaChamada = 0;
  private cancelamentoPendente = false;

  constructor() {
    // Antes da consulta: ao abrir com `?busca=`, a primeira chamada já leva o texto.
    effect(() => {
      const busca = this.busca()?.trim();
      if (busca) {
        untracked(() => this.aplicarBusca(busca));
      }
    });
    effect(() => {
      const consulta = this.consulta();
      untracked(() => void this.carregar(consulta));
    });
  }

  protected filtrar(filtros: FiltrosPedidos): void {
    this.alterarConsulta({ filtros, pagina: 0 });
  }

  protected limparFiltros(): void {
    this.filtrar({ ...FILTROS_PEDIDOS_PADRAO });
  }

  protected ordenar(ordenacao: OrdenacaoPedidos): void {
    this.alterarConsulta({ ordenacao, pagina: 0 });
  }

  protected paginar(mudanca: MudancaPaginaPedidos): void {
    this.alterarConsulta(mudanca);
  }

  protected tentarNovamente(): void {
    void this.carregar(this.consulta());
  }

  protected emBreve(): void {
    this.aviso.mostrar($localize`Funcionalidade em breve.`);
  }

  protected agirNaLinha({ acao, pedido }: AcaoLinhaPedido): void {
    if (acao === 'imprimir-etiqueta') {
      this.emBreve();
      return;
    }
    // O item do menu some ao fechar: o diálogo só abre depois que o foco voltar ao botão
    // "Mais ações", para que seja devolvido a ele.
    setTimeout(() => void this.cancelar([pedido.numero]));
  }

  protected async cancelar(numeros: number[]): Promise<void> {
    if (this.cancelamentoPendente) {
      return;
    }
    const confirmado = await abrirModalConfirmacao(this.dialog, this.dadosModal(numeros.length));
    if (!confirmado) {
      return;
    }
    let cancelados: number[];
    this.cancelamentoPendente = true;
    try {
      cancelados = await this.servico.cancelar(numeros);
    } catch {
      this.aviso.mostrar($localize`Não foi possível cancelar os pedidos.`, { tipo: 'erro' });
      return;
    } finally {
      this.cancelamentoPendente = false;
    }
    this.selecionados.set([]);
    void this.carregar(this.consulta(), true);
    this.avisarCancelamento(cancelados.length);
  }

  private aplicarBusca(busca: string): void {
    this.filtrar({ ...this.consulta().filtros, busca });
    void this.router.navigate([], {
      relativeTo: this.rota,
      queryParams: { busca: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private alterarConsulta(mudanca: Partial<ConsultaPedidos>): void {
    this.consulta.update((atual) => ({ ...atual, ...mudanca }));
    this.selecionados.set([]);
  }

  /** `ajustarPagina`: se a página ficou além do fim, refaz a consulta na última válida. */
  private async carregar(consulta: ConsultaPedidos, ajustarPagina = false): Promise<void> {
    const chamada = ++this.ultimaChamada;
    this.estado.set('carregando');
    try {
      const { itens, total } = await this.servico.listar(consulta);
      if (chamada !== this.ultimaChamada) {
        return;
      }
      const ultimaPagina = Math.ceil(total / consulta.tamanho) - 1;
      if (ajustarPagina && itens.length === 0 && total > 0 && ultimaPagina < consulta.pagina) {
        this.alterarConsulta({ pagina: ultimaPagina });
        return;
      }
      this.pedidos.set(itens);
      this.total.set(total);
      this.estado.set('pronto');
    } catch {
      if (chamada === this.ultimaChamada) {
        this.estado.set('erro');
      }
    }
  }

  private textoSubtitulo(total: number, periodo: PeriodoPedidos): string {
    const contagem =
      total === 1
        ? $localize`1 pedido`
        : $localize`${formatNumber(total, this.locale)}:total: pedidos`;
    switch (periodo) {
      case '30-dias':
        return $localize`${contagem}:contagem: nos últimos 30 dias`;
      case '7-dias':
        return $localize`${contagem}:contagem: nos últimos 7 dias`;
      case 'este-ano':
        return $localize`${contagem}:contagem: neste ano`;
    }
  }

  private dadosModal(quantidade: number) {
    if (quantidade === 1) {
      return {
        titulo: $localize`Cancelar 1 pedido?`,
        mensagem: $localize`O cliente será avisado por e-mail. Esta ação não pode ser desfeita.`,
        rotuloConfirmar: $localize`Cancelar pedido`,
      };
    }
    const n = formatNumber(quantidade, this.locale);
    return {
      titulo: $localize`Cancelar ${n}:quantidade: pedidos?`,
      mensagem: $localize`Os clientes serão avisados por e-mail. Esta ação não pode ser desfeita.`,
      rotuloConfirmar: $localize`Cancelar pedidos`,
    };
  }

  private avisarCancelamento(quantidade: number): void {
    if (quantidade === 0) {
      this.aviso.mostrar($localize`Nenhum pedido pôde ser cancelado.`);
      return;
    }
    const mensagem =
      quantidade === 1
        ? $localize`1 pedido cancelado.`
        : $localize`${formatNumber(quantidade, this.locale)}:quantidade: pedidos cancelados.`;
    this.aviso.mostrar(mensagem, { tipo: 'sucesso' });
  }
}
