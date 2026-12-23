import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/** Ocupa o lugar do conteúdo sem dados (vazio) ou com falha na carga (erro). */
@Component({
  selector: 'app-mensagem-estado',
  imports: [MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mensagem-estado.html',
  styleUrl: './mensagem-estado.scss',
})
export class MensagemEstado {
  readonly tipo = input.required<'vazio' | 'erro'>();
  readonly mensagem = input.required<string>();
  readonly rotuloAcao = input<string | null>(null);
  readonly acao = output<void>();
}
