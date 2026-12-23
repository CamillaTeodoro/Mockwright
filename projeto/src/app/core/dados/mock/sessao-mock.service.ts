import { inject, Injectable, signal } from '@angular/core';
import { ErroDados, Usuario } from '../../modelos';
import { CONFIG_MOCK } from '../config';
import { SessaoService } from '../sessao.service';
import { responder } from './responder';

const CHAVE = 'lume-sessao';
/** A mesma regra de e-mail do formulário de pedido e da tela de login. */
const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function ehUsuario(valor: unknown): valor is Usuario {
  const usuario = valor as Partial<Usuario> | null;
  return (
    typeof usuario?.nome === 'string' &&
    typeof usuario.cargo === 'string' &&
    typeof usuario.email === 'string'
  );
}

function sessaoGravada(): Usuario | null {
  try {
    const valor: unknown = JSON.parse(sessionStorage.getItem(CHAVE) ?? 'null');
    return ehUsuario(valor) ? valor : null;
  } catch {
    return null;
  }
}

@Injectable()
export class SessaoMockService extends SessaoService {
  private readonly config = inject(CONFIG_MOCK);
  private readonly atual = signal<Usuario | null>(sessaoGravada());

  readonly usuario = this.atual.asReadonly();

  entrar(email: string, senha: string): Promise<Usuario> {
    return responder(this.config, () => {
      if (!EMAIL_VALIDO.test(email) || senha === '') {
        throw { mensagem: $localize`E-mail ou senha inválidos.` } satisfies ErroDados;
      }
      const usuario: Usuario = { nome: 'Marina Rocha', cargo: 'Supervisora de estoque', email };
      sessionStorage.setItem(CHAVE, JSON.stringify(usuario));
      this.atual.set(usuario);
      return usuario;
    });
  }

  sair(): void {
    sessionStorage.removeItem(CHAVE);
    this.atual.set(null);
  }
}
