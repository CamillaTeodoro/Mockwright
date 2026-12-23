import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { DadosModalConfirmacao } from './dados-modal-confirmacao';

/** Conteúdo do diálogo de confirmação. Abra com `abrirModalConfirmacao`. */
@Component({
  selector: 'app-modal-confirmacao',
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  templateUrl: './modal-confirmacao.html',
  styleUrl: './modal-confirmacao.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalConfirmacao {
  protected readonly dados = inject<DadosModalConfirmacao>(MAT_DIALOG_DATA);
  private readonly referencia = inject<MatDialogRef<ModalConfirmacao, boolean>>(MatDialogRef);

  protected readonly idTitulo = `${this.referencia.id}-titulo`;
  protected readonly idMensagem = `${this.referencia.id}-mensagem`;
  protected readonly rotuloVoltar = this.dados.rotuloVoltar || $localize`Voltar`;
}
