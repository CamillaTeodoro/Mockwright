import { Cliente } from '../modelos';

/** Rejeita com `ErroDados`. */
export abstract class ClientesService {
  abstract listar(): Promise<Cliente[]>;
}
