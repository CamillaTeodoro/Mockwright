import { Provider } from '@angular/core';
import { AtividadesService } from './atividades.service';
import { ClientesService } from './clientes.service';
import { AtividadesMockService } from './mock/atividades-mock.service';
import { ClientesMockService } from './mock/clientes-mock.service';
import { PainelMockService } from './mock/painel-mock.service';
import { PedidosMockService } from './mock/pedidos-mock.service';
import { ProdutosMockService } from './mock/produtos-mock.service';
import { SessaoMockService } from './mock/sessao-mock.service';
import { PainelService } from './painel.service';
import { PedidosService } from './pedidos.service';
import { ProdutosService } from './produtos.service';
import { SessaoService } from './sessao.service';

/** Registra as implementações em memória dos contratos de dados. */
export function provideDadosMock(): Provider[] {
  return [
    { provide: PedidosService, useClass: PedidosMockService },
    { provide: ProdutosService, useClass: ProdutosMockService },
    { provide: PainelService, useClass: PainelMockService },
    { provide: ClientesService, useClass: ClientesMockService },
    { provide: AtividadesService, useClass: AtividadesMockService },
    { provide: SessaoService, useClass: SessaoMockService },
  ];
}
