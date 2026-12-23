import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

export type Tema = 'claro' | 'escuro';

const CHAVE = 'lume-tema';

@Injectable({ providedIn: 'root' })
export class TemaService {
  private readonly documento = inject(DOCUMENT);
  private readonly atual = signal<Tema>(this.inicial());

  readonly tema = this.atual.asReadonly();

  constructor() {
    this.aplicar(this.atual());
  }

  alternar(): void {
    const novo: Tema = this.atual() === 'claro' ? 'escuro' : 'claro';
    localStorage.setItem(CHAVE, novo);
    // O atributo muda antes do signal: quem reage ao signal já lê os tokens novos.
    this.aplicar(novo);
    this.atual.set(novo);
  }

  private aplicar(tema: Tema): void {
    this.documento.documentElement.setAttribute('data-tema', tema);
  }

  private inicial(): Tema {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo === 'claro' || salvo === 'escuro') {
      return salvo;
    }
    const escuro = this.documento.defaultView?.matchMedia('(prefers-color-scheme: dark)').matches;
    return escuro ? 'escuro' : 'claro';
  }
}
