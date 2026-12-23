import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';

@Component({
  selector: 'app-seletor-segmentado',
  imports: [MatButtonToggleModule],
  templateUrl: './seletor-segmentado.html',
  styleUrl: './seletor-segmentado.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SeletorSegmentado {
  readonly opcoes = input.required<{ valor: string; rotulo: string }[]>();
  readonly valor = model.required<string>();
  readonly rotuloAcessivel = input.required<string>();
}
