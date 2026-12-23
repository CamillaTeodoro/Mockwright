import { BreakpointObserver } from '@angular/cdk/layout';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatSidenavModule } from '@angular/material/sidenav';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { distinctUntilChanged, filter, map } from 'rxjs';
import { BarraSuperior } from '../../shared/ui/barra-superior/barra-superior';
import { ItemMenu } from '../../shared/ui/menu-lateral/item-menu';
import { MenuLateral } from '../../shared/ui/menu-lateral/menu-lateral';
import { AvisoService } from '../aviso/aviso.service';
import { PedidosService } from '../dados/pedidos.service';
import { SessaoService } from '../dados/sessao.service';
import { TemaService } from '../tema/tema.service';

/** Mesmo valor de `$bp-celular` (styles/_breakpoints.scss). */
const CONSULTA_CELULAR = '(max-width: 760px)';

/** Moldura das telas autenticadas: menu lateral, barra superior e a tela da rota. */
@Component({
  selector: 'app-estrutura',
  imports: [BarraSuperior, MatSidenavModule, MenuLateral, NgTemplateOutlet, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './estrutura.html',
  styleUrl: './estrutura.scss',
})
export class Estrutura {
  private readonly pedidos = inject(PedidosService);
  private readonly sessao = inject(SessaoService);
  private readonly servicoTema = inject(TemaService);
  private readonly aviso = inject(AvisoService);
  private readonly router = inject(Router);
  private readonly observador = inject(BreakpointObserver);

  private readonly documento = inject(DOCUMENT);

  private readonly principal = viewChild.required<ElementRef<HTMLElement>>('principal');
  /** Área que rola acima de 760px; até 760px não existe e quem rola é a janela. */
  private readonly rolagem = viewChild('rolagem', { read: ElementRef<HTMLElement> });

  protected readonly usuario = this.sessao.usuario;
  protected readonly tema = this.servicoTema.tema;

  protected readonly celular = toSignal(
    this.observador.observe(CONSULTA_CELULAR).pipe(map((estado) => estado.matches)),
    { initialValue: this.observador.isMatched(CONSULTA_CELULAR) },
  );

  protected readonly itens = computed<ItemMenu[]>(() => [
    { rotulo: $localize`Painel`, rota: '/painel' },
    { rotulo: $localize`Pedidos`, rota: '/pedidos', contador: this.pedidos.emSeparacao() },
    { rotulo: $localize`Produtos`, rota: '/produtos' },
    { rotulo: $localize`Novo pedido`, rota: '/pedidos/novo' },
    { rotulo: $localize`Ajuda e treinamento`, rota: '/ajuda' },
  ]);

  constructor() {
    // Cada tela abre no topo, como no mockup. Só a consulta mudar não é trocar de tela.
    this.router.events
      .pipe(
        filter((evento) => evento instanceof NavigationEnd),
        map((evento) => evento.urlAfterRedirects.split(/[?#]/)[0]),
        distinctUntilChanged(),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        const area = this.rolagem()?.nativeElement ?? this.documento.defaultView;
        area?.scrollTo(0, 0);
      });
  }

  /** O `href` sozinho sairia da rota atual (é resolvido pelo `base href`). */
  protected pular(evento: Event): void {
    evento.preventDefault();
    this.principal().nativeElement.focus();
  }

  protected buscar(termo: string): void {
    void this.router.navigate(['/pedidos'], { queryParams: { busca: termo } });
  }

  protected notificar(): void {
    this.aviso.mostrar($localize`Funcionalidade em breve.`);
  }

  protected alternarTema(): void {
    this.servicoTema.alternar();
  }

  protected sair(): void {
    this.sessao.sair();
    void this.router.navigate(['/login']);
  }
}
