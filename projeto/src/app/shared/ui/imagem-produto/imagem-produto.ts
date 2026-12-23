import { ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/** Foto de um produto, com espaço reservado quando não há imagem ou ela falha. */
@Component({
  selector: 'app-imagem-produto',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './imagem-produto.html',
  styleUrl: './imagem-produto.scss',
  host: { '[attr.data-formato]': 'formato()' },
})
export class ImagemProduto {
  readonly url = input.required<string | null>();
  readonly descricao = input.required<string>();
  readonly formato = input<'cartao' | 'miniatura'>('cartao');

  // Volta a tentar quando o endereço muda.
  protected readonly falhou = linkedSignal({ source: this.url, computation: () => false });
}
