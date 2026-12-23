import { formatNumber } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DateAdapter } from '@angular/material/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { App } from './app';
import { appConfig } from './app.config';
import { PaginadorIntl } from './core/i18n/paginador-intl';

describe('App', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: appConfig.providers }));

  it('renderiza a saída do roteador e aplica o tema', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('router-outlet')).not.toBeNull();
    expect(document.documentElement.getAttribute('data-tema')).toMatch(/^(claro|escuro)$/);
  });

  it('configura pt-BR, date-fns e o paginador', () => {
    expect(TestBed.inject(LOCALE_ID)).toBe('pt-BR');
    expect(formatNumber(1248, 'pt-BR')).toBe('1.248');
    expect(TestBed.inject(MatPaginatorIntl)).toBeInstanceOf(PaginadorIntl);
    const datas = TestBed.inject<DateAdapter<Date>>(DateAdapter);
    expect(datas.format(new Date(2026, 11, 23), 'P')).toBe('23/12/2026');
  });
});
