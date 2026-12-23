import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

type Fase = 'capa' | 'tocando' | 'falha';

/** Capa com botão de tocar e duração; ao tocar, reproduz com os controles nativos. */
@Component({
  selector: 'app-player-video',
  imports: [MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './player-video.html',
  styleUrl: './player-video.scss',
})
export class PlayerVideo {
  readonly urlVideo = input.required<string | null>();
  readonly urlCapa = input.required<string>();
  readonly descricaoCapa = input.required<string>();
  readonly duracao = input.required<string>();
  readonly urlLegenda = input<string | null>(null);

  /** Volta à capa quando o endereço do vídeo muda. */
  protected readonly fase = linkedSignal<string | null, Fase>({
    source: this.urlVideo,
    computation: () => 'capa',
  });

  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');

  constructor() {
    effect(() => {
      const video = this.video()?.nativeElement;
      if (!video) {
        return;
      }
      video.focus();
      // Reprodução recusada pelo navegador: os controles nativos continuam disponíveis.
      // Falha da mídia chega pelo evento error.
      video.play().catch(() => undefined);
    });
  }
}
