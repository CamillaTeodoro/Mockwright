import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  MAT_SNACK_BAR_DATA,
  MatSnackBarLabel,
  MatSnackBarModule,
  MatSnackBarRef,
} from '@angular/material/snack-bar';
import { DadosAviso } from './dados-aviso';

/** Conteúdo do aviso flutuante, aberto pelo AvisoService. */
@Component({
  selector: 'app-aviso-flutuante',
  imports: [MatButtonModule, MatIconModule, MatSnackBarModule],
  templateUrl: './aviso-flutuante.html',
  styleUrl: './aviso-flutuante.scss',
  // Os estilos alcançam o contêiner do snackbar, que fica fora do componente.
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // No próprio host, para o contêiner não aplicar o rótulo dele em volta.
  hostDirectives: [MatSnackBarLabel],
  host: { class: 'aviso-flutuante' },
})
export class AvisoFlutuante {
  protected readonly dados = inject<DadosAviso>(MAT_SNACK_BAR_DATA);
  private readonly referencia = inject<MatSnackBarRef<AvisoFlutuante>>(MatSnackBarRef);

  protected acionar(): void {
    this.referencia.dismissWithAction();
  }
}
