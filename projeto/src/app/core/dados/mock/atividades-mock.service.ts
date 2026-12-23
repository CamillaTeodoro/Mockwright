import { inject, Injectable } from '@angular/core';
import { Atividade } from '../../modelos';
import { AtividadesService } from '../atividades.service';
import { CONFIG_MOCK } from '../config';
import { responder } from './responder';

const ATIVIDADES: readonly Atividade[] = [
  {
    id: 'a1',
    titulo: 'Pedido #10480 entregue',
    detalhe: 'Empório Serra Azul · há 2 horas',
    tom: 'sucesso',
  },
  {
    id: 'a2',
    titulo: 'Estoque baixo: leite integral 1 L',
    detalhe: '36 unidades restantes · há 3 horas',
    tom: 'alerta',
  },
  {
    id: 'a3',
    titulo: 'Carlos Meireles atualizou 14 preços',
    detalhe: 'Categoria Bebidas · ontem',
    tom: 'info',
  },
  {
    id: 'a4',
    titulo: 'Pedido #10479 cancelado',
    detalhe: 'Restaurante Quintal · ontem',
    tom: 'erro',
  },
];

@Injectable()
export class AtividadesMockService extends AtividadesService {
  private readonly config = inject(CONFIG_MOCK);

  recentes(limite: number): Promise<Atividade[]> {
    return responder(this.config, () =>
      ATIVIDADES.slice(0, Math.max(0, limite)).map((atividade) => ({ ...atividade })),
    );
  }
}
