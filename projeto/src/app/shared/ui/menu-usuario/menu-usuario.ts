import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

/** Usuário logado (iniciais, nome e cargo) com o menu que oferece "Sair". */
@Component({
  selector: 'app-menu-usuario',
  imports: [MatButtonModule, MatIconModule, MatMenuModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './menu-usuario.html',
  styleUrl: './menu-usuario.scss',
})
export class MenuUsuario {
  readonly nome = input.required<string>();
  readonly cargo = input.required<string>();

  readonly sair = output<void>();

  protected readonly rotulo = computed(() => $localize`Menu do usuário: ${this.nome()}:nome:`);

  /** Primeira letra da primeira e da última palavra do nome. */
  protected readonly iniciais = computed(() => {
    const palavras = this.nome().trim().split(/\s+/);
    const usadas = palavras.length > 1 ? [palavras[0], palavras[palavras.length - 1]] : palavras;
    return usadas
      .map((palavra) => palavra.charAt(0))
      .join('')
      .toLocaleUpperCase('pt-BR');
  });
}
