import { Atividade } from '../modelos';

/** Rejeita com `ErroDados`. */
export abstract class AtividadesService {
  abstract recentes(limite: number): Promise<Atividade[]>;
}
