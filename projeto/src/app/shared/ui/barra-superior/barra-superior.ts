import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Usuario } from '../../../core/modelos';
import { MenuUsuario } from '../menu-usuario/menu-usuario';

/** Barra do topo: busca global, notificações, alternador de tema e menu do usuário. */
@Component({
  selector: 'app-barra-superior',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatToolbarModule,
    MenuUsuario,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './barra-superior.html',
  styleUrl: './barra-superior.scss',
})
export class BarraSuperior {
  readonly usuario = input.required<Usuario>();
  readonly tema = input.required<'claro' | 'escuro'>();

  readonly buscar = output<string>();
  readonly notificacoes = output<void>();
  readonly alternarTema = output<void>();
  readonly sair = output<void>();

  protected readonly iconeTema = computed(() =>
    this.tema() === 'claro' ? 'dark_mode' : 'light_mode',
  );

  protected readonly rotuloTema = computed(() =>
    this.tema() === 'claro' ? $localize`Ativar tema escuro` : $localize`Ativar tema claro`,
  );

  protected enviarBusca(evento: Event, campo: HTMLInputElement): void {
    evento.preventDefault();
    const termo = campo.value.trim();
    if (termo) {
      this.buscar.emit(termo);
      campo.value = '';
    }
  }
}
