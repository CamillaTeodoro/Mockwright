import { inject, Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Routes, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { guardaSessao, guardaVisitante, numeroDePedidoValido } from './guardas';

/** Título do documento no formato "<título da rota> · Lume Estoque". */
@Injectable()
export class EstrategiaTitulo extends TitleStrategy {
  private readonly documento = inject(Title);

  override updateTitle(estado: RouterStateSnapshot): void {
    const titulo = this.buildTitle(estado);
    if (titulo) {
      this.documento.setTitle($localize`${titulo}:tituloDaPagina: · Lume Estoque`);
    }
  }
}

export const ROTAS: Routes = [
  {
    path: 'login',
    title: $localize`Entrar`,
    canActivate: [guardaVisitante],
    loadComponent: () =>
      import('../../features/login/tela-login/tela-login').then((m) => m.TelaLogin),
  },
  {
    path: '',
    canActivate: [guardaSessao],
    loadComponent: () => import('../estrutura/estrutura').then((m) => m.Estrutura),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'painel' },
      {
        path: 'painel',
        title: $localize`Painel`,
        loadComponent: () =>
          import('../../features/painel/tela-painel/tela-painel').then((m) => m.TelaPainel),
      },
      {
        path: 'pedidos',
        title: $localize`Pedidos`,
        loadComponent: () =>
          import('../../features/pedidos/tela-pedidos/tela-pedidos').then((m) => m.TelaPedidos),
      },
      // Antes de `pedidos/:numero`.
      {
        path: 'pedidos/novo',
        title: $localize`Novo pedido`,
        loadComponent: () =>
          import('../../features/novo-pedido/tela-novo-pedido/tela-novo-pedido').then(
            (m) => m.TelaNovoPedido,
          ),
      },
      {
        path: 'pedidos/:numero',
        title: $localize`Pedido`,
        canMatch: [numeroDePedidoValido],
        loadComponent: () =>
          import('../../features/pedidos/tela-detalhe-pedido/tela-detalhe-pedido').then(
            (m) => m.TelaDetalhePedido,
          ),
      },
      {
        path: 'produtos',
        title: $localize`Produtos`,
        loadComponent: () =>
          import('../../features/produtos/tela-produtos/tela-produtos').then((m) => m.TelaProdutos),
      },
      {
        path: 'ajuda',
        title: $localize`Ajuda e treinamento`,
        loadComponent: () =>
          import('../../features/ajuda/tela-ajuda/tela-ajuda').then((m) => m.TelaAjuda),
      },
    ],
  },
  { path: '**', redirectTo: 'painel' },
];
