import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  Produto,
  ROTULOS_SITUACAO_ESTOQUE,
  RotuloSituacaoEstoque,
  SituacaoEstoque,
} from '../../../core/modelos';
import { BarraEstoque } from '../../../shared/ui/barra-estoque/barra-estoque';
import { CelulaProduto } from '../../../shared/ui/celula-produto/celula-produto';
import { Etiqueta } from '../../../shared/ui/etiqueta/etiqueta';

/** Visão Lista dos produtos, na ordem recebida. Sem ordenação, seleção nem paginação. */
@Component({
  selector: 'app-tabela-produtos',
  imports: [
    BarraEstoque,
    CelulaProduto,
    CurrencyPipe,
    Etiqueta,
    MatButtonModule,
    MatTableModule,
    MatTooltipModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tabela-produtos.html',
  styleUrl: './tabela-produtos.scss',
})
export class TabelaProdutos {
  readonly produtos = input.required<Produto[]>();

  readonly editar = output<Produto>();
  readonly repor = output<Produto>();

  protected readonly colunas = ['produto', 'categoria', 'estoque', 'situacao', 'preco', 'acoes'];

  protected rotuloSituacao(situacao: SituacaoEstoque): RotuloSituacaoEstoque {
    return ROTULOS_SITUACAO_ESTOQUE[situacao];
  }

  protected rotuloEditar(produto: Produto): string {
    return $localize`Editar ${produto.nome}:nome:`;
  }

  protected rotuloRepor(produto: Produto): string {
    return $localize`Repor ${produto.nome}:nome:`;
  }
}
