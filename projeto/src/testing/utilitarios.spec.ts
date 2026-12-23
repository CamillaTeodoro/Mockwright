import { TestBed } from '@angular/core/testing';
import { CONFIG_MOCK } from '../app/core/dados/config';
import { corDaPaleta } from './cores';
import { provedoresDeTeste } from './provedores';
import { normalizarTexto } from './texto';

describe('base de testes', () => {
  it('normaliza cores e textos', () => {
    expect(corDaPaleta('--cor-primaria', 'claro')).toBe('rgb(15, 92, 92)');
    expect(corDaPaleta('--cor-menu-texto', 'escuro')).toBe('rgba(255, 255, 255, 0.78)');
    expect(normalizarTexto('R$\u00a03.214,90 ')).toBe('R$ 3.214,90');
    expect(normalizarTexto(null)).toBe('');
  });

  it('usa atraso zero no mock', () => {
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });

    expect(TestBed.inject(CONFIG_MOCK).atrasoMs).toBe(0);
  });
});
