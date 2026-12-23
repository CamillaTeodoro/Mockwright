import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';
import { Tom } from '../../../core/modelos';

/** Pílula estática de situação (pedido ou estoque), colorida conforme o tom. */
@Component({
  selector: 'app-etiqueta',
  imports: [MatChipsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './etiqueta.html',
  styleUrl: './etiqueta.scss',
})
export class Etiqueta {
  readonly tom = input.required<Tom>();
  readonly texto = input.required<string>();
}
