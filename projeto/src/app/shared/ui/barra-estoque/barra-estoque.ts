import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { SituacaoEstoque } from '../../../core/modelos';

/** Nível de estoque de um produto: barra colorida pela situação, seguida da quantidade. */
@Component({
  selector: 'app-barra-estoque',
  imports: [DecimalPipe, MatProgressBarModule],
  templateUrl: './barra-estoque.html',
  styleUrl: './barra-estoque.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.estoque-baixo]': "situacao() === 'estoque-baixo'",
    '[class.em-falta]': "situacao() === 'em-falta'",
  },
})
export class BarraEstoque {
  /** Preenchimento de 0 a 100; o mat-progress-bar limita valores fora do intervalo. */
  readonly percentual = input.required<number>();
  readonly situacao = input.required<SituacaoEstoque>();
  readonly quantidade = input.required<number>();
}
