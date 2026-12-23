import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Espaço reservado, no formato do conteúdo que está carregando. */
@Component({
  selector: 'app-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './skeleton.html',
  styleUrl: './skeleton.scss',
  host: {
    'aria-hidden': 'true',
    '[attr.data-forma]': 'forma()',
    '[style.width]': 'largura()',
  },
})
export class Skeleton {
  readonly forma = input<'linha' | 'bloco' | 'circulo'>('linha');
  readonly largura = input('100%');
  readonly altura = input<string | null>(null);
  readonly quantidade = input(1);

  // Array.from trata quantidade zero, negativa ou NaN como nenhum bloco e trunca fracionários.
  protected readonly blocos = computed(() =>
    Array.from({ length: this.quantidade() }, (_, indice) => indice),
  );
}
