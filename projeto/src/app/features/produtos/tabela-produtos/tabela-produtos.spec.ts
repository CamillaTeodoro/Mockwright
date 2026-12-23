import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatChipHarness } from '@angular/material/chips/testing';
import { MatProgressBarHarness } from '@angular/material/progress-bar/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { MatTooltipHarness } from '@angular/material/tooltip/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { normalizarTexto } from '../../../../testing/texto';
import { Produto } from '../../../core/modelos';
import { TabelaProdutos } from './tabela-produtos';

const CATEGORIA_LONGA = 'Produtos de limpeza e higiene para uso institucional e industrial';

function produto(sku: string, parcial: Partial<Produto> = {}): Produto {
  return {
    sku,
    nome: 'Café torrado 500 g',
    categoria: 'Grãos',
    preco: 18.9,
    estoque: 1240,
    percentualEstoque: 82,
    situacao: 'em-estoque',
    podeRepor: true,
    imagemUrl: null,
    ...parcial,
  };
}

const PRODUTOS: Produto[] = [
  produto('10231'),
  produto('10232', {
    nome: 'Leite integral 1 L',
    categoria: 'Laticínios',
    preco: 5.49,
    estoque: 86,
    percentualEstoque: 18,
    situacao: 'estoque-baixo',
  }),
  produto('10233', {
    nome: 'Suco de uva 1,5 L',
    categoria: 'Bebidas',
    preco: 1234.5,
    estoque: 0,
    percentualEstoque: 0,
    situacao: 'em-falta',
  }),
  produto('10234', {
    nome: 'Detergente neutro 500 ml',
    categoria: 'Limpeza',
    preco: 2.79,
    estoque: 640,
    percentualEstoque: 64,
    podeRepor: false,
  }),
];

let fixture: ComponentFixture<TabelaProdutos>;
let raiz: HTMLElement;
let loader: HarnessLoader;
let editados: Produto[];
let repostos: Produto[];

async function renderizar(produtos: Produto[] = PRODUTOS): Promise<void> {
  fixture = TestBed.createComponent(TabelaProdutos);
  raiz = fixture.nativeElement as HTMLElement;
  loader = TestbedHarnessEnvironment.loader(fixture);
  editados = [];
  repostos = [];
  fixture.componentInstance.editar.subscribe((p) => editados.push(p));
  fixture.componentInstance.repor.subscribe((p) => repostos.push(p));
  fixture.componentRef.setInput('produtos', produtos);
  await fixture.whenStable();
  // A fonte dos ícones muda o leiaute; sem esperar, o ponteiro pode sair do alvo.
  await document.fonts.ready;
}

const um = (seletor: string): HTMLElement => {
  const elemento = raiz.querySelector<HTMLElement>(seletor);
  expect(elemento, seletor).not.toBeNull();
  return elemento as HTMLElement;
};
const todos = (seletor: string) => Array.from(raiz.querySelectorAll<HTMLElement>(seletor));
const botao = (nome: string) =>
  page.getByRole('button', { name: nome, exact: true }).element() as HTMLButtonElement;

async function linhas(): Promise<string[]> {
  const tabela = await loader.getHarness(MatTableHarness);
  const corpo = await tabela.getRows();
  return Promise.all(
    corpo.map(async (linha) => {
      const celulas = await linha.getCells();
      const textos = await Promise.all(celulas.map((c) => c.getText()));
      return normalizarTexto(textos.join(' | ')).replace(/\s+/g, ' ');
    }),
  );
}

beforeEach(async () => {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  // Ponteiro em ponto neutro: um teste anterior pode tê-lo deixado sobre um elemento.
  await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
});

describe('TabelaProdutos', () => {
  it('CA-01: 4 produtos geram 4 linhas com nome, SKU, categoria, quantidade, situação e preço', async () => {
    await renderizar();

    const tabela = await loader.getHarness(MatTableHarness);
    const [cabecalho] = await tabela.getHeaderRows();
    expect(await cabecalho.getCellTextByColumnName()).toMatchObject({
      produto: 'Produto',
      categoria: 'Categoria',
      estoque: 'Estoque',
      situacao: 'Situação',
      preco: 'Preço',
    });

    const colunas = await Promise.all(
      (await tabela.getRows()).map((linha) => linha.getCellTextByColumnName()),
    );
    expect(
      colunas.map((c) => ({
        categoria: c['categoria'],
        estoque: normalizarTexto(c['estoque']),
        situacao: c['situacao'],
        preco: normalizarTexto(c['preco']),
      })),
    ).toEqual([
      { categoria: 'Grãos', estoque: '1.240 un.', situacao: 'Em estoque', preco: 'R$ 18,90' },
      { categoria: 'Laticínios', estoque: '86 un.', situacao: 'Estoque baixo', preco: 'R$ 5,49' },
      { categoria: 'Bebidas', estoque: '0 un.', situacao: 'Em falta', preco: 'R$ 1.234,50' },
      { categoria: 'Limpeza', estoque: '640 un.', situacao: 'Em estoque', preco: 'R$ 2,79' },
    ]);
    // A célula do produto é composta: nome e SKU são lidos separados do ícone sem imagem.
    const texto = (seletor: string) => todos(seletor).map((e) => e.textContent?.trim());
    expect(texto('td.cdk-column-produto .nome')).toEqual([
      'Café torrado 500 g',
      'Leite integral 1 L',
      'Suco de uva 1,5 L',
      'Detergente neutro 500 ml',
    ]);
    expect(texto('td.cdk-column-produto .sku')).toEqual([
      'SKU 10231',
      'SKU 10232',
      'SKU 10233',
      'SKU 10234',
    ]);
  });

  it('CA-01: a barra de estoque e a imagem recebem os dados do produto da linha', async () => {
    await renderizar([produto('1', { imagemUrl: 'assets/produtos/cafe.svg' }), PRODUTOS[1]]);

    const barras = await loader.getAllHarnesses(MatProgressBarHarness);
    expect(await Promise.all(barras.map((b) => b.getValue()))).toEqual([82, 18]);
    const fotos = page.getByRole('img', { name: /^Foto do produto/ }).elements();
    expect(fotos.map((f) => f.getAttribute('alt') ?? f.getAttribute('aria-label'))).toEqual([
      'Foto do produto: Café torrado 500 g',
      'Foto do produto: Leite integral 1 L',
    ]);
    expect(fotos[0].getAttribute('src')).toBe('assets/produtos/cafe.svg');
  });

  it('CA-02: "Editar" emite editar com o produto da linha', async () => {
    await renderizar();

    await userEvent.click(botao('Editar Leite integral 1 L'));

    expect(editados).toEqual([PRODUTOS[1]]);
    expect(editados[0]).toBe(PRODUTOS[1]);
    expect(repostos).toEqual([]);
  });

  it('CA-03: com podeRepor=true, "Repor" emite repor com o produto da linha', async () => {
    await renderizar();

    await userEvent.click(botao('Repor Suco de uva 1,5 L'));

    expect(repostos).toEqual([PRODUTOS[2]]);
    expect(repostos[0]).toBe(PRODUTOS[2]);
    expect(editados).toEqual([]);
  });

  it('CA-03: com podeRepor=false, "Repor" fica desabilitado e não emite', async () => {
    await renderizar();

    const harness = await loader.getHarness(
      MatButtonHarness.with({ selector: '[aria-label="Repor Detergente neutro 500 ml"]' }),
    );
    expect(await harness.isDisabled()).toBe(true);
    await harness.click();
    botao('Repor Detergente neutro 500 ml').click();

    expect(repostos).toEqual([]);
    expect(botao('Repor Café torrado 500 g').disabled).toBe(false);
    expect(botao('Editar Detergente neutro 500 ml').disabled).toBe(false);
  });

  it('Estados (padrão): colunas na ordem da spec, com "Ações" sem texto visível', async () => {
    await renderizar();

    const colunas = page.getByRole('columnheader').elements();
    expect(colunas.map((c) => c.textContent?.trim())).toEqual([
      'Produto',
      'Categoria',
      'Estoque',
      'Situação',
      'Preço',
      '',
    ]);
    expect(page.getByRole('columnheader', { name: 'Ações' }).elements()).toEqual([colunas[5]]);
  });

  it('Estados (padrão): preço à direita, no título e nas células, com algarismos tabulares', async () => {
    await renderizar();

    expect(getComputedStyle(um('th.num')).textAlign).toBe('right');
    const celulas = todos('td.num');
    expect(celulas).toHaveLength(4);
    for (const celula of celulas) {
      expect(getComputedStyle(celula).textAlign).toBe('right');
      expect(getComputedStyle(celula).fontVariantNumeric).toBe('tabular-nums');
    }
  });

  it('Estados (padrão): "Editar" secundário e "Repor" primário, lado a lado com 8px', async () => {
    await renderizar();

    const editar = await loader.getAllHarnesses(MatButtonHarness.with({ text: 'Editar' }));
    const repor = await loader.getAllHarnesses(MatButtonHarness.with({ text: 'Repor' }));
    expect(editar).toHaveLength(4);
    expect(repor).toHaveLength(4);
    expect(await editar[0].getAppearance()).toBe('outlined');
    expect(await repor[0].getAppearance()).toBe('filled');

    const a = botao('Editar Café torrado 500 g').getBoundingClientRect();
    const b = botao('Repor Café torrado 500 g').getBoundingClientRect();
    expect(b.left - a.right).toBeCloseTo(8, 1);
    expect(b.top).toBe(a.top);

    // Suposição: ações alinhadas à direita da célula.
    const celula = botao('Repor Café torrado 500 g').closest('td') as HTMLElement;
    const recuo = parseFloat(getComputedStyle(celula).paddingRight);
    expect(celula.getBoundingClientRect().right - recuo).toBeCloseTo(b.right, 0);
  });

  it('Entradas: exibe os produtos na ordem recebida e acompanha a troca da lista', async () => {
    await renderizar([PRODUTOS[2], PRODUTOS[0]]);
    expect((await linhas()).map((l) => /SKU (\d+)/.exec(l)?.[1])).toEqual(['10233', '10231']);

    fixture.componentRef.setInput('produtos', [PRODUTOS[1]]);
    await fixture.whenStable();

    expect((await linhas()).map((l) => /SKU (\d+)/.exec(l)?.[1])).toEqual(['10232']);
    await userEvent.click(botao('Editar Leite integral 1 L'));
    expect(editados).toEqual([PRODUTOS[1]]);
  });

  it('Entradas: lista vazia mostra só o cabeçalho (o estado vazio é da tela)', async () => {
    await renderizar([]);

    expect(page.getByRole('columnheader').elements()).toHaveLength(6);
    expect(await linhas()).toEqual([]);
    expect(page.getByRole('button').elements()).toHaveLength(0);
    expect(page.getByRole('status').elements()).toHaveLength(0);
  });

  it('Fora de escopo: sem ordenação, seleção nem paginação', async () => {
    await renderizar();

    expect(todos('th[aria-sort]')).toHaveLength(0);
    expect(page.getByRole('checkbox').elements()).toHaveLength(0);
    expect(page.getByRole('navigation').elements()).toHaveLength(0);
    expect(page.getByRole('button').elements()).toHaveLength(8);
  });

  it('Acessibilidade: a tabela tem o nome "Produtos"', async () => {
    await renderizar();

    expect(page.getByRole('table', { name: 'Produtos', exact: true }).elements()).toHaveLength(1);
  });

  it('Acessibilidade: Tab segue Editar, Repor por linha, pulando o desabilitado', async () => {
    await renderizar([PRODUTOS[3], PRODUTOS[0]]);

    const ordem = [
      'Editar Detergente neutro 500 ml',
      'Editar Café torrado 500 g',
      'Repor Café torrado 500 g',
    ];
    for (const nome of ordem) {
      await userEvent.tab();
      expect(document.activeElement).toBe(botao(nome));
      expect(getComputedStyle(botao(nome)).outlineStyle).toBe('solid');
      expect(getComputedStyle(botao(nome)).outlineWidth).toBe('2px');
      expect(getComputedStyle(botao(nome)).outlineOffset).toBe('2px');
    }
  });

  it('Acessibilidade: Enter e Espaço acionam os botões', async () => {
    await renderizar([PRODUTOS[0]]);

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    await userEvent.keyboard(' ');

    expect(editados).toEqual([PRODUTOS[0]]);
    expect(repostos).toEqual([PRODUTOS[0]]);
  });

  it('Estados (padrão): categoria longa é truncada em uma linha, com dica do texto completo', async () => {
    await renderizar([produto('1', { categoria: CATEGORIA_LONGA })]);

    const categoria = um('.categoria');
    const estilo = getComputedStyle(categoria);
    expect(categoria.getBoundingClientRect().width).toBe(220);
    expect(categoria.scrollWidth).toBeGreaterThan(categoria.clientWidth);
    expect(estilo.textOverflow).toBe('ellipsis');
    expect(estilo.overflowX).toBe('hidden');
    expect(estilo.whiteSpace).toBe('nowrap');

    const dica = await loader.getHarness(MatTooltipHarness.with({ selector: '.categoria' }));
    await dica.show();
    expect(await dica.getTooltipText()).toBe(CATEGORIA_LONGA);
  });

  describe('Responsividade', () => {
    afterEach(async () => {
      await page.viewport(1280, 800);
    });

    it('Responsividade: em 1280px a tabela cabe no contêiner sem rolagem', async () => {
      await renderizar();

      expect(um('.rolagem').scrollWidth).toBe(um('.rolagem').clientWidth);
    });

    it.each([760, 375])(
      'Responsividade: em %ipx a tabela rola na horizontal dentro do contêiner',
      async (largura) => {
        await page.viewport(largura, 800);
        await renderizar();

        const rolagem = um('.rolagem');
        expect(getComputedStyle(rolagem).overflowX).toBe('auto');
        expect(rolagem.scrollWidth).toBeGreaterThan(rolagem.clientWidth);
        expect(rolagem.getBoundingClientRect().width).toBeLessThanOrEqual(largura);
        rolagem.scrollLeft = rolagem.scrollWidth;
        expect(botao('Repor Café torrado 500 g').getBoundingClientRect().right).toBeLessThanOrEqual(
          rolagem.getBoundingClientRect().right,
        );
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(largura);
      },
    );

    it('Responsividade: em uma grade estreita a tabela não alarga a coluna', async () => {
      await renderizar();
      const grade = document.createElement('div');
      grade.style.cssText = 'display: grid; width: 343px';
      raiz.parentElement?.appendChild(grade);
      grade.appendChild(raiz);

      try {
        expect(raiz.getBoundingClientRect().width).toBe(343);
        expect(um('.rolagem').scrollWidth).toBeGreaterThan(um('.rolagem').clientWidth);
      } finally {
        grade.remove();
      }
    });
  });
});

describe.each<TemaDeTeste>(['claro', 'escuro'])('TabelaProdutos no tema %s', (tema) => {
  const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
  const TRANSPARENTE = 'rgba(0, 0, 0, 0)';
  const camadaDeEstado = (elemento: Element) =>
    getComputedStyle(elemento.querySelector('.mat-mdc-button-persistent-ripple')!, '::before')
      .opacity;

  beforeEach(() => {
    definirTema(tema);
  });

  afterEach(() => {
    definirTema('claro');
  });

  it('COR: CA-04 cabeçalho, células e borda de linha', async () => {
    await renderizar();

    const cabecalhos = todos('th');
    expect(cabecalhos).toHaveLength(6);
    for (const cabecalho of cabecalhos) {
      expect(corDe(cabecalho, 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(cabecalho, 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(cabecalho, 'border-bottom-color')).toBe(cor('--cor-borda'));
    }
    for (const celula of todos('td')) {
      expect(corDe(celula, 'color')).toBe(cor('--cor-texto'));
    }
    // A última linha não tem borda própria (o cartão da tela fecha a tabela).
    for (const celula of todos('tr[mat-row]:not(:last-child) td')) {
      expect(corDe(celula, 'border-bottom-color')).toBe(cor('--cor-borda'));
      expect(getComputedStyle(celula).borderBottomWidth).toBe('1px');
    }
    for (const celula of todos('tr[mat-row]:last-child td')) {
      expect(getComputedStyle(celula).borderBottomWidth).toBe('0px');
    }
    expect(corDe(um('.categoria'), 'color')).toBe(cor('--cor-texto'));
    expect(corDe(um('table'), 'background-color')).toBe(cor('--cor-superficie'));
  });

  it('COR: Estados (padrão) nome, SKU e quantidade nas células compostas', async () => {
    await renderizar([PRODUTOS[0]]);

    expect(corDe(um('app-celula-produto .nome'), 'color')).toBe(cor('--cor-texto'));
    expect(corDe(um('app-celula-produto .sku'), 'color')).toBe(cor('--cor-texto-suave'));
    expect(corDe(um('app-barra-estoque span'), 'color')).toBe(cor('--cor-texto'));
  });

  it('COR: Estados (padrão) barra de estoque pela situação', async () => {
    await renderizar();

    const preenchimentos = todos(
      '.mdc-linear-progress__primary-bar .mdc-linear-progress__bar-inner',
    );
    expect(preenchimentos).toHaveLength(4);
    expect(preenchimentos.map((p) => corDe(p, 'border-top-color'))).toEqual([
      cor('--cor-sucesso'),
      cor('--cor-destaque'),
      TRANSPARENTE,
      cor('--cor-sucesso'),
    ]);
    for (const trilho of todos('.mdc-linear-progress__buffer-bar')) {
      expect(corDe(trilho, 'background-color')).toBe(cor('--cor-borda'));
    }
  });

  it('COR: Estados (padrão) etiquetas com o tom de cada situação', async () => {
    await renderizar();

    const harnesses = await loader.getAllHarnesses(MatChipHarness);
    expect(harnesses).toHaveLength(4);
    const tons = ['sucesso', 'alerta', 'erro', 'sucesso'] as const;
    todos('mat-chip').forEach((etiqueta, indice) => {
      const texto = etiqueta.querySelector('.mdc-evolution-chip__text-label') ?? etiqueta;
      expect(corDe(texto, 'color')).toBe(cor(`--cor-${tons[indice]}-texto`));
      expect(corDe(etiqueta, 'background-color')).toBe(cor(`--cor-${tons[indice]}-fundo`));
    });
  });

  it('COR: Estados (padrão) botões em repouso', async () => {
    await renderizar([PRODUTOS[0]]);
    const editar = botao('Editar Café torrado 500 g');
    const repor = botao('Repor Café torrado 500 g');

    expect(corDe(editar, 'background-color')).toBe(cor('--cor-superficie'));
    expect(corDe(editar, 'border-top-color')).toBe(cor('--cor-borda'));
    expect(corDe(editar, 'color')).toBe(cor('--cor-texto'));
    expect(corDe(repor, 'background-color')).toBe(cor('--cor-primaria'));
    expect(corDe(repor, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
  });

  it('COR: Estados (desabilitado) "Repor" mantém as cores com opacidade .45', async () => {
    await renderizar([PRODUTOS[3]]);
    const repor = botao('Repor Detergente neutro 500 ml');

    expect(corDe(repor, 'background-color')).toBe(cor('--cor-primaria'));
    expect(corDe(repor, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    expect(getComputedStyle(repor).opacity).toBe('0.45');

    await userEvent.hover(repor, { force: true });

    expect(corDe(repor, 'background-color')).toBe(cor('--cor-primaria'));
    expect(camadaDeEstado(repor)).toBe('0');
  });

  it('COR: Estados (padrão) hover da linha', async () => {
    await renderizar();
    const linha = um('tr[mat-row]');
    expect(corDe(linha, 'background-color')).toBe(cor('--cor-superficie'));

    await userEvent.hover(um('tr[mat-row] td.num'));

    await expect.poll(() => corDe(linha, 'background-color')).toBe(cor('--cor-superficie-suave'));
  });

  it('COR: Estados (padrão) hover de "Editar", sem camada de estado', async () => {
    await renderizar([PRODUTOS[0]]);
    const editar = botao('Editar Café torrado 500 g');

    await userEvent.hover(editar);

    expect(corDe(editar, 'border-top-color')).toBe(cor('--cor-primaria-texto'));
    expect(corDe(editar, 'color')).toBe(cor('--cor-primaria-texto'));
    expect(corDe(editar, 'background-color')).toBe(cor('--cor-superficie'));
    expect(camadaDeEstado(editar)).toBe('0');
  });

  it('COR: Estados (padrão) hover de "Repor", sem camada de estado', async () => {
    await renderizar([PRODUTOS[0]]);
    const repor = botao('Repor Café torrado 500 g');

    await userEvent.hover(repor);

    expect(corDe(repor, 'background-color')).toBe(cor('--cor-primaria-escura'));
    expect(corDe(repor, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    expect(camadaDeEstado(repor)).toBe('0');
  });

  it('COR: Acessibilidade foco dos botões em --cor-foco, sem camada de estado', async () => {
    await renderizar([PRODUTOS[0]]);

    for (const nome of ['Editar Café torrado 500 g', 'Repor Café torrado 500 g']) {
      await userEvent.tab();
      expect(document.activeElement).toBe(botao(nome));
      expect(corDe(botao(nome), 'outline-color')).toBe(cor('--cor-foco'));
      expect(camadaDeEstado(botao(nome))).toBe('0');
    }
  });

  it('COR: Estados (padrão) dica da categoria', async () => {
    await renderizar([produto('1', { categoria: CATEGORIA_LONGA })]);
    const dica = await loader.getHarness(MatTooltipHarness.with({ selector: '.categoria' }));

    await dica.show();

    const superficie = document.querySelector('.mat-mdc-tooltip-surface') as Element;
    expect(corDe(superficie, 'background-color')).toBe(cor('--cor-inversa-fundo'));
    expect(corDe(superficie, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
  });
});
