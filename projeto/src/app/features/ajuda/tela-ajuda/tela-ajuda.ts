import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { AvisoService } from '../../../core/aviso/aviso.service';
import { AtividadesService } from '../../../core/dados';
import { Atividade, EstadoCarga } from '../../../core/modelos';
import { CabecalhoPagina } from '../../../shared/ui/cabecalho-pagina/cabecalho-pagina';
import { FaixaDestaque } from '../../../shared/ui/faixa-destaque/faixa-destaque';
import { ListaAtividades } from '../../../shared/ui/lista-atividades/lista-atividades';
import { MensagemEstado } from '../../../shared/ui/mensagem-estado/mensagem-estado';
import { PlayerVideo } from '../../../shared/ui/player-video/player-video';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';

const LIMITE_ATIVIDADES = 10;

/** Rota /ajuda: novidade em destaque, vídeo de treinamento e atividades recentes. */
@Component({
  selector: 'app-tela-ajuda',
  imports: [
    CabecalhoPagina,
    FaixaDestaque,
    ListaAtividades,
    MatCardModule,
    MensagemEstado,
    PlayerVideo,
    Skeleton,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tela-ajuda.html',
  styleUrl: './tela-ajuda.scss',
})
export class TelaAjuda {
  private readonly servico = inject(AtividadesService);
  private readonly aviso = inject(AvisoService);

  protected readonly estado = signal<EstadoCarga>('carregando');
  protected readonly atividades = signal<Atividade[]>([]);

  constructor() {
    void this.carregar();
  }

  protected async carregar(): Promise<void> {
    this.estado.set('carregando');
    try {
      this.atividades.set(await this.servico.recentes(LIMITE_ATIVIDADES));
      this.estado.set('pronto');
    } catch {
      this.estado.set('erro');
    }
  }

  protected conhecer(): void {
    this.aviso.mostrar($localize`Funcionalidade em breve.`);
  }
}
