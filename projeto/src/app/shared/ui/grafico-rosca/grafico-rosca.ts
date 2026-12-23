import { formatPercent } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  computed,
  inject,
  input,
} from '@angular/core';
import { PieChart } from 'echarts/charts';
import { GraphicComponent, TooltipComponent } from 'echarts/components';
import * as echarts from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import { TemaService } from '../../../core/tema/tema.service';
import { MensagemEstado } from '../mensagem-estado/mensagem-estado';
import { FatiaRosca, lerEstilo, montarOpcoes } from './opcoes-grafico-rosca';

echarts.use([PieChart, GraphicComponent, TooltipComponent, SVGRenderer]);

/** Distribuição percentual de um total, com o total no centro e a legenda ao lado. */
@Component({
  selector: 'app-grafico-rosca',
  imports: [MensagemEstado, NgxEchartsDirective],
  providers: [provideEchartsCore({ echarts })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './grafico-rosca.html',
  styleUrl: './grafico-rosca.scss',
})
export class GraficoRosca {
  readonly fatias = input.required<FatiaRosca[]>();
  readonly total = input.required<string>();
  readonly rotuloTotal = input.required<string>();
  readonly descricao = input.required<string>();

  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly tema = inject(TemaService).tema;
  private readonly idioma = inject(LOCALE_ID);

  protected readonly initOpts = { renderer: 'svg' as const };

  protected readonly legenda = computed(() =>
    this.fatias().map(({ rotulo, percentual, cor }) => ({
      rotulo,
      cor,
      percentual: this.formatar(percentual),
    })),
  );

  protected readonly opcoes = computed(() => {
    // Os tokens mudam com o tema: a leitura do signal refaz as opções.
    this.tema();
    return montarOpcoes(
      {
        fatias: this.fatias(),
        total: this.total(),
        rotuloTotal: this.rotuloTotal(),
        animar: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        percentual: (valor) => this.formatar(valor),
      },
      lerEstilo(this.elemento.nativeElement),
    );
  });

  private formatar(percentual: number): string {
    return formatPercent(percentual / 100, this.idioma, '1.0-1');
  }
}
