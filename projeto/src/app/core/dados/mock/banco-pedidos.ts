import { Injectable, signal } from '@angular/core';
import { Pedido } from '../../modelos';
import { gerarPedidos } from './semente-pedidos';

/** Pedidos em memória, compartilhados pelos mocks de pedidos e do painel. */
@Injectable({ providedIn: 'root' })
export class BancoPedidos {
  private readonly lista = signal<readonly Pedido[]>(gerarPedidos());

  readonly pedidos = this.lista.asReadonly();

  substituir(pedidos: readonly Pedido[]): void {
    this.lista.set(pedidos);
  }
}
