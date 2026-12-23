import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ReposicaoPendente } from '../../../core/modelos';
import { BarraEstoque } from '../../../shared/ui/barra-estoque/barra-estoque';
import { CelulaProduto } from '../../../shared/ui/celula-produto/celula-produto';
import { MensagemEstado } from '../../../shared/ui/mensagem-estado/mensagem-estado';

/** Produtos com reposição pendente, na ordem recebida. Não interativa. */
@Component({
  selector: 'app-tabela-reposicao',
  imports: [
    BarraEstoque,
    CelulaProduto,
    DatePipe,
    DecimalPipe,
    MatTableModule,
    MatTooltipModule,
    MensagemEstado,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tabela-reposicao.html',
  styleUrl: './tabela-reposicao.scss',
})
export class TabelaReposicao {
  readonly itens = input.required<ReposicaoPendente[]>();

  protected readonly colunas = [
    'produto',
    'fornecedor',
    'estoque',
    'minimo',
    'sugestao',
    'previsao',
  ];
  protected readonly mensagemVazio = $localize`Nenhum produto com reposição pendente`;
}
