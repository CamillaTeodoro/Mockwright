import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Produto, ROTULOS_SITUACAO_ESTOQUE } from '../../../core/modelos';
import { BarraEstoque } from '../../../shared/ui/barra-estoque/barra-estoque';
import { Etiqueta } from '../../../shared/ui/etiqueta/etiqueta';
import { ImagemProduto } from '../../../shared/ui/imagem-produto/imagem-produto';

/** Cartão de um produto na grade: imagem, situação, dados de estoque, preço e ações. */
@Component({
  selector: 'app-cartao-produto',
  imports: [BarraEstoque, CurrencyPipe, Etiqueta, ImagemProduto, MatButtonModule, MatCardModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cartao-produto.html',
  styleUrl: './cartao-produto.scss',
})
export class CartaoProduto {
  readonly produto = input.required<Produto>();

  readonly editar = output<Produto>();
  readonly repor = output<Produto>();

  protected readonly situacao = computed(() => ROTULOS_SITUACAO_ESTOQUE[this.produto().situacao]);
  protected readonly descricaoImagem = computed(
    () => $localize`Foto do produto: ${this.produto().nome}:nome:`,
  );
  protected readonly rotuloEditar = computed(() => $localize`Editar ${this.produto().nome}:nome:`);
  protected readonly rotuloRepor = computed(() => $localize`Repor ${this.produto().nome}:nome:`);
}
