import { inject, Injectable } from '@angular/core';
import { ConsultaProdutos, PaginaDe, Produto, ReposicaoPendente } from '../../modelos';
import { CONFIG_MOCK } from '../config';
import { ProdutosService } from '../produtos.service';
import { responder } from './responder';
import { CATEGORIAS, gerarProdutos, REPOSICAO_PENDENTE } from './semente-produtos';

@Injectable()
export class ProdutosMockService extends ProdutosService {
  private readonly config = inject(CONFIG_MOCK);
  private readonly produtos: readonly Produto[] = gerarProdutos();

  listar({ pagina, tamanho, filtro }: ConsultaProdutos): Promise<PaginaDe<Produto>> {
    return responder(this.config, () => {
      const filtrados = this.produtos.filter((produto) => {
        if (filtro === 'todos') {
          return true;
        }
        return filtro === 'em-falta'
          ? produto.situacao === 'em-falta'
          : produto.categoria === filtro;
      });
      const inicio = pagina * tamanho;
      return {
        itens: filtrados.slice(inicio, inicio + tamanho).map((produto) => ({ ...produto })),
        total: filtrados.length,
      };
    });
  }

  categorias(): Promise<string[]> {
    return responder(this.config, () => [...CATEGORIAS]);
  }

  reposicaoPendente(): Promise<ReposicaoPendente[]> {
    return responder(this.config, () => REPOSICAO_PENDENTE.map((linha) => ({ ...linha })));
  }

  todos(): Promise<Produto[]> {
    return responder(this.config, () => this.produtos.map((produto) => ({ ...produto })));
  }
}
