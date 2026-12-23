import { EnvironmentProviders, Provider } from '@angular/core';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { CONFIG_MOCK } from '../app/core/dados/config';
import { provedoresUi } from '../app/core/provedores-ui';

/** Uso: TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] }). */
export function provedoresDeTeste(): (Provider | EnvironmentProviders)[] {
  return [
    ...provedoresUi(),
    { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
    { provide: CONFIG_MOCK, useValue: { atrasoMs: 0, falhar: false } },
  ];
}
