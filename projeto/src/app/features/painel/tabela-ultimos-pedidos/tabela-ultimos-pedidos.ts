import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import {
  Pedido,
  ROTULOS_SITUACAO_PEDIDO,
  RotuloSituacaoPedido,
  SituacaoPedido,
} from '../../../core/modelos';
import { Etiqueta } from '../../../shared/ui/etiqueta/etiqueta';
import { MensagemEstado } from '../../../shared/ui/mensagem-estado/mensagem-estado';

/** Pedidos mais recentes, na ordem recebida. Sem ordenação, seleção nem paginação. */
@Component({
  selector: 'app-tabela-ultimos-pedidos',
  imports: [
    CurrencyPipe,
    DatePipe,
    Etiqueta,
    MatTableModule,
    MatTooltipModule,
    MensagemEstado,
    RouterLink,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tabela-ultimos-pedidos.html',
  styleUrl: './tabela-ultimos-pedidos.scss',
})
export class TabelaUltimosPedidos {
  readonly pedidos = input.required<Pedido[]>();

  protected readonly colunas = ['numero', 'cliente', 'data', 'situacao', 'total'];
  protected readonly mensagemVazio = $localize`Nenhum pedido encontrado`;

  protected rotuloSituacao(situacao: SituacaoPedido): RotuloSituacaoPedido {
    return ROTULOS_SITUACAO_PEDIDO[situacao];
  }
}
