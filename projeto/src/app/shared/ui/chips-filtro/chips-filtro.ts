import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { MatChipListboxChange, MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-chips-filtro',
  imports: [MatChipsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './chips-filtro.html',
  styleUrl: './chips-filtro.scss',
})
export class ChipsFiltro {
  readonly opcoes = input.required<{ valor: string; rotulo: string }[]>();
  readonly valor = model.required<string>();
  readonly rotuloAcessivel = input.required<string>();

  protected aoMudar(evento: MatChipListboxChange): void {
    const escolhido = evento.value as string | undefined;
    if (escolhido === undefined) {
      // Clique no chip ativo: o listbox desmarca; a marcação é restaurada.
      evento.source.value = this.valor();
      return;
    }
    this.valor.set(escolhido);
  }
}
