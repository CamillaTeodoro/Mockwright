import { Signal } from '@angular/core';
import { Usuario } from '../modelos';

export abstract class SessaoService {
  abstract readonly usuario: Signal<Usuario | null>;
  /** Rejeita com `ErroDados`. */
  abstract entrar(email: string, senha: string): Promise<Usuario>;
  abstract sair(): void;
}
