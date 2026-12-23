import { formatNumber } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';

/** Contagem dos pedidos selecionados e ações em lote. */
@Component({
  selector: 'app-barra-selecao',
  imports: [MatButtonModule, MatToolbarModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './barra-selecao.html',
  styleUrl: './barra-selecao.scss',
})
export class BarraSelecao {
  readonly quantidade = input.required<number>();

  readonly imprimirEtiquetas = output<void>();
  readonly marcarEnviado = output<void>();
  readonly cancelarPedidos = output<void>();

  private readonly locale = inject(LOCALE_ID);

  protected readonly contagem = computed(() => {
    const quantidade = this.quantidade();
    if (quantidade === 1) {
      return $localize`1 pedido selecionado`;
    }
    return $localize`${formatNumber(quantidade, this.locale)}:quantidade: pedidos selecionados`;
  });
}
