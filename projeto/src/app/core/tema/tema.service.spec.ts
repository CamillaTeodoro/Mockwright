import { TestBed } from '@angular/core/testing';
import { TemaService } from './tema.service';

function preferirEscuro(escuro: boolean): void {
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: escuro } as MediaQueryList);
}

const atributo = () => document.documentElement.getAttribute('data-tema');

describe('TemaService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-tema');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.removeAttribute('data-tema');
  });

  it('usa o valor salvo, mesmo com o sistema no outro tema', () => {
    preferirEscuro(false);
    localStorage.setItem('lume-tema', 'escuro');

    expect(TestBed.inject(TemaService).tema()).toBe('escuro');
    expect(atributo()).toBe('escuro');
  });

  it('usa o salvo claro', () => {
    preferirEscuro(true);
    localStorage.setItem('lume-tema', 'claro');

    expect(TestBed.inject(TemaService).tema()).toBe('claro');
  });

  it('sem valor salvo, usa a preferência escura do sistema sem gravar', () => {
    preferirEscuro(true);

    expect(TestBed.inject(TemaService).tema()).toBe('escuro');
    expect(atributo()).toBe('escuro');
    expect(localStorage.getItem('lume-tema')).toBeNull();
  });

  it('ignora valor salvo inválido', () => {
    preferirEscuro(false);
    localStorage.setItem('lume-tema', 'azul');

    expect(TestBed.inject(TemaService).tema()).toBe('claro');
    expect(localStorage.getItem('lume-tema')).toBe('azul');
  });

  it('não acompanha mudanças posteriores do sistema', () => {
    preferirEscuro(false);
    const servico = TestBed.inject(TemaService);

    preferirEscuro(true);

    expect(servico.tema()).toBe('claro');
  });

  it('alterna, grava e aplica o atributo antes de atualizar o signal', () => {
    preferirEscuro(false);
    const servico = TestBed.inject(TemaService);
    const gravar = vi.spyOn(Storage.prototype, 'setItem');
    const aplicar = vi.spyOn(document.documentElement, 'setAttribute').mockImplementation(() => {
      expect(servico.tema()).toBe('claro');
    });

    servico.alternar();

    expect(aplicar).toHaveBeenCalledWith('data-tema', 'escuro');
    expect(gravar).toHaveBeenCalledWith('lume-tema', 'escuro');
    expect(servico.tema()).toBe('escuro');
    aplicar.mockRestore();

    servico.alternar();

    expect(servico.tema()).toBe('claro');
    expect(atributo()).toBe('claro');
    expect(localStorage.getItem('lume-tema')).toBe('claro');
  });
});
