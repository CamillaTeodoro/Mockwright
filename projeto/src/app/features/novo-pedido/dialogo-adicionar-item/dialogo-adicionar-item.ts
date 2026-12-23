import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ItemPedido, Produto } from '../../../core/modelos';
import { DadosDialogoAdicionarItem } from './dados-dialogo-adicionar-item';

function inteiroMaiorQueZero({ value }: AbstractControl<number | null>): ValidationErrors | null {
  return value !== null && Number.isInteger(value) && value >= 1 ? null : { inteiro: true };
}

/** Conteúdo do diálogo de adicionar item. Abra com `abrirDialogoAdicionarItem`. */
@Component({
  selector: 'app-dialogo-adicionar-item',
  imports: [
    CurrencyPipe,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  templateUrl: './dialogo-adicionar-item.html',
  styleUrl: './dialogo-adicionar-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogoAdicionarItem {
  private readonly referencia =
    inject<MatDialogRef<DialogoAdicionarItem, ItemPedido | null>>(MatDialogRef);
  protected readonly produtos = inject<DadosDialogoAdicionarItem>(MAT_DIALOG_DATA).produtos;

  protected readonly idProduto = `${this.referencia.id}-produto`;
  protected readonly idRotuloProduto = `${this.referencia.id}-rotulo-produto`;
  protected readonly idQuantidade = `${this.referencia.id}-quantidade`;

  protected readonly formulario = new FormGroup({
    produto: new FormControl<Produto | null>(null, Validators.required),
    quantidade: new FormControl<number | null>(1, [Validators.required, inteiroMaiorQueZero]),
  });

  protected adicionar(): void {
    const { produto, quantidade } = this.formulario.getRawValue();
    if (this.formulario.invalid || !produto || quantidade === null) {
      this.formulario.markAllAsTouched();
      return;
    }
    const { sku, nome, preco } = produto;
    this.referencia.close({ sku, nome, quantidade, precoUnitario: preco });
  }
}
