import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ItemPedido } from '../../../core/modelos';
import { MensagemEstado } from '../../../shared/ui/mensagem-estado/mensagem-estado';

interface Linha {
  item: ItemPedido;
  controle: FormControl<number | null>;
  subtotal: number;
  rotuloQuantidade: string;
  rotuloRemover: string;
  comSeparador: boolean;
  erro: ErrorStateMatcher;
}

function quantidadeValida(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 1;
}

/** Quantidade digitada na linha, ou null se não for um inteiro maior ou igual a 1. */
function quantidadeDe({ controle, comSeparador }: Linha): number | null {
  return !comSeparador && quantidadeValida(controle.value) ? controle.value : null;
}

const emCentavos = (item: ItemPedido): number =>
  Math.round(item.quantidade * item.precoUnitario * 100);

/** Itens do pedido com quantidade editável, subtotal por item e total com desconto. */
@Component({
  selector: 'app-tabela-itens-pedido',
  imports: [
    CurrencyPipe,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatTableModule,
    MatTooltipModule,
    MensagemEstado,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tabela-itens-pedido.html',
  styleUrl: './tabela-itens-pedido.scss',
})
export class TabelaItensPedido {
  readonly itens = input.required<ItemPedido[]>();
  readonly desconto = input.required<number>();
  readonly bloqueado = input(false);
  readonly quantidadeAlterada = output<{ sku: string; quantidade: number }>();
  readonly remover = output<ItemPedido>();

  protected readonly colunas = ['produto', 'quantidade', 'preco', 'subtotal', 'acao'];
  protected readonly colunasRodape = ['rotuloTotal', 'subtotal', 'acao'];
  protected readonly mensagemVazio = $localize`Nenhum item adicionado`;

  protected readonly linhas = computed<Linha[]>(() => {
    const desabilitado = this.bloqueado();
    return this.itens().map((item) => {
      const linha: Linha = {
        item,
        controle: new FormControl<number | null>({
          value: item.quantidade,
          disabled: desabilitado,
        }),
        subtotal: emCentavos(item) / 100,
        rotuloQuantidade: $localize`Quantidade de ${item.nome}:produto:`,
        rotuloRemover: $localize`Remover ${item.nome}:produto:`,
        comSeparador: false,
        // Sem esperar o campo ser "tocado": o erro aparece enquanto se digita.
        erro: {
          isErrorState: (controle) => !!controle && !controle.disabled && !quantidadeDe(linha),
        },
      };
      return linha;
    });
  });

  // Em centavos, para que o arredondamento a 2 casas não sofra com o ponto flutuante.
  protected readonly total = computed(() => {
    const soma = this.itens().reduce((parcial, item) => parcial + emCentavos(item), 0);
    return Math.round((soma * (100 - this.desconto())) / 100) / 100;
  });

  // Mantém a linha (e o foco) quando a tela devolve a lista atualizada.
  protected readonly porSku = (_indice: number, linha: Linha): string => linha.item.sku;

  // Conforme o idioma do navegador, o campo numérico descarta a vírgula (ou o ponto) sem
  // avisar, e "1,5" viraria 15. Por isso o separador é observado antes de o valor mudar.
  protected observarSeparador(linha: Linha, evento: InputEvent): void {
    if (/[.,]/.test(evento.data ?? '')) {
      linha.comSeparador = true;
    }
  }

  // Apagar ou usar as setas produz um valor que se vê por inteiro: o separador deixa de valer.
  protected revisarSeparador(linha: Linha, evento: Event): void {
    if (!(evento as Partial<InputEvent>).inputType?.startsWith('insert')) {
      linha.comSeparador = false;
    }
  }

  protected confirmar(linha: Linha): void {
    const quantidade = quantidadeDe(linha);
    if (quantidade && quantidade !== linha.item.quantidade) {
      this.quantidadeAlterada.emit({ sku: linha.item.sku, quantidade });
    }
  }

  protected restaurar(linha: Linha): void {
    if (!quantidadeDe(linha)) {
      linha.comSeparador = false;
      linha.controle.setValue(linha.item.quantidade);
    }
  }
}
