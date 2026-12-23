import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  Injector,
  input,
  linkedSignal,
  output,
  untracked,
  viewChildren,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckbox, MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import {
  ColunaOpcionalPedido,
  FILTROS_PEDIDOS_PADRAO,
  FiltrosPedidos,
  PeriodoPedidos,
  ROTULOS_SITUACAO_PEDIDO,
  SituacaoPedido,
} from '../../../core/modelos';

const ESPERA_BUSCA_MS = 300;

interface Opcao<T> {
  valor: T;
  rotulo: string;
}

@Component({
  selector: 'app-barra-filtros-pedidos',
  imports: [
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './barra-filtros-pedidos.html',
  styleUrl: './barra-filtros-pedidos.scss',
})
export class BarraFiltrosPedidos {
  readonly filtros = input.required<FiltrosPedidos>();
  readonly colunasVisiveis = input.required<ColunaOpcionalPedido[]>();

  readonly filtrosAlterados = output<FiltrosPedidos>();
  readonly colunasAlteradas = output<ColunaOpcionalPedido[]>();

  protected readonly situacoes: Opcao<FiltrosPedidos['situacao']>[] = [
    { valor: 'todas', rotulo: $localize`Todas as situações` },
    ...(Object.keys(ROTULOS_SITUACAO_PEDIDO) as SituacaoPedido[]).map((valor) => ({
      valor,
      rotulo: ROTULOS_SITUACAO_PEDIDO[valor].rotulo,
    })),
  ];
  protected readonly periodos: Opcao<PeriodoPedidos>[] = [
    { valor: '30-dias', rotulo: $localize`Últimos 30 dias` },
    { valor: '7-dias', rotulo: $localize`Últimos 7 dias` },
    { valor: 'este-ano', rotulo: $localize`Este ano` },
  ];
  protected readonly colunas: Opcao<ColunaOpcionalPedido>[] = [
    { valor: 'itens', rotulo: $localize`Itens` },
    { valor: 'pagamento', rotulo: $localize`Pagamento` },
    { valor: 'situacao', rotulo: $localize`Situação` },
  ];

  protected readonly campos = new FormGroup({
    busca: new FormControl('', { nonNullable: true }),
    situacao: new FormControl<FiltrosPedidos['situacao']>('todas', { nonNullable: true }),
    periodo: new FormControl<PeriodoPedidos>('30-dias', { nonNullable: true }),
  });
  protected readonly marcadas = linkedSignal(() => this.colunasVisiveis());

  private readonly caixas = viewChildren(MatCheckbox);
  private readonly injetor = inject(Injector);
  private espera: ReturnType<typeof setTimeout> | undefined;
  private ultimaBusca = '';

  constructor() {
    effect(() => {
      const filtros = this.filtros();
      untracked(() => this.refletir(filtros));
    });
    inject(DestroyRef).onDestroy(() => this.cancelarEspera());
  }

  protected aoDigitar(): void {
    this.cancelarEspera();
    this.espera = setTimeout(() => {
      if (this.campos.controls.busca.value.trim() !== this.ultimaBusca) {
        this.emitir();
      }
    }, ESPERA_BUSCA_MS);
  }

  /** Escolha de situação ou período: emite na hora, já com o texto digitado. */
  protected emitir(): void {
    this.cancelarEspera();
    const valores = this.campos.getRawValue();
    this.ultimaBusca = valores.busca.trim();
    this.filtrosAlterados.emit({ ...valores, busca: this.ultimaBusca });
  }

  protected limpar(): void {
    this.campos.setValue({ ...FILTROS_PEDIDOS_PADRAO });
    this.emitir();
  }

  protected aoMarcar(coluna: ColunaOpcionalPedido, marcada: boolean): void {
    const colunas = this.colunas
      .map(({ valor }) => valor)
      .filter((valor) => (valor === coluna ? marcada : this.marcadas().includes(valor)));
    this.marcadas.set(colunas);
    this.colunasAlteradas.emit(colunas);
  }

  protected focarPrimeiraCaixa(): void {
    afterNextRender(() => this.caixas()[0]?.focus(), { injector: this.injetor });
  }

  /** O mat-menu fecha com Tab; entre as caixas, o foco deve apenas avançar ou voltar. */
  protected aoTeclar(evento: KeyboardEvent, indice: number): void {
    const destino = indice + (evento.shiftKey ? -1 : 1);
    if (evento.key === 'Tab' && destino >= 0 && destino < this.colunas.length) {
      evento.stopPropagation();
    }
  }

  private refletir(filtros: FiltrosPedidos): void {
    const { busca, situacao, periodo } = this.campos.controls;
    this.ultimaBusca = filtros.busca.trim();
    // Mesmo texto, a menos de espaços nas pontas: não mexe no que está sendo digitado.
    if (busca.value.trim() !== this.ultimaBusca) {
      this.cancelarEspera();
      busca.setValue(filtros.busca);
    }
    situacao.setValue(filtros.situacao);
    periodo.setValue(filtros.periodo);
  }

  private cancelarEspera(): void {
    clearTimeout(this.espera);
  }
}
