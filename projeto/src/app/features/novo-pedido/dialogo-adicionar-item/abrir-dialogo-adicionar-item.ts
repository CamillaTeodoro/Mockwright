import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { ItemPedido, Produto } from '../../../core/modelos';
import { DadosDialogoAdicionarItem } from './dados-dialogo-adicionar-item';
import { DialogoAdicionarItem } from './dialogo-adicionar-item';

/** Resolve o item escolhido; qualquer fechamento sem adicionar resolve `null`. */
export async function abrirDialogoAdicionarItem(
  dialog: MatDialog,
  produtos: Produto[],
): Promise<ItemPedido | null> {
  const referencia = dialog.open<
    DialogoAdicionarItem,
    DadosDialogoAdicionarItem,
    ItemPedido | null
  >(DialogoAdicionarItem, {
    data: { produtos },
    ariaModal: true,
    width: 'min(440px, 92vw)',
    maxWidth: '92vw',
    autoFocus: 'first-tabbable',
    restoreFocus: true,
  });
  return (await firstValueFrom(referencia.afterClosed())) ?? null;
}
