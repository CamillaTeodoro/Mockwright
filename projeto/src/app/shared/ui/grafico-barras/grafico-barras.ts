import { CurrencyPipe, formatCurrency, formatNumber, getCurrencySymbol } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  computed,
  inject,
  input,
} from '@angular/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import * as echarts from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import { TemaService } from '../../../core/tema/tema.service';
import { MensagemEstado } from '../mensagem-estado/mensagem-estado';
import { ValorCategoria, lerEstilo, montarOpcoes } from './opcoes-grafico-barras';

echarts.use([BarChart, GridComponent, TooltipComponent, SVGRenderer]);

/** Compara valores por categoria em barras verticais, com a maior em destaque. */
@Component({
  selector: 'app-grafico-barras',
  imports: [CurrencyPipe, MensagemEstado, NgxEchartsDirective],
  providers: [provideEchartsCore({ echarts })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './grafico-barras.html',
  styleUrl: './grafico-barras.scss',
})
export class GraficoBarras {
  readonly dados = input.required<ValorCategoria[]>();
  readonly descricao = input.required<string>();

  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly tema = inject(TemaService).tema;
  private readonly idioma = inject(LOCALE_ID);

  protected readonly initOpts = { renderer: 'svg' as const };

  protected readonly opcoes = computed(() => {
    // Os tokens mudam com o tema: a leitura do signal refaz as opções.
    this.tema();
    return montarOpcoes(
      {
        dados: this.dados(),
        animar: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        rotuloValor: (valor) => this.rotuloValor(valor),
        moeda: (valor) =>
          formatCurrency(
            valor,
            this.idioma,
            getCurrencySymbol('BRL', 'narrow', this.idioma),
            'BRL',
            '1.0-0',
          ),
      },
      lerEstilo(this.elemento.nativeElement),
    );
  });

  private rotuloValor(valor: number): string {
    if (valor < 1000) {
      return formatNumber(valor, this.idioma, '1.0-0');
    }
    const milhares = formatNumber(valor / 1000, this.idioma, '1.0-0');
    return $localize`${milhares}:milhares: mil`;
  }
}
