import { formatNumber } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  LOCALE_ID,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

const BYTES_POR_KB = 1024;
const BYTES_POR_MB = 1024 * 1024;

/** Recebe um único arquivo, por arrastar e soltar ou pelo seletor de arquivos. */
@Component({
  selector: 'app-area-envio',
  imports: [MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './area-envio.html',
  styleUrl: './area-envio.scss',
})
export class AreaEnvio {
  private readonly locale = inject(LOCALE_ID);
  private readonly injetor = inject(Injector);

  readonly arquivo = model<File | null>(null);
  readonly tiposAceitos = input(['application/pdf', 'image/png', 'image/jpeg']);
  readonly tamanhoMaximoMb = input(10);
  readonly textoArrastar = input($localize`Arraste a ordem de compra aqui ou`);
  readonly textoAjuda = input($localize`PDF ou imagem, até 10 MB`);
  readonly rotuloAcessivel = input.required<string>();
  readonly desabilitado = input(false);

  private readonly botaoSelecionar = viewChild('selecionar', {
    read: ElementRef<HTMLButtonElement>,
  });
  private readonly botaoRemover = viewChild('botaoExcluir', {
    read: ElementRef<HTMLButtonElement>,
  });
  private readonly arquivoSobre = signal(false);
  private readonly recusa = signal<'tipo' | 'tamanho' | null>(null);

  protected readonly arrastando = computed(() => this.arquivoSobre() && !this.desabilitado());
  protected readonly accept = computed(() => this.tiposAceitos().join(','));

  protected readonly tamanho = computed(() => {
    const bytes = this.arquivo()?.size ?? 0;
    if (bytes < BYTES_POR_MB) {
      const quilobytes = formatNumber(Math.round(bytes / BYTES_POR_KB), this.locale, '1.0-0');
      return $localize`${quilobytes}:tamanho: KB`;
    }
    const megabytes = formatNumber(bytes / BYTES_POR_MB, this.locale, '1.1-1');
    return $localize`${megabytes}:tamanho: MB`;
  });

  protected readonly mensagemErro = computed(() => {
    switch (this.recusa()) {
      case 'tipo':
        return $localize`Tipo de arquivo não aceito. Envie PDF, PNG ou JPG.`;
      case 'tamanho': {
        const maximo = formatNumber(this.tamanhoMaximoMb(), this.locale);
        return $localize`O arquivo excede ${maximo}:maximo: MB.`;
      }
      default:
        return null;
    }
  });

  protected escolher(campo: HTMLInputElement): void {
    const botao = this.botaoSelecionar()?.nativeElement;
    const tinhaFoco = !!botao && botao === botao.ownerDocument.activeElement;
    // O botão focado sai da tela quando o arquivo é aceito: o foco segue para "Remover arquivo".
    if (this.receber(campo.files) && tinhaFoco) {
      this.focar(this.botaoRemover);
    }
    // Permite escolher de novo o mesmo arquivo (por exemplo, depois de removê-lo).
    campo.value = '';
  }

  protected arrastar(evento: DragEvent): void {
    const dados = evento.dataTransfer;
    if (!dados?.types.includes('Files')) {
      return;
    }
    // Sem isto o navegador abriria o arquivo solto, mesmo com o campo desabilitado.
    evento.preventDefault();
    if (this.desabilitado()) {
      dados.dropEffect = 'none';
      return;
    }
    this.arquivoSobre.set(true);
  }

  protected sair(evento: DragEvent, area: HTMLElement): void {
    // Passar de um filho para outro da área também dispara "dragleave".
    if (!area.contains(evento.relatedTarget as Node | null)) {
      this.arquivoSobre.set(false);
    }
  }

  protected soltar(evento: DragEvent): void {
    this.arquivoSobre.set(false);
    if (!evento.dataTransfer?.types.includes('Files')) {
      return;
    }
    evento.preventDefault();
    if (!this.desabilitado()) {
      this.receber(evento.dataTransfer.files);
    }
  }

  protected remover(): void {
    this.arquivo.set(null);
    this.recusa.set(null);
    this.focar(this.botaoSelecionar);
  }

  private focar(botao: () => ElementRef<HTMLButtonElement> | undefined): void {
    afterNextRender(() => botao()?.nativeElement.focus(), { injector: this.injetor });
  }

  /** Devolve se o arquivo foi aceito. */
  private receber(arquivos: FileList | null): boolean {
    const arquivo = arquivos?.[0];
    if (!arquivo) {
      return false;
    }
    if (!this.tiposAceitos().includes(arquivo.type)) {
      this.recusa.set('tipo');
    } else if (arquivo.size > this.tamanhoMaximoMb() * BYTES_POR_MB) {
      this.recusa.set('tamanho');
    } else {
      this.recusa.set(null);
      this.arquivo.set(arquivo);
      return true;
    }
    return false;
  }
}
