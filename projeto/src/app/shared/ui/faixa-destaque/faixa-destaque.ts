import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

/** Faixa de novidade com ícone, título, descrição e um botão de ação. */
@Component({
  selector: 'app-faixa-destaque',
  imports: [MatButtonModule, MatCardModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './faixa-destaque.html',
  styleUrl: './faixa-destaque.scss',
})
export class FaixaDestaque {
  readonly titulo = input.required<string>();
  readonly descricao = input.required<string>();
  readonly rotuloAcao = input.required<string>();
  readonly icone = input('deployed_code');
  readonly acao = output<void>();
}
