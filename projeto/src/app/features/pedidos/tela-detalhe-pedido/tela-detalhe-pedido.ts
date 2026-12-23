import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { AvisoInformativo } from '../../../shared/ui/aviso-informativo/aviso-informativo';
import { CabecalhoPagina } from '../../../shared/ui/cabecalho-pagina/cabecalho-pagina';

/** Página provisória da rota /pedidos/:numero, até existir o detalhe do pedido. */
@Component({
  selector: 'app-tela-detalhe-pedido',
  imports: [AvisoInformativo, CabecalhoPagina, MatButtonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tela-detalhe-pedido.html',
  styleUrl: './tela-detalhe-pedido.scss',
})
export class TelaDetalhePedido {
  readonly numero = input.required<string>();

  protected readonly titulo = computed(() => $localize`Pedido #${this.numero()}:numero:`);
  protected readonly trilha = computed(() => [
    $localize`Operação`,
    $localize`Pedidos`,
    `#${this.numero()}`,
  ]);
}
