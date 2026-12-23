import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { Router, RouterLink } from '@angular/router';
import { AvisoService } from '../../../core/aviso/aviso.service';
import { ClientesService } from '../../../core/dados/clientes.service';
import { DATA_ATUAL } from '../../../core/dados/config';
import { PedidosService } from '../../../core/dados/pedidos.service';
import { ProdutosService } from '../../../core/dados/produtos.service';
import { Cliente, EstadoCarga, ItemPedido, Produto } from '../../../core/modelos';
import { AvisoInformativo } from '../../../shared/ui/aviso-informativo/aviso-informativo';
import { CabecalhoPagina } from '../../../shared/ui/cabecalho-pagina/cabecalho-pagina';
import { MensagemEstado } from '../../../shared/ui/mensagem-estado/mensagem-estado';
import { abrirModalConfirmacao } from '../../../shared/ui/modal-confirmacao/abrir-modal-confirmacao';
import { Skeleton } from '../../../shared/ui/skeleton/skeleton';
import { abrirDialogoAdicionarItem } from '../dialogo-adicionar-item/abrir-dialogo-adicionar-item';
import {
  criarFormularioPedido,
  lerDadosPedido,
} from '../formulario-pedido/criar-formulario-pedido';
import { FormularioPedido } from '../formulario-pedido/formulario-pedido';
import { TabelaItensPedido } from '../tabela-itens-pedido/tabela-itens-pedido';

/** Tela de rota: dados do pedido, itens e confirmação. */
@Component({
  selector: 'app-tela-novo-pedido',
  imports: [
    AvisoInformativo,
    CabecalhoPagina,
    FormularioPedido,
    MatButtonModule,
    MatCardModule,
    MensagemEstado,
    RouterLink,
    Skeleton,
    TabelaItensPedido,
  ],
  templateUrl: './tela-novo-pedido.html',
  styleUrl: './tela-novo-pedido.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TelaNovoPedido {
  private readonly servicoClientes = inject(ClientesService);
  private readonly servicoProdutos = inject(ProdutosService);
  private readonly servicoPedidos = inject(PedidosService);
  private readonly avisos = inject(AvisoService);
  private readonly roteador = inject(Router);
  private readonly dialogo = inject(MatDialog);

  private readonly campos = viewChild(FormularioPedido);

  protected readonly trilha = [$localize`Operação`, $localize`Pedidos`, $localize`Novo pedido`];
  protected readonly mensagemErro = $localize`Não foi possível carregar.`;
  protected readonly rotuloTentarDeNovo = $localize`Tentar de novo`;

  protected readonly hoje = inject(DATA_ATUAL)();
  protected readonly formulario = criarFormularioPedido(this.hoje);

  protected readonly estado = signal<EstadoCarga>('carregando');
  protected readonly clientes = signal<Cliente[]>([]);
  private readonly produtos = signal<Produto[]>([]);
  protected readonly itens = signal<ItemPedido[]>([]);
  protected readonly desconto = signal(this.descontoAplicavel());
  protected readonly faltamItens = signal(false);
  protected readonly enviando = signal(false);

  constructor() {
    this.formulario.controls.desconto.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.desconto.set(this.descontoAplicavel()));
    void this.carregar();
  }

  protected async carregar(): Promise<void> {
    this.estado.set('carregando');
    try {
      const [clientes, produtos] = await Promise.all([
        this.servicoClientes.listar(),
        this.servicoProdutos.todos(),
      ]);
      this.clientes.set(clientes);
      this.produtos.set(produtos);
      this.estado.set('pronto');
    } catch {
      this.estado.set('erro');
    }
  }

  protected async adicionarItem(): Promise<void> {
    const novo = await abrirDialogoAdicionarItem(this.dialogo, this.produtos());
    if (!novo) {
      return;
    }
    this.itens.update((itens) =>
      itens.some((item) => item.sku === novo.sku)
        ? itens.map((item) =>
            item.sku === novo.sku
              ? { ...item, quantidade: item.quantidade + novo.quantidade }
              : item,
          )
        : [...itens, novo],
    );
    this.faltamItens.set(false);
  }

  protected alterarQuantidade({ sku, quantidade }: { sku: string; quantidade: number }): void {
    this.itens.update((itens) =>
      itens.map((item) => (item.sku === sku ? { ...item, quantidade } : item)),
    );
  }

  protected async removerItem({ sku, nome }: ItemPedido): Promise<void> {
    const confirmado = await abrirModalConfirmacao(this.dialogo, {
      titulo: $localize`Remover item?`,
      mensagem: $localize`${nome}:produto: será removido do pedido.`,
      rotuloConfirmar: $localize`Remover item`,
    });
    if (confirmado) {
      this.itens.update((itens) => itens.filter((item) => item.sku !== sku));
    }
  }

  protected salvarRascunho(): void {
    this.avisos.mostrar($localize`Funcionalidade em breve.`);
  }

  protected async confirmar(): Promise<void> {
    if (this.enviando()) {
      return;
    }
    this.formulario.markAllAsTouched();
    const invalido = this.formulario.invalid;
    const semItens = this.itens().length === 0;
    this.faltamItens.set(semItens);
    if (invalido) {
      this.campos()?.focarPrimeiroInvalido();
    }
    if (invalido || semItens) {
      return;
    }

    this.enviando.set(true);
    this.formulario.disable();
    let numero: number;
    try {
      const novo = { ...lerDadosPedido(this.formulario), itens: this.itens() };
      ({ numero } = await this.servicoPedidos.criar(novo));
    } catch {
      this.reabilitar();
      this.avisos.mostrar($localize`Não foi possível confirmar o pedido.`, { tipo: 'erro' });
      return;
    }
    const navegacao = this.roteador.navigateByUrl('/pedidos');
    this.avisos.mostrar($localize`Pedido #${numero}:numero: confirmado.`, {
      tipo: 'sucesso',
      rotuloAcao: $localize`Desfazer`,
      aoAcionar: () => void this.desfazer(numero),
    });
    // Navegação recusada ou com falha: o pedido já existe e a tela não pode ficar bloqueada.
    if (!(await navegacao.catch(() => false))) {
      this.reabilitar();
    }
  }

  private reabilitar(): void {
    this.enviando.set(false);
    this.formulario.enable();
  }

  private async desfazer(numero: number): Promise<void> {
    try {
      await this.servicoPedidos.desfazerCriacao(numero);
    } catch {
      this.avisos.mostrar($localize`Não foi possível desfazer o pedido.`, { tipo: 'erro' });
      return;
    }
    this.avisos.mostrar($localize`Pedido #${numero}:numero: desfeito.`);
  }

  /** O desconto do formulário quando válido; senão, 0. */
  private descontoAplicavel(): number {
    const { value, errors } = this.formulario.controls.desconto;
    return errors ? 0 : (value ?? 0);
  }
}
