import { TestBed } from '@angular/core/testing';
import { PaginadorIntl } from './paginador-intl';

describe('PaginadorIntl', () => {
  let intl: PaginadorIntl;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [PaginadorIntl] });
    intl = TestBed.inject(PaginadorIntl);
  });

  it('usa os rótulos em pt-BR', () => {
    expect(intl.itemsPerPageLabel).toBe('Itens por página');
    expect(intl.firstPageLabel).toBe('Primeira página');
    expect(intl.previousPageLabel).toBe('Página anterior');
    expect(intl.nextPageLabel).toBe('Próxima página');
    expect(intl.lastPageLabel).toBe('Última página');
  });

  it('mostra o intervalo com separador de milhar', () => {
    expect(intl.getRangeLabel(0, 7, 1248)).toBe('Mostrando 1 a 7 de 1.248');
    expect(intl.getRangeLabel(178, 7, 1248)).toBe('Mostrando 1.247 a 1.248 de 1.248');
  });

  it('mostra zero sem registros', () => {
    expect(intl.getRangeLabel(0, 7, 0)).toBe('Mostrando 0 de 0');
  });
});
