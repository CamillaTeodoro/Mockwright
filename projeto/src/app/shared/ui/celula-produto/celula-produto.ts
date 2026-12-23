import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ImagemProduto } from '../imagem-produto/imagem-produto';

/** Miniatura, nome e SKU de um produto dentro de uma célula de tabela. */
@Component({
  selector: 'app-celula-produto',
  imports: [ImagemProduto, MatTooltipModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './celula-produto.html',
  styleUrl: './celula-produto.scss',
})
export class CelulaProduto {
  readonly nome = input.required<string>();
  readonly sku = input.required<string>();
  readonly imagemUrl = input.required<string | null>();

  protected readonly descricao = computed(() => $localize`Foto do produto: ${this.nome()}:nome:`);
}
