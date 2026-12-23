import { DadosPainel } from '../modelos';

/** Rejeita com `ErroDados`. */
export abstract class PainelService {
  abstract carregar(): Promise<DadosPainel>;
}
