import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { provideRouter, Router } from '@angular/router';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { normalizarTexto } from '../../../../testing/texto';
import { AvisoService, OpcoesAviso } from '../../../core/aviso/aviso.service';
import { ClientesService } from '../../../core/dados/clientes.service';
import { DATA_ATUAL } from '../../../core/dados/config';
import { PedidosService } from '../../../core/dados/pedidos.service';
import { ProdutosService } from '../../../core/dados/produtos.service';
import { Cliente, Pedido, Produto } from '../../../core/modelos';
import { TelaNovoPedido } from './tela-novo-pedido';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, template: '' })
class ListaDePedidos {}

const CLIENTES: Cliente[] = [
  { id: 'c1', nome: 'Mercado Bela Vista' },
  { id: 'c2', nome: 'Padaria Dois Irmãos' },
];

const produto = (sku: string, nome: string, preco: number): Produto => ({
  sku,
  nome,
  preco,
  categoria: 'Grãos',
  estoque: 10,
  percentualEstoque: 50,
  situacao: 'em-estoque',
  podeRepor: true,
  imagemUrl: null,
});
const CAFE = produto('10231', 'Café torrado em grãos 1 kg', 58.9);
const DETERGENTE = produto('40017', 'Detergente neutro 500 ml', 3.79);

const PEDIDO: Pedido = {
  numero: 10483,
  cliente: 'Mercado Bela Vista',
  data: '2026-12-23T12:00:00',
  itens: 2,
  pagamento: 'Pix',
  situacao: 'em-separacao',
  total: 117.8,
};

function adiado<T>() {
  let resolver!: (valor: T) => void;
  let rejeitar!: (erro: unknown) => void;
  const promessa = new Promise<T>((ok, falha) => {
    resolver = ok;
    rejeitar = falha;
  });
  return { promessa, resolver, rejeitar };
}

const ERRO = { mensagem: 'falha do serviço' };

let listarClientes: ReturnType<typeof vi.fn<() => Promise<Cliente[]>>>;
let todosProdutos: ReturnType<typeof vi.fn<() => Promise<Produto[]>>>;
let criar: ReturnType<typeof vi.fn<PedidosService['criar']>>;
let desfazerCriacao: ReturnType<typeof vi.fn<PedidosService['desfazerCriacao']>>;
let mostrar: ReturnType<typeof vi.fn<(mensagem: string, opcoes?: OpcoesAviso) => void>>;

let fixture: ComponentFixture<TelaNovoPedido>;
let raiz: HTMLElement;
let loader: HarnessLoader;
let documento: HarnessLoader;

async function estabilizar(): Promise<void> {
  await new Promise((resolver) => setTimeout(resolver));
  await fixture.whenStable();
}

async function renderizar(): Promise<void> {
  fixture = TestBed.createComponent(TelaNovoPedido);
  raiz = fixture.nativeElement as HTMLElement;
  loader = TestbedHarnessEnvironment.loader(fixture);
  documento = TestbedHarnessEnvironment.documentRootLoader(fixture);
  await estabilizar();
}

const um = (seletor: string): HTMLElement => {
  const elemento = raiz.querySelector<HTMLElement>(seletor);
  expect(elemento, seletor).not.toBeNull();
  return elemento as HTMLElement;
};
const texto = () => normalizarTexto(raiz.textContent ?? '');
const botao = (nome: string) =>
  page.getByRole('button', { name: nome, exact: true }).element() as HTMLButtonElement;
const cancelar = () => page.getByRole('link', { name: 'Cancelar' }).element() as HTMLAnchorElement;
const titulos = (nivel: number) =>
  page
    .getByRole('heading', { level: nivel })
    .elements()
    .map((elemento) => elemento.textContent?.trim());
const erroItens = () => raiz.querySelector<HTMLElement>('.erro-itens');
const total = () =>
  normalizarTexto(
    um('app-tabela-itens-pedido td[mat-footer-cell] [aria-live]').textContent ?? '',
  ).trim();

async function clicar(nome: string): Promise<void> {
  await (await loader.getHarness(MatButtonHarness.with({ text: nome }))).click();
  await estabilizar();
}

async function linhas(): Promise<string[][]> {
  if (!raiz.querySelector('app-tabela-itens-pedido table')) {
    return [];
  }
  const tabela = await loader.getHarness(MatTableHarness);
  return Promise.all(
    (await tabela.getRows()).map(async (linha) =>
      Promise.all((await linha.getCells()).map(async (c) => normalizarTexto(await c.getText()))),
    ),
  );
}
const nomes = async () => (await linhas()).map((linha) => linha[0]);
const campoQuantidade = (nome: string) =>
  loader.getHarness(
    MatInputHarness.with({
      ancestor: 'app-tabela-itens-pedido',
      selector: `[aria-label="Quantidade de ${nome}"]`,
    }),
  );

async function adicionar(item: Produto, quantidade = 1): Promise<void> {
  await clicar('+ Adicionar item');
  const dialogo = await documento.getHarness(MatDialogHarness);
  const selecao = await dialogo.getHarness(MatSelectHarness);
  await selecao.open();
  await selecao.clickOptions({ text: new RegExp(item.nome) });
  await (await dialogo.getHarness(MatInputHarness)).setValue(String(quantidade));
  await (await dialogo.getHarness(MatButtonHarness.with({ text: 'Adicionar' }))).click();
  await estabilizar();
}

async function escolherCliente(): Promise<void> {
  const selecao = await loader.getHarness(
    MatSelectHarness.with({ ancestor: 'app-formulario-pedido' }),
  );
  await selecao.open();
  await selecao.clickOptions({ text: CLIENTES[0].nome });
}
const campo = (tipo: string) =>
  loader.getHarness(
    MatInputHarness.with({ ancestor: 'app-formulario-pedido', selector: `[type="${tipo}"]` }),
  );
const email = () => campo('email');
const campoDesconto = () => campo('number');

async function preencher(): Promise<void> {
  await escolherCliente();
  await (await email()).setValue('compras@belavista.com.br');
  await estabilizar();
}

async function confirmar(): Promise<void> {
  await userEvent.click(botao('Confirmar pedido'));
  await estabilizar();
}

async function enviar(): Promise<void> {
  await renderizar();
  await preencher();
  await adicionar(CAFE, 2);
  await confirmar();
}

beforeEach(async () => {
  // O ponteiro fica onde o teste anterior o deixou: volta a um ponto neutro.
  await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
  listarClientes = vi.fn(() => Promise.resolve(CLIENTES));
  todosProdutos = vi.fn(() => Promise.resolve([CAFE, DETERGENTE]));
  criar = vi.fn<PedidosService['criar']>(() => Promise.resolve(PEDIDO));
  desfazerCriacao = vi.fn<PedidosService['desfazerCriacao']>(() => Promise.resolve());
  mostrar = vi.fn();
  TestBed.configureTestingModule({
    providers: [
      ...provedoresDeTeste(),
      provideRouter([{ path: 'pedidos', component: ListaDePedidos }]),
      { provide: ClientesService, useValue: { listar: listarClientes } },
      { provide: ProdutosService, useValue: { todos: todosProdutos } },
      { provide: PedidosService, useValue: { criar, desfazerCriacao } },
      { provide: AvisoService, useValue: { mostrar } },
    ],
  });
});

describe('TelaNovoPedido', () => {
  it('CA-01: mostra cabeçalho, aviso, formulário com os clientes, itens vazios e rodapé', async () => {
    await renderizar();

    expect(titulos(1)).toEqual(['Novo pedido']);
    expect(titulos(2)).toEqual(['Dados do pedido', 'Itens']);
    expect(page.getByRole('navigation', { name: 'Trilha' }).element().textContent).toBe(
      'Operação / Pedidos / Novo pedido',
    );
    expect(texto()).toContain('Preencha os dados do cliente e da entrega');
    expect(page.getByRole('note').element().textContent).toContain(
      'Pedidos confirmados até as 14h saem para entrega no mesmo dia.',
    );
    expect(texto()).toContain('Nenhum item adicionado');
    expect(botao('+ Adicionar item').disabled).toBe(false);
    expect(botao('Salvar rascunho').disabled).toBe(false);
    expect(botao('Confirmar pedido').disabled).toBe(false);
    expect(cancelar()).toBeDefined();
    expect(um(':scope > mat-card').hasAttribute('aria-busy')).toBe(false);
    expect(raiz.querySelector('app-skeleton')).toBeNull();

    const selecao = await loader.getHarness(MatSelectHarness);
    await selecao.open();
    const opcoes = await Promise.all((await selecao.getOptions()).map((o) => o.getText()));
    expect(opcoes).toEqual(['Mercado Bela Vista', 'Padaria Dois Irmãos']);
    await selecao.close();
  });

  it('Comportamento: a data de entrega não aceita dia anterior a DATA_ATUAL', async () => {
    TestBed.overrideProvider(DATA_ATUAL, { useValue: () => new Date(2030, 2, 10, 12, 0) });
    await renderizar();
    const data = await loader.getHarness(MatInputHarness.with({ selector: '[aria-haspopup]' }));
    await data.setValue('09/03/2030');
    await data.blur();
    await estabilizar();
    expect(texto()).toContain('A data de entrega não pode ser anterior a hoje.');

    await data.setValue('10/03/2030');
    await data.blur();
    await estabilizar();
    expect(texto()).not.toContain('A data de entrega não pode ser anterior a hoje.');
  });

  it.each(['clientes', 'produtos'])(
    'CA-02: com a carga de %s pendente, há 6 linhas de skeleton e aria-busy',
    async (qual) => {
      const pendente = adiado<never>();
      (qual === 'clientes' ? listarClientes : todosProdutos).mockReturnValue(pendente.promessa);
      await renderizar();

      expect(um(':scope > mat-card').getAttribute('aria-busy')).toBe('true');
      expect(raiz.querySelectorAll('app-skeleton .bloco')).toHaveLength(6);
      expect(titulos(1)).toEqual(['Novo pedido']);
      expect(titulos(2)).toEqual(['Dados do pedido']);
      expect(page.getByRole('note').elements()).toHaveLength(1);
      expect(raiz.querySelector('app-formulario-pedido, app-tabela-itens-pedido')).toBeNull();
      expect(page.getByRole('button').elements()).toHaveLength(0);
      expect(page.getByRole('link').elements()).toHaveLength(0);
    },
  );

  it.each(['clientes', 'produtos'])(
    'CA-02: se a carga de %s rejeita, mostra o erro e "Tentar de novo" repete as duas',
    async (qual) => {
      (qual === 'clientes' ? listarClientes : todosProdutos).mockRejectedValueOnce(ERRO);
      await renderizar();

      expect(page.getByRole('alert').element().textContent).toContain('Não foi possível carregar.');
      expect(titulos(1)).toEqual(['Novo pedido']);
      expect(page.getByRole('note').elements()).toHaveLength(1);
      expect(um(':scope > mat-card').hasAttribute('aria-busy')).toBe(false);
      expect(raiz.querySelector('app-formulario-pedido, app-skeleton')).toBeNull();
      // Suposição: no erro, o cartão não tem o topo "Dados do pedido".
      expect(titulos(2)).toEqual([]);
      expect(raiz.querySelector('mat-card-header')).toBeNull();

      await clicar('Tentar de novo');

      expect(listarClientes).toHaveBeenCalledTimes(2);
      expect(todosProdutos).toHaveBeenCalledTimes(2);
      expect(raiz.querySelector('app-formulario-pedido')).not.toBeNull();
      expect(page.getByRole('alert').elements()).toHaveLength(0);
    },
  );

  it('CA-03: o item do diálogo vai para a tabela; o mesmo SKU soma a quantidade', async () => {
    await renderizar();

    await adicionar(CAFE, 2);
    await adicionar(DETERGENTE, 4);
    expect(await nomes()).toEqual([CAFE.nome, DETERGENTE.nome]);
    expect(total()).toBe('R$ 132,96');

    await adicionar(CAFE, 3);
    expect(await nomes()).toEqual([CAFE.nome, DETERGENTE.nome]);
    expect(await (await campoQuantidade(CAFE.nome)).getValue()).toBe('5');
    expect(await (await campoQuantidade(DETERGENTE.nome)).getValue()).toBe('4');
    expect(total()).toBe('R$ 309,66');
  });

  it('CA-03: voltar do diálogo não muda a lista e devolve o foco ao botão', async () => {
    await renderizar();
    await userEvent.click(botao('+ Adicionar item'));
    await estabilizar();
    const dialogo = await documento.getHarness(MatDialogHarness);
    await (await dialogo.getHarness(MatButtonHarness.with({ text: 'Voltar' }))).click();
    await estabilizar();

    expect(await linhas()).toEqual([]);
    await expect.poll(() => document.activeElement).toBe(botao('+ Adicionar item'));
  });

  it('CA-04: alterar a quantidade na tabela atualiza o item', async () => {
    await renderizar();
    await adicionar(CAFE, 2);
    await adicionar(DETERGENTE, 4);

    await userEvent.click(
      page.getByRole('spinbutton', { name: `Quantidade de ${CAFE.nome}` }).element(),
    );
    await userEvent.keyboard('{Control>}a{/Control}10{Tab}');
    await estabilizar();

    expect((await linhas()).map((linha) => linha[3])).toEqual(['R$ 589,00', 'R$ 15,16']);
    expect(total()).toBe('R$ 604,16');

    // A soma seguinte parte da quantidade alterada.
    await adicionar(CAFE, 1);
    expect(await (await campoQuantidade(CAFE.nome)).getValue()).toBe('11');
  });

  async function pedirRemocao(): Promise<MatDialogHarness> {
    await renderizar();
    await adicionar(CAFE, 2);
    await adicionar(DETERGENTE, 4);
    await userEvent.click(botao(`Remover ${CAFE.nome}`));
    await estabilizar();
    return documento.getHarness(MatDialogHarness);
  }

  it('CA-05: remover abre o modal "Remover item?" e, confirmado, tira o item', async () => {
    const modal = await pedirRemocao();

    const janela = page.getByRole('alertdialog').element();
    expect(janela.querySelector('h2')?.textContent?.trim()).toBe('Remover item?');
    expect(janela.querySelector('p')?.textContent?.trim()).toBe(
      `${CAFE.nome} será removido do pedido.`,
    );
    expect(await nomes()).toEqual([CAFE.nome, DETERGENTE.nome]);

    await (await modal.getHarness(MatButtonHarness.with({ text: 'Remover item' }))).click();
    await estabilizar();

    expect(await nomes()).toEqual([DETERGENTE.nome]);
    expect(total()).toBe('R$ 15,16');
  });

  it('CA-05: ao voltar do modal, o item permanece e o foco volta ao botão de remover', async () => {
    const modal = await pedirRemocao();
    await (await modal.getHarness(MatButtonHarness.with({ text: 'Voltar' }))).click();
    await estabilizar();

    expect(await nomes()).toEqual([CAFE.nome, DETERGENTE.nome]);
    await expect.poll(() => document.activeElement).toBe(botao(`Remover ${CAFE.nome}`));
  });

  it('CA-06: o desconto válido é repassado à tabela; inválido, vale 0', async () => {
    await renderizar();
    await adicionar(CAFE, 2);
    const desconto = await campoDesconto();

    for (const [valor, esperado] of [
      ['10', 'R$ 106,02'],
      ['30', 'R$ 82,46'],
      ['31', 'R$ 117,80'],
      ['5', 'R$ 111,91'],
      ['-1', 'R$ 117,80'],
      ['5', 'R$ 111,91'],
      ['2.5', 'R$ 117,80'],
      ['5', 'R$ 111,91'],
      ['', 'R$ 117,80'],
    ]) {
      await desconto.setValue(valor);
      await estabilizar();
      expect(total(), `desconto "${valor}"`).toBe(esperado);
    }
  });

  it('CA-07: com o formulário inválido, não cria e foca o primeiro campo inválido', async () => {
    await renderizar();
    await adicionar(CAFE);
    await confirmar();

    expect(criar).not.toHaveBeenCalled();
    const selecao = um('app-formulario-pedido mat-select');
    await expect.poll(() => document.activeElement).toBe(selecao);
    expect(texto()).toContain('Selecione um cliente.');
    expect(texto()).toContain('Informe o e-mail.');
    expect(erroItens()).toBeNull();

    await escolherCliente();
    await confirmar();
    await expect.poll(() => document.activeElement).toBe(um('input[type="email"]'));
    expect(criar).not.toHaveBeenCalled();
    expect(botao('Confirmar pedido').disabled).toBe(false);
  });

  it('CA-07, CA-08: formulário inválido e sem itens: as duas verificações valem juntas', async () => {
    await renderizar();
    await confirmar();

    expect(erroItens()?.textContent?.trim()).toBe('Adicione pelo menos um item.');
    await expect.poll(() => document.activeElement).toBe(um('app-formulario-pedido mat-select'));
    expect(criar).not.toHaveBeenCalled();
  });

  it('CA-08: sem itens, mostra o alerta e não cria; ao adicionar um item, a mensagem some', async () => {
    await renderizar();
    await preencher();
    expect(erroItens()).toBeNull();
    await confirmar();

    const alerta = page.getByRole('alert').element();
    expect(alerta.textContent?.trim()).toBe('Adicione pelo menos um item.');
    expect(criar).not.toHaveBeenCalled();
    expect(
      um('app-tabela-itens-pedido').compareDocumentPosition(alerta) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    await adicionar(CAFE);
    expect(erroItens()).toBeNull();
  });

  it('CA-09: cria com os dados e os itens e bloqueia a tela enquanto pendente', async () => {
    const pendente = adiado<Pedido>();
    criar.mockReturnValue(pendente.promessa);
    await renderizar();
    await preencher();
    await (await campoDesconto()).setValue('10');
    await adicionar(CAFE, 2);
    await confirmar();

    expect(criar).toHaveBeenCalledExactlyOnceWith({
      clienteId: 'c1',
      email: 'compras@belavista.com.br',
      dataEntrega: null,
      desconto: 10,
      pagamento: 'pix',
      enviarConfirmacao: true,
      entregaAgendada: false,
      urgente: false,
      observacoes: '',
      anexo: null,
      itens: [{ sku: '10231', nome: CAFE.nome, quantidade: 2, precoUnitario: 58.9 }],
    });
    for (const nome of ['Confirmando…', 'Salvar rascunho', '+ Adicionar item']) {
      expect(botao(nome).disabled, nome).toBe(true);
    }
    expect(botao(`Remover ${CAFE.nome}`).disabled).toBe(true);
    expect(await (await campoQuantidade(CAFE.nome)).isDisabled()).toBe(true);
    expect(await (await email()).isDisabled()).toBe(true);
    expect(await (await loader.getHarness(MatSelectHarness)).isDisabled()).toBe(true);
    // O desconto continua aplicado com o formulário desabilitado.
    expect(total()).toBe('R$ 106,02');
    expect(cancelar().getAttribute('aria-disabled')).not.toBe('true');
    expect(cancelar().getAttribute('href')).toBe('/pedidos');
    pendente.resolver(PEDIDO);
  });

  it('CA-10: ao criar, vai para /pedidos e avisa com a ação "Desfazer"', async () => {
    await enviar();

    expect(TestBed.inject(Router).url).toBe('/pedidos');
    expect(mostrar).toHaveBeenCalledExactlyOnceWith('Pedido #10483 confirmado.', {
      tipo: 'sucesso',
      rotuloAcao: 'Desfazer',
      aoAcionar: expect.any(Function),
    });
    expect(desfazerCriacao).not.toHaveBeenCalled();
  });

  it('CA-11: "Desfazer" desfaz a criação e avisa quando resolve', async () => {
    const pendente = adiado<void>();
    desfazerCriacao.mockReturnValue(pendente.promessa);
    await enviar();
    mostrar.mock.calls[0][1]?.aoAcionar?.();

    expect(desfazerCriacao).toHaveBeenCalledExactlyOnceWith(10483);
    expect(mostrar).toHaveBeenCalledTimes(1);

    pendente.resolver();
    await estabilizar();
    expect(mostrar).toHaveBeenLastCalledWith('Pedido #10483 desfeito.');
  });

  it('CA-11: se desfazer rejeita, mostra o aviso de erro', async () => {
    desfazerCriacao.mockRejectedValue(ERRO);
    await enviar();
    mostrar.mock.calls[0][1]?.aoAcionar?.();
    await estabilizar();

    expect(mostrar).toHaveBeenCalledTimes(2);
    expect(mostrar).toHaveBeenLastCalledWith('Não foi possível desfazer o pedido.', {
      tipo: 'erro',
    });
  });

  it('CA-12: se criar rejeita, avisa, mantém os dados e reabilita tudo', async () => {
    criar.mockRejectedValueOnce(ERRO);
    await enviar();

    expect(mostrar).toHaveBeenCalledExactlyOnceWith('Não foi possível confirmar o pedido.', {
      tipo: 'erro',
    });
    expect(TestBed.inject(Router).url).not.toBe('/pedidos');
    expect(await (await email()).getValue()).toBe('compras@belavista.com.br');
    expect(await (await loader.getHarness(MatSelectHarness)).getValueText()).toBe(CLIENTES[0].nome);
    expect(await nomes()).toEqual([CAFE.nome]);
    for (const nome of ['Confirmar pedido', 'Salvar rascunho', '+ Adicionar item']) {
      expect(botao(nome).disabled, nome).toBe(false);
    }
    expect(botao(`Remover ${CAFE.nome}`).disabled).toBe(false);
    expect(await (await campoQuantidade(CAFE.nome)).isDisabled()).toBe(false);
    expect(await (await email()).isDisabled()).toBe(false);

    await confirmar();
    expect(criar).toHaveBeenCalledTimes(2);
    expect(TestBed.inject(Router).url).toBe('/pedidos');
  });

  it.each([
    ['recusada', () => false],
    [
      'com falha',
      (): boolean => {
        throw new Error('falha ao carregar a rota');
      },
    ],
  ])(
    'CA-10: com a navegação %s após criar, avisa o sucesso e reabilita a tela',
    async (_caso, guarda) => {
      TestBed.inject(Router).resetConfig([
        { path: 'pedidos', component: ListaDePedidos, canActivate: [guarda] },
      ]);
      await enviar();

      expect(TestBed.inject(Router).url).not.toBe('/pedidos');
      expect(mostrar).toHaveBeenCalledExactlyOnceWith('Pedido #10483 confirmado.', {
        tipo: 'sucesso',
        rotuloAcao: 'Desfazer',
        aoAcionar: expect.any(Function),
      });
      for (const nome of ['Confirmar pedido', 'Salvar rascunho', '+ Adicionar item']) {
        expect(botao(nome).disabled, nome).toBe(false);
      }
      expect(botao(`Remover ${CAFE.nome}`).disabled).toBe(false);
      expect(await (await email()).isDisabled()).toBe(false);
      expect(await nomes()).toEqual([CAFE.nome]);
    },
  );

  async function sairDuranteOEnvio() {
    const pendente = adiado<Pedido>();
    criar.mockReturnValue(pendente.promessa);
    const roteador = TestBed.inject(Router);
    roteador.resetConfig([
      { path: 'pedidos', component: ListaDePedidos },
      { path: 'painel', component: ListaDePedidos },
    ]);
    await enviar();
    await roteador.navigateByUrl('/painel');
    fixture.destroy();
    expect(fixture.componentRef.hostView.destroyed).toBe(true);
    expect(mostrar).not.toHaveBeenCalled();
    return { pendente, roteador };
  }

  it('CA-10: saindo da tela durante o envio, o sucesso ainda leva a /pedidos e avisa', async () => {
    const { pendente, roteador } = await sairDuranteOEnvio();
    pendente.resolver(PEDIDO);

    await expect.poll(() => roteador.url).toBe('/pedidos');
    expect(mostrar).toHaveBeenCalledExactlyOnceWith('Pedido #10483 confirmado.', {
      tipo: 'sucesso',
      rotuloAcao: 'Desfazer',
      aoAcionar: expect.any(Function),
    });
  });

  it('CA-12: saindo da tela durante o envio, a falha ainda mostra o aviso de erro', async () => {
    const { pendente, roteador } = await sairDuranteOEnvio();
    pendente.rejeitar(ERRO);

    await expect.poll(() => mostrar.mock.calls.length).toBe(1);
    expect(mostrar).toHaveBeenCalledWith('Não foi possível confirmar o pedido.', { tipo: 'erro' });
    expect(roteador.url).toBe('/painel');
  });

  it('CA-08: remover o último item não exibe a mensagem sem nova tentativa', async () => {
    await renderizar();
    await preencher();
    await confirmar();
    expect(erroItens()).not.toBeNull();
    await adicionar(CAFE);

    await userEvent.click(botao(`Remover ${CAFE.nome}`));
    await estabilizar();
    const modal = await documento.getHarness(MatDialogHarness);
    await (await modal.getHarness(MatButtonHarness.with({ text: 'Remover item' }))).click();
    await estabilizar();

    expect(await linhas()).toEqual([]);
    expect(erroItens()).toBeNull();
    await confirmar();
    expect(erroItens()).not.toBeNull();
  });

  it('CA-09: dois cliques seguidos em "Confirmar pedido" criam o pedido uma vez só', async () => {
    criar.mockReturnValue(adiado<Pedido>().promessa);
    await renderizar();
    await preencher();
    await adicionar(CAFE);

    // Os dois cliques acontecem antes de a tela desabilitar o botão.
    const primario = botao('Confirmar pedido');
    primario.click();
    primario.click();
    await estabilizar();

    expect(criar).toHaveBeenCalledTimes(1);
  });

  it('CA-13: "Cancelar" é um link para /pedidos, sem confirmação', async () => {
    await renderizar();
    await preencher();
    expect(cancelar().getAttribute('href')).toBe('/pedidos');

    await userEvent.click(cancelar());
    await estabilizar();

    expect(TestBed.inject(Router).url).toBe('/pedidos');
    expect(page.getByRole('alertdialog').elements()).toHaveLength(0);
    expect(criar).not.toHaveBeenCalled();
  });

  it('CA-13: "Salvar rascunho" avisa "Funcionalidade em breve."', async () => {
    await renderizar();
    await clicar('Salvar rascunho');

    expect(mostrar).toHaveBeenCalledExactlyOnceWith('Funcionalidade em breve.');
    expect(criar).not.toHaveBeenCalled();
  });

  it('Comportamento: as duas cargas começam em paralelo', async () => {
    listarClientes.mockReturnValue(adiado<Cliente[]>().promessa);
    await renderizar();

    expect(listarClientes).toHaveBeenCalledTimes(1);
    expect(todosProdutos).toHaveBeenCalledTimes(1);
  });

  it('Interação: Tab segue formulário, adicionar, itens, Cancelar, rascunho, confirmar', async () => {
    await renderizar();
    await adicionar(CAFE);
    (document.activeElement as HTMLElement).blur();
    const ultimo = botao('Confirmar pedido');
    um('app-formulario-pedido mat-select').focus();

    const ordem: Element[] = [document.activeElement as Element];
    while (ordem.at(-1) !== ultimo && ordem.length < 30) {
      await userEvent.tab();
      ordem.push(document.activeElement as Element);
    }

    const inicio = ordem.indexOf(botao('+ Adicionar item'));
    expect(ordem.slice(inicio)).toEqual([
      botao('+ Adicionar item'),
      um('app-tabela-itens-pedido input'),
      botao(`Remover ${CAFE.nome}`),
      cancelar(),
      botao('Salvar rascunho'),
      ultimo,
    ]);
    const formulario = um('app-formulario-pedido');
    expect(inicio).toBeGreaterThan(1);
    expect(ordem.slice(0, inicio).every((e) => formulario.contains(e))).toBe(true);
  });

  it('Comportamento: medidas do aviso, do rodapé e do título', async () => {
    await renderizar();

    const aviso = um('app-aviso-informativo').getBoundingClientRect();
    expect(um(':scope > mat-card').getBoundingClientRect().top - aviso.bottom).toBeCloseTo(16, 1);

    const rodape = um('mat-card-actions');
    const estilo = getComputedStyle(rodape);
    expect(estilo.padding).toBe('14px 18px');
    expect(estilo.borderTopWidth).toBe('1px');
    const [a, b, c] = [cancelar(), botao('Salvar rascunho'), botao('Confirmar pedido')].map((e) =>
      e.getBoundingClientRect(),
    );
    expect(b.left - a.right).toBeCloseTo(8, 1);
    expect(c.left - b.right).toBeCloseTo(8, 1);
    expect(rodape.getBoundingClientRect().right - c.right).toBeCloseTo(18, 1);
    expect(getComputedStyle(um('.topo-itens')).borderTopWidth).toBe('1px');
    expect(getComputedStyle(um('.topo-itens h2')).marginBottom).toBe('0px');

    await clicar('Confirmar pedido');
    const mensagem = getComputedStyle(erroItens() as HTMLElement);
    expect(mensagem.fontSize).toBe('12px');
    expect(mensagem.padding).toBe('8px 18px 12px');
  });

  it.each([900, 375, 320])(
    'Responsividade: em %ipx não transborda e o rodapé quebra quando não cabe',
    async (largura) => {
      await page.viewport(largura, 800);
      try {
        await renderizar();
        await adicionar(CAFE);

        const cartao = um(':scope > mat-card').getBoundingClientRect();
        expect(cartao.right).toBeLessThanOrEqual(largura);
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(largura);
        const caixas = [cancelar(), botao('Salvar rascunho'), botao('Confirmar pedido')].map((e) =>
          e.getBoundingClientRect(),
        );
        for (const caixa of caixas) {
          expect(caixa.left).toBeGreaterThanOrEqual(cartao.left);
          expect(caixa.right).toBeLessThanOrEqual(cartao.right);
        }
        const fileiras = new Set(caixas.map((caixa) => Math.round(caixa.top))).size;
        if (largura === 320) {
          expect(fileiras).toBeGreaterThan(1);
          expect(cartao.right - caixas[2].right).toBeCloseTo(19, 0);
        }
        if (largura === 900) {
          expect(fileiras).toBe(1);
        }
      } finally {
        await page.viewport(1280, 800);
      }
    },
  );
});

describe.each<TemaDeTeste>(['claro', 'escuro'])('TelaNovoPedido, cores no tema %s', (tema) => {
  beforeEach(() => definirTema(tema));
  afterEach(() => definirTema('claro'));

  const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
  const titulo = (nome: string) => page.getByRole('heading', { name: nome }).element();

  it('COR: CA-14 títulos, cartão, segundo topo e rodapé', async () => {
    await renderizar();

    for (const nome of ['Dados do pedido', 'Itens']) {
      expect(corDe(titulo(nome), 'color'), nome).toBe(cor('--cor-texto'));
    }
    const cartao = um(':scope > mat-card');
    expect(corDe(cartao, 'background-color')).toBe(cor('--cor-superficie'));
    expect(corDe(cartao, 'border-top-color')).toBe(cor('--cor-borda'));
    expect(corDe(um('mat-card-header'), 'border-bottom-color')).toBe(cor('--cor-borda'));
    expect(corDe(um('.topo-itens'), 'border-top-color')).toBe(cor('--cor-borda'));
    expect(corDe(um('.topo-itens'), 'border-bottom-color')).toBe(cor('--cor-borda'));
    expect(corDe(um('mat-card-actions'), 'border-top-color')).toBe(cor('--cor-borda'));
  });

  it('COR: CA-14 mensagem "Adicione pelo menos um item."', async () => {
    await renderizar();
    await preencher();
    await confirmar();

    expect(corDe(erroItens() as HTMLElement, 'color')).toBe(cor('--cor-erro-texto'));
  });

  it('COR: CA-14 título durante a carga', async () => {
    listarClientes.mockReturnValue(adiado<Cliente[]>().promessa);
    await renderizar();

    expect(corDe(titulo('Dados do pedido'), 'color')).toBe(cor('--cor-texto'));
    expect(corDe(um('mat-card-header'), 'border-bottom-color')).toBe(cor('--cor-borda'));
  });

  it('COR: botões do rodapé e de adicionar item, padrão, hover e foco', async () => {
    await renderizar();
    const secundarios = [botao('+ Adicionar item'), botao('Salvar rascunho')];
    for (const secundario of secundarios) {
      expect(corDe(secundario, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(secundario, 'color')).toBe(cor('--cor-texto'));
      expect(corDe(secundario, 'border-top-color')).toBe(cor('--cor-borda'));
    }
    const primario = botao('Confirmar pedido');
    expect(corDe(primario, 'background-color')).toBe(cor('--cor-primaria'));
    expect(corDe(primario, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    expect(corDe(cancelar(), 'color')).toBe(cor('--cor-primaria-texto'));

    await userEvent.hover(primario);
    expect(corDe(primario, 'background-color')).toBe(cor('--cor-primaria-escura'));
    for (const secundario of secundarios) {
      await userEvent.hover(secundario);
      expect(corDe(secundario, 'color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(secundario, 'border-top-color')).toBe(cor('--cor-primaria-texto'));
    }

    botao('+ Adicionar item').focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(cancelar());
    expect(corDe(cancelar(), 'outline-color')).toBe(cor('--cor-foco'));
    expect(getComputedStyle(cancelar()).outlineWidth).toBe('2px');
    expect(getComputedStyle(cancelar()).outlineStyle).toBe('solid');
  });

  it('COR: botões desabilitados durante o envio mantêm as cores, com opacidade', async () => {
    criar.mockReturnValue(adiado<Pedido>().promessa);
    await enviar();

    const primario = botao('Confirmando…');
    expect(corDe(primario, 'background-color')).toBe(cor('--cor-primaria'));
    expect(corDe(primario, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    for (const nome of ['Salvar rascunho', '+ Adicionar item']) {
      expect(corDe(botao(nome), 'color'), nome).toBe(cor('--cor-texto'));
      expect(corDe(botao(nome), 'background-color'), nome).toBe(cor('--cor-superficie'));
      expect(corDe(botao(nome), 'border-top-color'), nome).toBe(cor('--cor-borda'));
      expect(getComputedStyle(botao(nome)).opacity).toBe('0.45');
    }
    expect(getComputedStyle(primario).opacity).toBe('0.45');
  });
});
