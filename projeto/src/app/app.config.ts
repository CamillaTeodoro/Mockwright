import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, TitleStrategy, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { provideDadosMock } from './core/dados';
import { EstrategiaTitulo } from './core/navegacao/rotas';
import { provedoresUi } from './core/provedores-ui';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    { provide: TitleStrategy, useClass: EstrategiaTitulo },
    ...provedoresUi(),
    provideDadosMock(),
  ],
};
