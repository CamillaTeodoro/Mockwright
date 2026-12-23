import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatButtonToggleGroupHarness } from '@angular/material/button-toggle/testing';
import { MatChipListboxHarness } from '@angular/material/chips/testing';
import { MatPaginatorHarness } from '@angular/material/paginator/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { normalizarTexto } from '../../../../testing/texto';
import { AvisoService } from '../../../core/aviso/aviso.service';
import { ProdutosService } from '../../../core/dados';
import {
  ConsultaProdutos,
  PaginaDe,
  Produto,
  ReposicaoPendente,
  SituacaoEstoque,
} from '../../../core/modelos';
import { TelaProdutos } from './tela-produtos';

function produto(sku: string, nome: string, situacao: SituacaoEstoque = 'em-estoque'): Produto {
  return {
    sku,
    nome,
    categoria: 'Grãos',
    preco: 10,
    estoque: situacao === 'em-falta' ? 0 : 50,
    percentualEstoque: situacao === 'em-falta' ? 0 : 50,
    situacao,
    podeRepor: true,
    imagemUrl: null,
  };
}

const PRODUTOS = [
  produto('1', 'Café'),
  produto('2', 'Leite', 'estoque-baixo'),
  produto('3', 'Suco', 'em-falta'),
  produto('4', 'Detergente'),
];

const REPOSICAO: ReposicaoPendente[] = ['Suco', 'Leite', 'Açúcar'].map((nome, indice) => ({
  sku: String(indice + 1),
  nome,
  imagemUrl: null,
  fornecedor: 'Fornecedor',
  estoque: 10,
  percentualEstoque: 10,
  situacao: 'estoque-baixo',
  minimo: 100,
  sugestaoCompra: 200,
  previsao: '2026-12-27',
}));

const CATEGORIAS = ['Grãos', 'Laticínios', 'Bebidas', 'Limpeza'];
const INICIAL: ConsultaProdutos = { pagina: 0, tamanho: 8, filtro: 'todos' };
const EM_BREVE = 'Funcionalidade em breve.';
const ERRO = 'Não foi possível carregar.';

const pagina = (itens: Produto[] = PRODUTOS, total = 328): PaginaDe<Produto> => ({ itens, total });

function adiada<T>() {
  let resolver!: (valor: T) => void;
  let rejeitar!: (erro: unknown) => void;
  const promessa = new Promise<T>((ok, falha) => {
    resolver = ok;
    rejeitar = falha;
  });
  return { promessa, resolver, rejeitar };
}

const pendente = <T>() => new Promise<T>(() => undefined);

function dubles() {
  return {
    listar: vi.fn<(c: ConsultaProdutos) => Promise<PaginaDe<Produto>>>(() =>
      Promise.resolve(pagina()),
    ),
    categorias: vi.fn<() => Promise<string[]>>(() => Promise.resolve(CATEGORIAS)),
    reposicaoPendente: vi.fn<() => Promise<ReposicaoPendente[]>>(() => Promise.resolve(REPOSICAO)),
    mostrar: vi.fn<AvisoService['mostrar']>(),
  };
}

async function criar(duble = dubles()) {
  const { listar, categorias, reposicaoPendente, mostrar } = duble;
  TestBed.configureTestingModule({
    providers: [
      ...provedoresDeTeste(),
      { provide: ProdutosService, useValue: { listar, categorias, reposicaoPendente } },
      { provide: AvisoService, useValue: { mostrar } },
    ],
  });
  const fixture = TestBed.createComponent(TelaProdutos);
  const raiz = fixture.nativeElement as HTMLElement;
  const estabilizar = async () => {
    await new Promise((resolver) => setTimeout(resolver));
    await fixture.whenStable();
  };
  await estabilizar();

  const loader = TestbedHarnessEnvironment.loader(fixture);
  const um = <T extends Element = HTMLElement>(seletor: string) => raiz.querySelector<T>(seletor);
  const todos = (seletor: string) => Array.from(raiz.querySelectorAll<HTMLElement>(seletor));
  const texto = (elemento: Element | null | undefined) =>
    elemento ? normalizarTexto(elemento.textContent).trim() : null;
  const botao = (nome: string, ancestral?: string) =>
    loader.getHarness(MatButtonHarness.with({ text: nome, ancestor: ancestral }));
  const clicar = async (nome: string, ancestral?: string) => {
    await (await botao(nome, ancestral)).click();
    await estabilizar();
  };
  const chips = async () => {
    const lista = await loader.getHarness(MatChipListboxHarness);
    return lista.getChips();
  };
  const escolherChip = async (nome: string) => {
    const lista = await loader.getHarness(MatChipListboxHarness);
    await lista.selectChips({ text: nome });
    await estabilizar();
  };
  const escolherVisao = async (nome: 'Cartões' | 'Lista') => {
    const grupo = await loader.getHarness(MatButtonToggleGroupHarness);
    const [opcao] = await grupo.getToggles({ text: nome });
    await opcao.check();
    await estabilizar();
  };
  const paginador = () => loader.getHarness(MatPaginatorHarness);
  const nomes = () => todos('app-cartao-produto h3').map((h3) => texto(h3));
  const subtitulo = () => texto(um('app-cabecalho-pagina p'));
  const visao = () => um('.visao')!;
  const reposicao = () =>
    todos('mat-card').find(
      (cartao) => texto(cartao.querySelector('h2')) === 'Produtos com reposição pendente',
    )!;
  const linhasReposicao = async () => {
    const tabela = await loader.getHarness(
      MatTableHarness.with({ selector: '[aria-label="Produtos com reposição pendente"]' }),
    );
    return Promise.all((await tabela.getRows()).map((linha) => linha.getCellTextByColumnName()));
  };
  /** Dois cliques no DOM, antes de a tela se atualizar. */
  const clicarDuasVezes = async (seletor: string) => {
    const alvo = um<HTMLButtonElement>(seletor)!;
    alvo.click();
    alvo.click();
    await estabilizar();
  };
  const ultimaConsulta = () => listar.mock.lastCall![0];

  return {
    ...duble,
    fixture,
    raiz,
    loader,
    estabilizar,
    um,
    todos,
    texto,
    botao,
    clicar,
    chips,
    escolherChip,
    escolherVisao,
    paginador,
    nomes,
    subtitulo,
    visao,
    reposicao,
    linhasReposicao,
    clicarDuasVezes,
    ultimaConsulta,
  };
}

describe('TelaProdutos', () => {
  beforeEach(async () => {
    definirTema('claro');
    await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
  });

  afterEach(async () => {
    definirTema('claro');
    await page.viewport(1280, 800);
  });

  describe('abertura e cabeçalho', () => {
    it('CA-01: consulta a primeira página, mostra os cartões devolvidos e o subtítulo', async () => {
      const tela = await criar();

      expect(tela.listar).toHaveBeenCalledExactlyOnceWith(INICIAL);
      expect(tela.categorias).toHaveBeenCalledTimes(1);
      expect(tela.reposicaoPendente).toHaveBeenCalledTimes(1);
      expect(tela.nomes()).toEqual(['Café', 'Leite', 'Suco', 'Detergente']);
      expect(tela.subtitulo()).toBe('328 produtos cadastrados');
    });

    it('CA-01 (Comportamento): as três chamadas partem em paralelo', async () => {
      const duble = dubles();
      duble.listar.mockReturnValue(pendente());
      duble.categorias.mockReturnValue(pendente());
      duble.reposicaoPendente.mockReturnValue(pendente());

      const tela = await criar(duble);

      expect(tela.listar).toHaveBeenCalledTimes(1);
      expect(tela.categorias).toHaveBeenCalledTimes(1);
      expect(tela.reposicaoPendente).toHaveBeenCalledTimes(1);
    });

    it.each([
      [1, '1 produto cadastrado'],
      [1248, '1.248 produtos cadastrados'],
    ])('Comportamento (subtítulo): com total %i, mostra "%s"', async (total, esperado) => {
      const duble = dubles();
      duble.listar.mockResolvedValue(pagina(PRODUTOS, total));

      const tela = await criar(duble);

      expect(tela.subtitulo()).toBe(esperado);
    });

    it('Comportamento (cabeçalho): trilha, título, seletor nomeado com "Cartões" e botão primário', async () => {
      const tela = await criar();

      expect(tela.texto(tela.um('nav[aria-label="Trilha"]'))).toBe('Operação / Produtos');
      expect(tela.texto(tela.um('h1'))).toBe('Produtos');
      expect(tela.um('mat-button-toggle-group')!.getAttribute('aria-label')).toBe(
        'Modo de exibição',
      );
      const grupo = await tela.loader.getHarness(MatButtonToggleGroupHarness);
      const opcoes = await grupo.getToggles();
      expect(await Promise.all(opcoes.map((o) => o.getText()))).toEqual(['Cartões', 'Lista']);
      expect(await Promise.all(opcoes.map((o) => o.isChecked()))).toEqual([true, false]);
      expect(await (await tela.botao('+ Cadastrar produto')).getAppearance()).toBe('filled');
    });
  });

  describe('filtro', () => {
    it('CA-02: os chips são "Todos", as categorias na ordem e "Em falta", com "Todos" ativo', async () => {
      const tela = await criar();
      const chips = await tela.chips();

      expect(await Promise.all(chips.map((c) => c.getText()))).toEqual([
        'Todos',
        ...CATEGORIAS,
        'Em falta',
      ]);
      expect(await Promise.all(chips.map((c) => c.isSelected()))).toEqual([
        true,
        false,
        false,
        false,
        false,
        false,
      ]);
      expect(tela.um('mat-chip-listbox')!.getAttribute('aria-label')).toBe('Filtrar por categoria');
    });

    it.each([
      ['Bebidas', 'Bebidas'],
      ['Em falta', 'em-falta'],
    ])('CA-03: escolher "%s" consulta o filtro "%s" na página 0', async (chip, filtro) => {
      const tela = await criar();
      await (await tela.paginador()).goToNextPage();
      await tela.estabilizar();

      await tela.escolherChip(chip);

      expect(tela.ultimaConsulta()).toEqual({ pagina: 0, tamanho: 8, filtro });
    });

    it('CA-13: com "categorias" rejeitada, só "Todos" e "Em falta" aparecem', async () => {
      const duble = dubles();
      duble.categorias.mockRejectedValue({ mensagem: 'x' });

      const tela = await criar(duble);

      const chips = await tela.chips();
      expect(await Promise.all(chips.map((c) => c.getText()))).toEqual(['Todos', 'Em falta']);
      expect(tela.nomes()).toHaveLength(4);
    });
  });

  describe('visão e paginação', () => {
    it('CA-04: "Lista" troca a grade pela tabela com tamanho 25; "Cartões" volta a 8', async () => {
      const tela = await criar();
      await (await tela.paginador()).goToNextPage();
      await tela.estabilizar();

      await tela.escolherVisao('Lista');

      expect(tela.ultimaConsulta()).toEqual({ ...INICIAL, tamanho: 25 });
      expect(tela.um('[role="list"]')).toBeNull();
      expect(tela.um('app-cartao-produto')).toBeNull();
      const tabela = await tela.loader.getHarness(
        MatTableHarness.with({ selector: '[aria-label="Produtos"]' }),
      );
      expect(await tabela.getRows()).toHaveLength(4);

      await tela.escolherVisao('Cartões');

      expect(tela.ultimaConsulta()).toEqual(INICIAL);
      expect(tela.um('app-tabela-produtos')).toBeNull();
      expect(tela.nomes()).toHaveLength(4);
    });

    it('CA-04 (Comportamento): trocar de visão mantém o filtro escolhido', async () => {
      const tela = await criar();
      await tela.escolherChip('Bebidas');

      await tela.escolherVisao('Lista');

      expect(tela.ultimaConsulta()).toEqual({ pagina: 0, tamanho: 25, filtro: 'Bebidas' });
    });

    it('CA-05: avançar a página consulta a nova página, sem perder o filtro', async () => {
      const tela = await criar();
      await tela.escolherChip('Grãos');
      const paginador = await tela.paginador();

      await paginador.goToNextPage();
      await tela.estabilizar();

      expect(tela.ultimaConsulta()).toEqual({ pagina: 1, tamanho: 8, filtro: 'Grãos' });
      expect(normalizarTexto(await paginador.getRangeLabel())).toBe('Mostrando 9 a 16 de 328');
    });

    it('Comportamento (paginador): opções de tamanho por visão e botões de primeira e última página', async () => {
      const tela = await criar();
      const opcoes = async () => {
        const select = await tela.loader.getHarness(
          MatSelectHarness.with({ ancestor: 'mat-paginator' }),
        );
        await select.open();
        const textos = await Promise.all((await select.getOptions()).map((o) => o.getText()));
        await select.close();
        return textos;
      };

      expect(await opcoes()).toEqual(['8', '16', '32']);
      await (await tela.paginador()).goToLastPage();
      await tela.estabilizar();
      expect(tela.ultimaConsulta().pagina).toBe(40);
      await (await tela.paginador()).goToFirstPage();
      await tela.estabilizar();
      expect(tela.ultimaConsulta().pagina).toBe(0);
      await (await tela.paginador()).setPageSize(32);
      await tela.estabilizar();
      expect(tela.ultimaConsulta()).toEqual({ ...INICIAL, tamanho: 32 });

      await tela.escolherVisao('Lista');

      expect(await opcoes()).toEqual(['25', '50']);
      expect(await (await tela.paginador()).getPageSize()).toBe(25);
    });

    it.each(['resolve', 'rejeita'])(
      'Comportamento: só o resultado mais recente é usado, mesmo que o antigo %s depois',
      async (desfecho) => {
        const tela = await criar();
        const antiga = adiada<PaginaDe<Produto>>();
        const recente = adiada<PaginaDe<Produto>>();
        tela.listar.mockReturnValueOnce(antiga.promessa).mockReturnValueOnce(recente.promessa);
        await tela.escolherChip('Bebidas');
        await tela.escolherChip('Limpeza');

        recente.resolver(pagina([PRODUTOS[3]], 1));
        await tela.estabilizar();
        if (desfecho === 'resolve') {
          antiga.resolver(pagina([PRODUTOS[0], PRODUTOS[1]], 2));
        } else {
          antiga.rejeitar({ mensagem: 'x' });
        }
        await tela.estabilizar();

        expect(tela.nomes()).toEqual(['Detergente']);
        expect(tela.subtitulo()).toBe('1 produto cadastrado');
      },
    );
  });

  describe('ações', () => {
    it.each(['Editar', 'Repor'])(
      'CA-06: "%s" no cartão e na tabela mostra o aviso',
      async (rotulo) => {
        const tela = await criar();
        const primeiro = async (ancestral: string) => {
          const [botao] = await tela.loader.getAllHarnesses(
            MatButtonHarness.with({ text: rotulo, ancestor: ancestral }),
          );
          await botao.click();
        };

        await primeiro('app-cartao-produto');
        expect(tela.mostrar).toHaveBeenCalledExactlyOnceWith(EM_BREVE);

        tela.mostrar.mockClear();
        await tela.escolherVisao('Lista');
        await primeiro('app-tabela-produtos');
        expect(tela.mostrar).toHaveBeenCalledExactlyOnceWith(EM_BREVE);
      },
    );

    it.each(['+ Cadastrar produto', 'Gerar ordem de compra'])(
      'CA-06: "%s" mostra o aviso',
      async (rotulo) => {
        const tela = await criar();

        await tela.clicar(rotulo);

        expect(tela.mostrar).toHaveBeenCalledExactlyOnceWith(EM_BREVE);
      },
    );
  });

  describe('estados dos produtos', () => {
    it('CA-07: pendente, mostra 8 cartões com skeleton (4:3 e 3 linhas), ocupado e sem subtítulo', async () => {
      const duble = dubles();
      duble.listar.mockReturnValue(pendente());

      const tela = await criar(duble);

      expect(tela.visao().getAttribute('aria-busy')).toBe('true');
      const cartoes = Array.from(tela.visao().querySelectorAll('mat-card'));
      expect(cartoes).toHaveLength(8);
      for (const cartao of cartoes) {
        const bloco = cartao
          .querySelector('app-skeleton[data-forma="bloco"] > div')!
          .getBoundingClientRect();
        expect(bloco.width).toBeGreaterThan(100);
        expect(bloco.width / bloco.height).toBeCloseTo(4 / 3, 1);
        expect(cartao.querySelectorAll('app-skeleton[data-forma="linha"] > div')).toHaveLength(3);
      }
      expect(tela.subtitulo()).toBeNull();
      const paginador = await tela.paginador();
      expect(await paginador.isNextPageDisabled()).toBe(true);
      expect(await paginador.getRangeLabel()).toBe('Mostrando 0 de 0');
    });

    it('CA-07 (Estados): na Lista, um cartão com 8 linhas de skeleton', async () => {
      const tela = await criar();
      tela.listar.mockReturnValue(pendente());

      await tela.escolherVisao('Lista');

      expect(tela.visao().getAttribute('aria-busy')).toBe('true');
      expect(tela.visao().querySelectorAll('mat-card')).toHaveLength(1);
      expect(tela.visao().querySelectorAll('app-skeleton > div')).toHaveLength(8);
      expect(tela.um('app-tabela-produtos')).toBeNull();
    });

    it('CA-07 (Estados): ao trocar de página, o paginador fica desabilitado até a resposta', async () => {
      const tela = await criar();
      const resposta = adiada<PaginaDe<Produto>>();
      tela.listar.mockReturnValueOnce(resposta.promessa);
      const paginador = await tela.paginador();

      await paginador.goToNextPage();
      await tela.estabilizar();
      expect(await paginador.isNextPageDisabled()).toBe(true);
      expect(await paginador.isPreviousPageDisabled()).toBe(true);
      expect(tela.subtitulo()).toBeNull();
      expect(normalizarTexto(await paginador.getRangeLabel())).toBe('Mostrando 9 a 16 de 328');

      resposta.resolver(pagina());
      await tela.estabilizar();
      expect(await paginador.isNextPageDisabled()).toBe(false);
      expect(tela.visao().hasAttribute('aria-busy')).toBe(false);
    });

    it('CA-08: vazio com filtro, "Limpar filtros" volta a "todos"', async () => {
      const tela = await criar();
      tela.listar.mockResolvedValueOnce(pagina([], 0));

      await tela.escolherChip('Bebidas');

      expect(tela.texto(tela.um('.visao mat-card p'))).toBe('Nenhum produto encontrado');
      expect(tela.um('mat-paginator')).toBeNull();
      expect(tela.um('[role="list"]')).toBeNull();

      await tela.clicar('Limpar filtros');

      expect(tela.ultimaConsulta()).toEqual(INICIAL);
      const [todos] = await tela.chips();
      expect(await todos.isSelected()).toBe(true);
      expect(tela.nomes()).toHaveLength(4);
    });

    it('Estados (Vazio): sem filtro, não há "Limpar filtros"; o subtítulo mostra 0', async () => {
      const duble = dubles();
      duble.listar.mockResolvedValue(pagina([], 0));

      const tela = await criar(duble);

      expect(tela.texto(tela.um('.visao mat-card p'))).toBe('Nenhum produto encontrado');
      expect(tela.um('.visao button')).toBeNull();
      expect(tela.um('mat-paginator')).toBeNull();
      expect(tela.subtitulo()).toBe('0 produtos cadastrados');
    });

    it('CA-09: na falha, mostra o erro; "Tentar de novo" repete a consulta; a reposição continua', async () => {
      const duble = dubles();
      duble.listar.mockRejectedValueOnce({ mensagem: 'detalhe interno' });
      const tela = await criar(duble);

      expect(tela.texto(tela.um('.visao mat-card p'))).toBe(ERRO);
      expect(tela.raiz.textContent).not.toContain('detalhe interno');
      expect(tela.um('mat-paginator')).toBeNull();
      expect(tela.subtitulo()).toBeNull();
      expect(await tela.chips()).toHaveLength(6);
      expect(await tela.linhasReposicao()).toHaveLength(3);

      await tela.clicar('Tentar de novo');

      expect(tela.listar).toHaveBeenCalledTimes(2);
      expect(tela.listar.mock.calls[1][0]).toEqual(INICIAL);
      expect(tela.nomes()).toHaveLength(4);
      expect(tela.reposicaoPendente).toHaveBeenCalledTimes(1);
    });

    it('CA-09 (Suposições): dois acionamentos seguidos de "Tentar de novo" fazem uma só consulta', async () => {
      const duble = dubles();
      duble.listar.mockRejectedValueOnce({ mensagem: 'x' });
      const tela = await criar(duble);
      tela.listar.mockReturnValue(pendente());

      await tela.clicarDuasVezes('.visao app-mensagem-estado button');

      expect(tela.listar).toHaveBeenCalledTimes(2);
    });
  });

  describe('reposição', () => {
    it('CA-10: o cartão mostra as 3 linhas de reposição, na ordem', async () => {
      const tela = await criar();

      const linhas = await tela.linhasReposicao();

      expect(linhas).toHaveLength(3);
      expect(linhas.map((l) => l['produto'].includes('Suco'))).toEqual([true, false, false]);
      expect(linhas[2]['produto']).toContain('Açúcar');
      expect(tela.reposicao().querySelector('app-tabela-reposicao')).not.toBeNull();
    });

    it('CA-10: na falha, o cartão mostra o erro, a grade continua e "Tentar de novo" recarrega', async () => {
      const duble = dubles();
      duble.reposicaoPendente.mockRejectedValueOnce({ mensagem: 'x' });
      const tela = await criar(duble);

      expect(tela.texto(tela.reposicao().querySelector('app-mensagem-estado p'))).toBe(ERRO);
      expect(tela.nomes()).toHaveLength(4);
      expect(getComputedStyle(tela.reposicao().querySelector('mat-card-content')!).padding).toBe(
        '0px',
      );

      await tela.clicar('Tentar de novo', 'mat-card');

      expect(tela.reposicaoPendente).toHaveBeenCalledTimes(2);
      expect(await tela.linhasReposicao()).toHaveLength(3);
      expect(tela.listar).toHaveBeenCalledTimes(1);
    });

    it('CA-10 (Suposições): dois acionamentos seguidos de "Tentar de novo" fazem uma só chamada', async () => {
      const duble = dubles();
      duble.reposicaoPendente.mockRejectedValueOnce({ mensagem: 'x' });
      const tela = await criar(duble);
      tela.reposicaoPendente.mockReturnValue(pendente());

      await tela.clicarDuasVezes('mat-card-content app-mensagem-estado button');

      expect(tela.reposicaoPendente).toHaveBeenCalledTimes(2);
    });

    it('Estados (Carregando reposição): título normal, 3 linhas de skeleton, produtos já exibidos', async () => {
      const duble = dubles();
      duble.reposicaoPendente.mockReturnValue(pendente());

      const tela = await criar(duble);
      const cartao = tela.reposicao();

      expect(cartao.querySelectorAll('app-skeleton > div')).toHaveLength(3);
      expect(cartao.querySelector('mat-card-content')!.getAttribute('aria-busy')).toBe('true');
      expect(getComputedStyle(cartao.querySelector('mat-card-content')!).padding).toBe('18px');
      expect(tela.nomes()).toHaveLength(4);
      expect(tela.subtitulo()).toBe('328 produtos cadastrados');
    });

    it('Estados (Vazio reposição): a tabela de reposição trata a lista vazia', async () => {
      const duble = dubles();
      duble.reposicaoPendente.mockResolvedValue([]);

      const tela = await criar(duble);

      expect(tela.texto(tela.reposicao().querySelector('app-tabela-reposicao p'))).toBe(
        'Nenhum produto com reposição pendente',
      );
      expect(getComputedStyle(tela.reposicao().querySelector('mat-card-content')!).padding).toBe(
        '0px',
      );
    });

    it.each(['carregando', 'erro', 'vazia', 'pronta'])(
      'CA-11: com a reposição %s, "Gerar ordem de compra" só habilita quando há linhas',
      async (situacao) => {
        const duble = dubles();
        if (situacao === 'carregando') {
          duble.reposicaoPendente.mockReturnValue(pendente());
        } else if (situacao === 'erro') {
          duble.reposicaoPendente.mockRejectedValue({ mensagem: 'x' });
        } else if (situacao === 'vazia') {
          duble.reposicaoPendente.mockResolvedValue([]);
        }

        const tela = await criar(duble);

        const botao = await tela.botao('Gerar ordem de compra');
        expect(await botao.isDisabled()).toBe(situacao !== 'pronta');
      },
    );
  });

  describe('acessibilidade e layout', () => {
    it('Interação: a grade é uma lista "Produtos" com um item por cartão', async () => {
      const tela = await criar();

      const lista = tela.um('[role="list"]')!;
      expect(lista.getAttribute('aria-label')).toBe('Produtos');
      const itens = Array.from(lista.children);
      expect(itens).toHaveLength(4);
      for (const item of itens) {
        expect(item.getAttribute('role')).toBe('listitem');
        expect(item.querySelectorAll('app-cartao-produto')).toHaveLength(1);
      }
    });

    it('Interação: a ordem de foco vai do seletor de visão a "Gerar ordem de compra"', async () => {
      const tela = await criar();
      const regioes = [
        'app-seletor-segmentado',
        'button[mat-flat-button]:not(app-cartao-produto *, .botao-destaque)',
        'app-chips-filtro',
        '[role="list"]',
        'mat-paginator',
        '.botao-destaque',
      ];
      const visitadas: string[] = [];
      tela.um('app-seletor-segmentado button')!.focus();

      for (let passo = 0; passo < 60; passo++) {
        const atual = document.activeElement!;
        if (!tela.raiz.contains(atual)) {
          break;
        }
        const regiao = regioes.find((seletor) => atual.closest(seletor))!;
        if (visitadas.at(-1) !== regiao) {
          visitadas.push(regiao);
        }
        await userEvent.tab();
      }

      expect(visitadas).toEqual(regioes);
    });

    it.each([
      [1280, 4],
      [1101, 4],
      [1100, 2],
      [760, 2],
      [375, 2],
    ])('CA-12: com %ipx de largura, a grade tem %i colunas de 16px', async (largura, colunas) => {
      await page.viewport(largura, 800);
      const tela = await criar();
      const estilo = getComputedStyle(tela.um('[role="list"]')!);

      expect(estilo.gridTemplateColumns.split(' ')).toHaveLength(colunas);
      expect(estilo.columnGap).toBe('16px');
      expect(estilo.rowGap).toBe('16px');
    });

    it('CA-12 (Estados): os cartões carregando seguem as mesmas colunas', async () => {
      await page.viewport(1100, 800);
      const duble = dubles();
      duble.listar.mockReturnValue(pendente());
      const tela = await criar(duble);

      const grade = tela.visao().firstElementChild!;
      expect(getComputedStyle(grade).gridTemplateColumns.split(' ')).toHaveLength(2);
    });

    it('Comportamento (espaçamento): 16px abaixo dos chips, acima do paginador e da reposição', async () => {
      const tela = await criar();
      const caixa = (seletor: string) => tela.um(seletor)!.getBoundingClientRect();

      expect(caixa('.visao').top - caixa('mat-chip-option').bottom).toBeCloseTo(16, 0);
      expect(caixa('mat-paginator').top - caixa('.visao').bottom).toBeCloseTo(16, 0);
      expect(
        tela.reposicao().getBoundingClientRect().top - caixa('mat-paginator').bottom,
      ).toBeCloseTo(16, 0);
    });

    it('Comportamento (cartões com tabela): sem padding no corpo, na lista e na reposição', async () => {
      const tela = await criar();
      await tela.escolherVisao('Lista');
      const corpos = tela.todos('mat-card-content');

      expect(corpos).toHaveLength(2);
      for (const corpo of corpos) {
        expect(getComputedStyle(corpo).padding).toBe('0px');
      }
    });

    it('Responsividade: em 375px as tabelas rolam na horizontal dentro do próprio contêiner', async () => {
      await page.viewport(375, 800);
      const tela = await criar();
      await tela.escolherVisao('Lista');
      const tabelas = tela.todos('table');

      expect(tabelas).toHaveLength(2);
      for (const tabela of tabelas) {
        const rolagem = tabela.parentElement!;
        const cartao = tabela.closest('mat-card')!;
        expect(rolagem.scrollWidth).toBeGreaterThan(rolagem.clientWidth);
        expect(cartao.scrollWidth).toBeLessThanOrEqual(cartao.clientWidth);
        expect(cartao.getBoundingClientRect().right).toBeLessThanOrEqual(
          tela.raiz.getBoundingClientRect().right,
        );
      }
    });
  });

  describe.each(['claro', 'escuro'] as TemaDeTeste[])('cores no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const camada = (alvo: Element) =>
      getComputedStyle(alvo.querySelector('.mat-mdc-button-persistent-ripple')!, '::before')
        .opacity;

    it('COR: CA-14 título do cartão de reposição e botão destaque, no padrão e no hover', async () => {
      definirTema(tema);
      const tela = await criar();
      const titulo = tela.reposicao().querySelector('h2')!;
      const botao = tela.um('button.botao-destaque')!;

      expect(corDe(titulo, 'color')).toBe(cor('--cor-texto'));
      expect(corDe(botao, 'background-color')).toBe(cor('--cor-destaque'));
      expect(corDe(botao, 'color')).toBe(cor('--cor-texto-sobre-destaque'));

      await userEvent.hover(botao);
      expect(corDe(botao, 'background-color')).toBe(cor('--cor-destaque'));
      expect(corDe(botao, 'color')).toBe(cor('--cor-texto-sobre-destaque'));
      expect(camada(botao)).toBe('0');
    });

    it('COR: (Estados) botão destaque desabilitado mantém as cores, com opacidade .45', async () => {
      definirTema(tema);
      const duble = dubles();
      duble.reposicaoPendente.mockResolvedValue([]);
      const tela = await criar(duble);
      const botao = tela.um('button.botao-destaque')!;

      expect(corDe(botao, 'background-color')).toBe(cor('--cor-destaque'));
      expect(corDe(botao, 'color')).toBe(cor('--cor-texto-sobre-destaque'));
      expect(getComputedStyle(botao).opacity).toBe('0.45');
    });

    it('COR: (Cabeçalho) "+ Cadastrar produto" é primário, no padrão e no hover', async () => {
      definirTema(tema);
      const tela = await criar();
      const botao = tela.todos('app-cabecalho-pagina button[mat-flat-button]')[0];

      expect(corDe(botao, 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(botao, 'color')).toBe(cor('--cor-texto-sobre-primaria'));

      await userEvent.hover(botao);
      expect(corDe(botao, 'background-color')).toBe(cor('--cor-primaria-escura'));
      expect(camada(botao)).toBe('0');
    });

    it('COR: (Interação) foco por teclado nos botões da tela, sem camada de estado', async () => {
      definirTema(tema);
      const tela = await criar();
      const cadastrar = tela.todos('app-cabecalho-pagina button[mat-flat-button]')[0];
      const gerar = tela.um('button.botao-destaque')!;

      for (const alvo of [cadastrar, gerar]) {
        // Chega ao alvo com Tab a partir do elemento anterior, para o foco ser de teclado.
        const antes = document.createElement('button');
        alvo.before(antes);
        try {
          antes.focus();
          await userEvent.tab();
          expect(document.activeElement).toBe(alvo);
          expect(getComputedStyle(alvo).outlineStyle).toBe('solid');
          expect(getComputedStyle(alvo).outlineWidth).toBe('2px');
          expect(corDe(alvo, 'outline-color')).toBe(cor('--cor-foco'));
          expect(camada(alvo)).toBe('0');
        } finally {
          antes.remove();
        }
      }
    });

    it('COR: (Suposições) fundo e texto do intervalo do paginador', async () => {
      definirTema(tema);
      const tela = await criar();

      expect(corDe(tela.um('mat-paginator')!, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(tela.um('.mat-mdc-paginator-range-label')!, 'color')).toBe(
        cor('--cor-texto-suave'),
      );
    });

    it('COR: (Estados) fundo e borda dos cartões nos estados da visão e da reposição', async () => {
      definirTema(tema);
      const duble = dubles();
      duble.listar.mockReturnValueOnce(pendente());
      const tela = await criar(duble);
      const conferir = () => {
        const cartoes = tela.todos('mat-card:not(app-cartao-produto mat-card)');
        expect(cartoes.length).toBeGreaterThan(1);
        for (const cartao of cartoes) {
          expect(corDe(cartao, 'background-color')).toBe(cor('--cor-superficie'));
          expect(corDe(cartao, 'border-top-color')).toBe(cor('--cor-borda'));
        }
      };

      conferir();
      tela.listar.mockRejectedValueOnce({ mensagem: 'x' });
      await tela.escolherVisao('Lista');
      conferir();
      tela.listar.mockResolvedValueOnce(pagina([], 0));
      await tela.clicar('Tentar de novo');
      conferir();
      await tela.escolherVisao('Cartões');
      await tela.escolherVisao('Lista');
      conferir();
    });
  });
});
