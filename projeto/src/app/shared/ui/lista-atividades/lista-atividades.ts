import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { Atividade } from '../../../core/modelos';
import { MensagemEstado } from '../mensagem-estado/mensagem-estado';

/** Atividades recentes, cada uma com um ponto colorido pelo tom. Não é interativa. */
@Component({
  selector: 'app-lista-atividades',
  imports: [MatListModule, MensagemEstado],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lista-atividades.html',
  styleUrl: './lista-atividades.scss',
})
export class ListaAtividades {
  readonly atividades = input.required<Atividade[]>();
}
