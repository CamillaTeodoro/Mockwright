import { ConsultaProdutos, PaginaDe, Produto, ReposicaoPendente } from '../modelos';

/** Todos os métodos rejeitam com `ErroDados`. */
export abstract class ProdutosService {
  abstract listar(consulta: ConsultaProdutos): Promise<PaginaDe<Produto>>;
  abstract categorias(): Promise<string[]>;
  abstract reposicaoPendente(): Promise<ReposicaoPendente[]>;
  abstract todos(): Promise<Produto[]>;
}
