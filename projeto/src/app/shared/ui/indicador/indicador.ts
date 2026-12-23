import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

/** Cartão de indicador: ícone, rótulo, valor em destaque e variação no período. */
@Component({
  selector: 'app-indicador',
  imports: [MatCardModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './indicador.html',
  styleUrl: './indicador.scss',
})
export class Indicador {
  readonly rotulo = input.required<string>();
  readonly valor = input.required<string>();
  readonly icone = input.required<string>();
  readonly tom = input<'padrao' | 'erro'>('padrao');
  readonly variacaoTexto = input.required<string>();
  readonly variacaoDirecao = input.required<'sobe' | 'desce'>();
  readonly variacaoAvaliacao = input.required<'boa' | 'ruim'>();
  readonly variacaoComplemento = input.required<string>();

  protected readonly seta = computed(() => (this.variacaoDirecao() === 'sobe' ? '▲' : '▼'));

  protected readonly textoLeitor = computed(() => {
    const variacao = this.variacaoTexto();
    const complemento = this.variacaoComplemento();
    return this.variacaoDirecao() === 'sobe'
      ? $localize`aumento de ${variacao}:variacao: ${complemento}:complemento:`
      : $localize`queda de ${variacao}:variacao: ${complemento}:complemento:`;
  });
}
