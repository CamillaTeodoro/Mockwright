import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerIntl, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { merge } from 'rxjs';
import { Cliente } from '../../../core/modelos';
import { AreaEnvio } from '../../../shared/ui/area-envio/area-envio';
import { FormGroupPedido } from './criar-formulario-pedido';
import { IntlCalendario } from './intl-calendario';

let instancias = 0;

/** Campos do novo pedido. Só edita o `FormGroup` recebido; não envia nada. */
@Component({
  selector: 'app-formulario-pedido',
  imports: [
    AreaEnvio,
    MatCheckboxModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatRadioModule,
    MatSelectModule,
    MatSlideToggleModule,
    ReactiveFormsModule,
  ],
  providers: [{ provide: MatDatepickerIntl, useClass: IntlCalendario }],
  templateUrl: './formulario-pedido.html',
  styleUrl: './formulario-pedido.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormularioPedido {
  private readonly detector = inject(ChangeDetectorRef);

  readonly formulario = input.required<FormGroupPedido>();
  readonly clientes = input.required<Cliente[]>();
  readonly dataMinima = input.required<Date>();

  protected readonly prefixo = `formulario-pedido-${instancias++}`;

  private readonly campoCliente = viewChild.required<MatSelect>('cliente');
  private readonly campoEmail = viewChild.required<ElementRef<HTMLInputElement>>('email');
  private readonly campoData = viewChild.required<ElementRef<HTMLInputElement>>('data');
  private readonly campoDesconto = viewChild.required<ElementRef<HTMLInputElement>>('desconto');

  constructor() {
    // O formulário muda por fora (envio, markAllAsTouched, disable): sem zone.js é preciso
    // marcar a tela. Cada controle é ouvido porque o grupo já tocado não repete o aviso.
    effect((aoLimpar) => {
      const formulario = this.formulario();
      const assinatura = merge(
        formulario.events,
        ...Object.values(formulario.controls).map((controle) => controle.events),
      ).subscribe(() => this.detector.markForCheck());
      aoLimpar(() => assinatura.unsubscribe());
    });
  }

  focarPrimeiroInvalido(): void {
    const { clienteId, email, dataEntrega, desconto } = this.formulario().controls;
    if (clienteId.invalid) {
      this.campoCliente().focus();
    } else if (email.invalid) {
      this.campoEmail().nativeElement.focus();
    } else if (dataEntrega.invalid) {
      this.campoData().nativeElement.focus();
    } else if (desconto.invalid) {
      this.campoDesconto().nativeElement.focus();
    }
  }

  protected definirAnexo(arquivo: File | null): void {
    const { anexo } = this.formulario().controls;
    anexo.markAsDirty();
    anexo.setValue(arquivo);
  }
}
