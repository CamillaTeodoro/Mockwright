import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

/** Faixa estática com uma informação de contexto. */
@Component({
  selector: 'app-aviso-informativo',
  imports: [MatCardModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './aviso-informativo.html',
  styleUrl: './aviso-informativo.scss',
})
export class AvisoInformativo {
  readonly texto = input.required<string>();
}
