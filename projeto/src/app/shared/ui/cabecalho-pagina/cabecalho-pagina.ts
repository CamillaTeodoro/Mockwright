import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';

/** Abre cada tela: trilha opcional, título, subtítulo e ações projetadas com `acoes`. */
@Component({
  selector: 'app-cabecalho-pagina',
  imports: [MatToolbarModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cabecalho-pagina.html',
  styleUrl: './cabecalho-pagina.scss',
})
export class CabecalhoPagina {
  readonly titulo = input.required<string>();
  readonly subtitulo = input<string | null>(null);
  readonly trilha = input<string[]>([]);

  protected readonly textoTrilha = computed(() => this.trilha().join(' / '));
}
