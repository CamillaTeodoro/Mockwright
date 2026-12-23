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
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import * as echarts from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import { TemaService } from '../../../core/tema/tema.service';
import { MensagemEstado } from '../mensagem-estado/mensagem-estado';
import { SerieMensal, lerEstilo, montarOpcoes } from './opcoes-grafico-linhas';

echarts.use([LineChart, GridComponent, TooltipComponent, SVGRenderer]);

/** Compara duas séries mensais: a atual (cheia, com área) e a anterior (tracejada). */
@Component({
  selector: 'app-grafico-linhas',
  imports: [CurrencyPipe, MensagemEstado, NgxEchartsDirective],
  providers: [provideEchartsCore({ echarts })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './grafico-linhas.html',
  styleUrl: './grafico-linhas.scss',
})
export class GraficoLinhas {
  readonly categorias = input.required<string[]>();
  readonly serieAtual = input.required<SerieMensal>();
  readonly serieAnterior = input.required<SerieMensal>();
  readonly descricao = input.required<string>();

  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly tema = inject(TemaService).tema;
  private readonly idioma = inject(LOCALE_ID);

  protected readonly initOpts = { renderer: 'svg' as const };

  protected readonly vazio = computed(
    () =>
      this.categorias().length === 0 ||
      (this.serieAtual().valores.length === 0 && this.serieAnterior().valores.length === 0),
  );

  protected readonly opcoes = computed(() => {
    // Os tokens mudam com o tema: a leitura do signal refaz as opções.
    this.tema();
    return montarOpcoes(
      {
        categorias: this.categorias(),
        atual: this.serieAtual(),
        anterior: this.serieAnterior(),
        animar: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        rotuloEixo: (valor) => this.rotuloEixo(valor),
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

  private rotuloEixo(valor: number): string {
    if (valor === 0) {
      return '0';
    }
    const milhares = formatNumber(valor / 1000, this.idioma);
    return $localize`${milhares}:milhares: mil`;
  }
}
