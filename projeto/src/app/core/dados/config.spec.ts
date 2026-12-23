import { TestBed } from '@angular/core/testing';
import { CONFIG_MOCK, DATA_ATUAL } from './config';

describe('configuração do mock', () => {
  it('Tokens de configuração: CONFIG_MOCK e DATA_ATUAL têm os padrões da spec', () => {
    expect(TestBed.inject(CONFIG_MOCK)).toEqual({ atrasoMs: 400, falhar: false });
    expect(TestBed.inject(DATA_ATUAL)()).toEqual(new Date(2026, 11, 23, 12, 0));
  });
});
