import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import { SessaoService } from '../dados/sessao.service';

const APENAS_DIGITOS = /^\d+$/;

/** Exige sessão; sem ela, leva ao login guardando em `retorno` a URL pedida. */
export const guardaSessao: CanActivateFn = (_rota, estado) =>
  inject(SessaoService).usuario()
    ? true
    : inject(Router).createUrlTree(['/login'], { queryParams: { retorno: estado.url } });

/** Só para quem não tem sessão; com sessão, leva ao Painel. */
export const guardaVisitante: CanActivateFn = () =>
  inject(SessaoService).usuario() ? inject(Router).createUrlTree(['/painel']) : true;

/** Casa `pedidos/:numero` apenas quando o número tem só dígitos. */
export const numeroDePedidoValido: CanMatchFn = (_rota, segmentos) =>
  APENAS_DIGITOS.test(segmentos[1]?.path ?? '');
