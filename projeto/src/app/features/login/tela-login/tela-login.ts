import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router } from '@angular/router';
import { SessaoService } from '../../../core/dados/sessao.service';

/** Mesma regra de e-mail do formulário de pedido. */
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ROTA_PADRAO = '/painel';

/** Tela de rota: autentica (mock) e leva à rota pedida em `retorno` ou ao Painel. */
@Component({
  selector: 'app-tela-login',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    ReactiveFormsModule,
  ],
  templateUrl: './tela-login.html',
  styleUrl: './tela-login.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TelaLogin {
  private readonly sessao = inject(SessaoService);
  private readonly roteador = inject(Router);
  private readonly rota = inject(ActivatedRoute);

  private readonly campoEmail = viewChild.required<ElementRef<HTMLInputElement>>('email');
  private readonly campoSenha = viewChild.required<ElementRef<HTMLInputElement>>('senha');

  protected readonly formulario = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(FORMATO_EMAIL)],
    }),
    senha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  protected readonly carregando = signal(false);
  protected readonly falhou = signal(false);
  protected readonly senhaVisivel = signal(false);
  protected readonly rotuloSenha = computed(() =>
    this.senhaVisivel() ? $localize`Ocultar senha` : $localize`Mostrar senha`,
  );

  constructor() {
    afterNextRender(() => this.campoEmail().nativeElement.focus());
  }

  protected alternarSenha(): void {
    this.senhaVisivel.update((visivel) => !visivel);
  }

  protected async enviar(): Promise<void> {
    if (this.carregando()) {
      return;
    }
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      const invalido = this.formulario.controls.email.invalid ? this.campoEmail : this.campoSenha;
      invalido().nativeElement.focus();
      return;
    }

    const { email, senha } = this.formulario.getRawValue();
    this.falhou.set(false);
    this.carregando.set(true);
    this.formulario.disable();
    try {
      await this.sessao.entrar(email, senha);
    } catch {
      this.carregando.set(false);
      this.falhou.set(true);
      this.formulario.enable();
      this.campoEmail().nativeElement.focus();
      return;
    }
    await this.roteador.navigateByUrl(this.destino());
  }

  /** Só caminhos internos: começa com "/" e não com "//". */
  private destino(): string {
    const retorno = this.rota.snapshot.queryParamMap.get('retorno');
    return retorno?.startsWith('/') && !retorno.startsWith('//') ? retorno : ROTA_PADRAO;
  }
}
