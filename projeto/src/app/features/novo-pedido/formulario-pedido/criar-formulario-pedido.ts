import { AbstractControl, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { differenceInCalendarDays } from 'date-fns';
import { DadosPedido, FormaPagamento } from '../../../core/modelos';

export type FormGroupPedido = FormGroup<{
  clienteId: FormControl<string>;
  email: FormControl<string>;
  dataEntrega: FormControl<Date | null>;
  desconto: FormControl<number | null>;
  pagamento: FormControl<FormaPagamento>;
  enviarConfirmacao: FormControl<boolean>;
  entregaAgendada: FormControl<boolean>;
  urgente: FormControl<boolean>;
  observacoes: FormControl<string>;
  anexo: FormControl<File | null>;
}>;

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DESCONTO_MAXIMO = 30;

function naoAnteriorA(dataMinima: Date): ValidatorFn {
  return ({ value }: AbstractControl<Date | null>) =>
    value && differenceInCalendarDays(value, dataMinima) < 0 ? { dataAnterior: true } : null;
}

function descontoValido({ value }: AbstractControl<number | null>) {
  if (value === null || !Number.isInteger(value) || value < 0) {
    return { inteiro: true };
  }
  return value > DESCONTO_MAXIMO ? { maximo: true } : null;
}

export function criarFormularioPedido(dataMinima: Date): FormGroupPedido {
  const controle = <T>(inicial: T, validadores: ValidatorFn[] = []) =>
    new FormControl<T>(inicial, { nonNullable: true, validators: validadores });

  return new FormGroup({
    clienteId: controle('', [Validators.required]),
    email: controle('', [Validators.required, Validators.pattern(FORMATO_EMAIL)]),
    dataEntrega: controle<Date | null>(null, [naoAnteriorA(dataMinima)]),
    desconto: controle<number | null>(0, [descontoValido]),
    pagamento: controle<FormaPagamento>('pix'),
    enviarConfirmacao: controle(true),
    entregaAgendada: controle(false),
    urgente: controle(false),
    observacoes: controle(''),
    anexo: controle<File | null>(null),
  });
}

export function lerDadosPedido(formulario: FormGroupPedido): DadosPedido {
  // getRawValue inclui os controles desabilitados (durante o envio).
  const valores = formulario.getRawValue();
  return { ...valores, desconto: valores.desconto ?? 0 };
}
