import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { DadosModalConfirmacao } from './dados-modal-confirmacao';
import { ModalConfirmacao } from './modal-confirmacao';

let sequencia = 0;

/** Resolve `true` só quando o usuário confirma; qualquer outro fechamento resolve `false`. */
export async function abrirModalConfirmacao(
  dialog: MatDialog,
  dados: DadosModalConfirmacao,
): Promise<boolean> {
  const id = `modal-confirmacao-${++sequencia}`;
  const referencia = dialog.open<ModalConfirmacao, DadosModalConfirmacao, boolean>(
    ModalConfirmacao,
    {
      id,
      data: dados,
      role: 'alertdialog',
      ariaModal: true,
      ariaLabelledBy: `${id}-titulo`,
      ariaDescribedBy: `${id}-mensagem`,
      width: 'min(440px, 92vw)',
      maxWidth: '92vw',
      autoFocus: 'first-tabbable',
      restoreFocus: true,
    },
  );
  return (await firstValueFrom(referencia.afterClosed())) === true;
}
