import { formatNumber } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
} from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { ItemMenu } from './item-menu';

/** Navegação principal: marca, grupo de links (com contador) e rodapé. */
@Component({
  selector: 'app-menu-lateral',
  imports: [MatListModule, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './menu-lateral.html',
  styleUrl: './menu-lateral.scss',
})
export class MenuLateral {
  private readonly localidade = inject(LOCALE_ID);

  readonly nomeMarca = input.required<string>();
  readonly tituloGrupo = input.required<string>();
  readonly itens = input.required<ItemMenu[]>();
  readonly rodape = input.required<string>();

  /** Ativo só com o caminho exato; consulta e fragmento não contam. */
  protected readonly correspondencia: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'ignored',
    matrixParams: 'ignored',
    fragment: 'ignored',
  };

  protected readonly links = computed(() =>
    this.itens().map(({ rotulo, rota, contador = 0 }) => {
      const pendentes = contador > 0 ? formatNumber(contador, this.localidade) : null;
      return {
        rotulo,
        rota,
        pendentes,
        nomeAcessivel: pendentes
          ? $localize`${rotulo}:rotulo:, ${pendentes}:quantidade: pendentes`
          : null,
      };
    }),
  );
}
