import { inject, Injectable } from '@angular/core';
import { Cliente } from '../../modelos';
import { ClientesService } from '../clientes.service';
import { CONFIG_MOCK } from '../config';
import { CLIENTES } from './clientes';
import { responder } from './responder';

@Injectable()
export class ClientesMockService extends ClientesService {
  private readonly config = inject(CONFIG_MOCK);

  listar(): Promise<Cliente[]> {
    return responder(this.config, () => CLIENTES.map((cliente) => ({ ...cliente })));
  }
}
