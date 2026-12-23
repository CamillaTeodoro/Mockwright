import { InjectionToken } from '@angular/core';

export interface ConfigMock {
  atrasoMs: number;
  falhar: boolean;
}

export const CONFIG_MOCK = new InjectionToken<ConfigMock>('CONFIG_MOCK', {
  providedIn: 'root',
  factory: () => ({ atrasoMs: 400, falhar: false }),
});

/** Data de referência dos dados mock: 23/12/2026 12:00. */
export const DATA_ATUAL = new InjectionToken<() => Date>('DATA_ATUAL', {
  providedIn: 'root',
  factory: () => () => new Date(2026, 11, 23, 12, 0),
});
