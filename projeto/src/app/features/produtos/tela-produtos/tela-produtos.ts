import { formatNumber } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  LOCALE_ID,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { AvisoService } from '../../../core/aviso/aviso.service';
import { ProdutosService } from '../../../core/dados';
import {
  ConsultaProdutos,
  EstadoCarga,
  FiltroProdutos,
  Produto,
  ReposicaoPendente,
} from '../../../core/modelos';
import { CabecalhoPagina } from '../../../shared/ui/cabecalho-pagina/cabecalho-pagina';
import { ChipsFiltro } from '../../../shared/ui/chips-filtro/chips-filtro';
import { MensagemEstado } from '../../../shared/ui/mensagem-estado/mensagem-estado';
import { SeletorSegmentado } from '../../../shared/ui/seletor-segmentado/seletor-segmentado';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { CartaoProduto } from '../cartao-produto/cartao-produto';
import { TabelaProdutos } from '../tabela-produtos/tabela-produtos';
import { TabelaReposicao } from '../tabela-reposicao/tabela-reposicao';

type Visao = 'cartoes' | 'lista';

const TAMANHOS: Record<Visao, number[]> = { cartoes: [8, 16, 32], lista: [25, 50] };

/** Produtos em cartões ou em lista, com filtro e paginação, e a reposição pendente. */
@Component({
  selector: 'app-tela-produtos',
  imports: [
    CabecalhoPagina,
    CartaoProduto,
    ChipsFiltro,
    MatButtonModule,
    MatCardModule,
    MatPaginatorModule,
    MensagemEstado,
    SeletorSegmentado,
    Skeleton,
    TabelaProdutos,
    TabelaReposicao,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tela-produtos.html',
  styleUrl: './tela-produtos.scss',
})
export class TelaProdutos {
  private readonly servico = inject(ProdutosService);
  private readonly aviso = inject(AvisoService);
  private readonly locale = inject(LOCALE_ID);

  protected readonly visao = signal<Visao>('cartoes');
  protected readonly consulta = signal<ConsultaProdutos>({
    pagina: 0,
    tamanho: TAMANHOS.cartoes[0],
    filtro: 'todos',
  });
  protected readonly estado = signal<EstadoCarga>('carregando');
  protected readonly produtos = signal<Produto[]>([]);
  protected readonly total = signal(0);
  private readonly categorias = signal<string[]>([]);
  protected readonly estadoReposicao = signal<EstadoCarga>('carregando');
  protected readonly reposicao = signal<ReposicaoPendente[]>([]);

  protected readonly trilha = [$localize`Operação`, $localize`Produtos`];
  protected readonly rotuloLimpar = $localize`Limpar filtros`;
  protected readonly opcoesVisao = [
    { valor: 'cartoes', rotulo: $localize`Cartões` },
    { valor: 'lista', rotulo: $localize`Lista` },
  ];
  protected readonly esqueletos = Array.from({ length: TAMANHOS.cartoes[0] }, (_, i) => i);

  protected readonly subtitulo = computed(() => {
    if (this.estado() !== 'pronto') {
      return null;
    }
    const total = this.total();
    return total === 1
      ? $localize`1 produto cadastrado`
      : $localize`${formatNumber(total, this.locale)}:total: produtos cadastrados`;
  });

  protected readonly opcoesFiltro = computed(() => [
    { valor: 'todos', rotulo: $localize`Todos` },
    ...this.categorias().map((categoria) => ({ valor: categoria, rotulo: categoria })),
    { valor: 'em-falta', rotulo: $localize`Em falta` },
  ]);

  protected readonly vazio = computed(
    () => this.estado() === 'pronto' && this.produtos().length === 0,
  );
  protected readonly opcoesTamanho = computed(() => TAMANHOS[this.visao()]);
  protected readonly semOrdemDeCompra = computed(
    () => this.estadoReposicao() !== 'pronto' || this.reposicao().length === 0,
  );

  /** Ordem da chamada mais recente de `listar`: respostas de chamadas anteriores são ignoradas. */
  private ultimaChamada = 0;

  constructor() {
    void this.carregarCategorias();
    void this.carregarProdutos();
    void this.carregarReposicao();
  }

  protected trocarVisao(valor: string): void {
    const visao: Visao = valor === 'lista' ? 'lista' : 'cartoes';
    this.visao.set(visao);
    this.consultar({ pagina: 0, tamanho: TAMANHOS[visao][0] });
  }

  protected filtrar(filtro: FiltroProdutos): void {
    this.consultar({ filtro, pagina: 0 });
  }

  protected paginar({ pageIndex, pageSize }: PageEvent): void {
    this.consultar({ pagina: pageIndex, tamanho: pageSize });
  }

  protected tentarProdutos(): void {
    if (this.estado() !== 'carregando') {
      void this.carregarProdutos();
    }
  }

  protected tentarReposicao(): void {
    if (this.estadoReposicao() !== 'carregando') {
      void this.carregarReposicao();
    }
  }

  protected emBreve(): void {
    this.aviso.mostrar($localize`Funcionalidade em breve.`);
  }

  private consultar(mudanca: Partial<ConsultaProdutos>): void {
    this.consulta.update((atual) => ({ ...atual, ...mudanca }));
    void this.carregarProdutos();
  }

  private async carregarProdutos(): Promise<void> {
    const chamada = ++this.ultimaChamada;
    this.estado.set('carregando');
    try {
      const { itens, total } = await this.servico.listar(this.consulta());
      if (chamada !== this.ultimaChamada) {
        return;
      }
      this.produtos.set(itens);
      this.total.set(total);
      this.estado.set('pronto');
    } catch {
      if (chamada === this.ultimaChamada) {
        this.estado.set('erro');
      }
    }
  }

  private async carregarCategorias(): Promise<void> {
    try {
      this.categorias.set(await this.servico.categorias());
    } catch {
      // Sem categorias, ficam só "Todos" e "Em falta".
    }
  }

  private async carregarReposicao(): Promise<void> {
    this.estadoReposicao.set('carregando');
    try {
      this.reposicao.set(await this.servico.reposicaoPendente());
      this.estadoReposicao.set('pronto');
    } catch {
      this.estadoReposicao.set('erro');
    }
  }
}
