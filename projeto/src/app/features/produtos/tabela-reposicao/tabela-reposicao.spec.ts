import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatProgressBarHarness } from '@angular/material/progress-bar/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { MatTooltipHarness } from '@angular/material/tooltip/testing';
import { page, userEvent } from 'vitest/browser';
import { ReposicaoPendente } from '../../../core/modelos';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { normalizarTexto } from '../../../../testing/texto';
import { TabelaReposicao } from './tabela-reposicao';

const VAZIO = 'Nenhum produto com reposição pendente';
const NOME_LONGO = 'Cooperativa Agroindustrial dos Produtores do Alto Vale do Rio Verde Ltda.';

const ITENS: ReposicaoPendente[] = [
  {
    sku: '30882',
    nome: 'Suco de laranja integral 900 ml',
    imagemUrl: 'assets/produtos/suco.svg',
    fornecedor: 'Cítricos do Vale',
    estoque: 0,
    percentualEstoque: 0,
    situacao: 'em-falta',
    minimo: 120,
    sugestaoCompra: 480,
    previsao: '2026-12-27',
  },
  {
    sku: '20417',
    nome: 'Leite integral 1 L (caixa com 12)',
    imagemUrl: 'assets/produtos/leite.svg',
    fornecedor: 'Laticínios Campo Novo',
    estoque: 36,
    percentualEstoque: 18,
    situacao: 'estoque-baixo',
    minimo: 200,
    sugestaoCompra: 600,
    previsao: '2026-12-24',
  },
  {
    sku: '10377',
    nome: 'Açúcar cristal 5 kg',
    imagemUrl: null,
    fornecedor: 'Usina Três Rios',
    estoque: 54,
    percentualEstoque: 27,
    situacao: 'estoque-baixo',
    minimo: 200,
    sugestaoCompra: 300,
    previsao: '2026-12-29',
  },
];

const item = (parcial: Partial<ReposicaoPendente> = {}): ReposicaoPendente => ({
  ...ITENS[0],
  ...parcial,
});

let fixture: ComponentFixture<TabelaReposicao>;
let raiz: HTMLElement;
let loader: HarnessLoader;

async function renderizar(itens: ReposicaoPendente[] = ITENS): Promise<void> {
  fixture = TestBed.createComponent(TabelaReposicao);
  raiz = fixture.nativeElement as HTMLElement;
  loader = TestbedHarnessEnvironment.loader(fixture);
  fixture.componentRef.setInput('itens', itens);
  await fixture.whenStable();
}

const um = (seletor: string): HTMLElement => {
  const elemento = raiz.querySelector<HTMLElement>(seletor);
  expect(elemento, seletor).not.toBeNull();
  return elemento as HTMLElement;
};
const todos = (seletor: string) => Array.from(raiz.querySelectorAll<HTMLElement>(seletor));

/** Texto de cada célula por coluna; a célula do produto é lida por nome e SKU. */
async function linhas(): Promise<string[][]> {
  const tabela = await loader.getHarness(MatTableHarness);
  const corpo = await tabela.getRows();
  return Promise.all(
    corpo.map(async (linha) => {
      const celulas = await linha.getCells();
      return Promise.all(celulas.map(async (c) => normalizarTexto(await c.getText())));
    }),
  );
}

beforeEach(async () => {
  // Ponteiro fora da tabela, para um teste anterior não deixar uma linha em hover.
  await userEvent.unhover(document.body);
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
});

describe('TabelaReposicao', () => {
  it('CA-01: as 3 linhas do mockup mostram produto, SKU e demais colunas', async () => {
    await renderizar();

    const corpo = await linhas();
    expect(corpo).toHaveLength(3);
    ITENS.forEach((esperado, indice) => {
      expect(corpo[indice][0]).toContain(esperado.nome);
      expect(corpo[indice][0]).toContain(`SKU ${esperado.sku}`);
    });
    expect(corpo.map((linha) => linha.slice(1))).toEqual([
      ['Cítricos do Vale', '0 un.', '120', '480 un.', '27/12/2026'],
      ['Laticínios Campo Novo', '36 un.', '200', '600 un.', '24/12/2026'],
      ['Usina Três Rios', '54 un.', '200', '300 un.', '29/12/2026'],
    ]);
  });

  it('CA-02: mínimo sem unidade e sugestão com "un.", com separador de milhar', async () => {
    await renderizar([
      item({ minimo: 120, sugestaoCompra: 480 }),
      item({ minimo: 1200, sugestaoCompra: 1200 }),
    ]);

    expect((await linhas()).map((l) => [l[3], l[4]])).toEqual([
      ['120', '480 un.'],
      ['1.200', '1.200 un.'],
    ]);
  });

  it('CA-03: lista vazia mostra a mensagem e nenhuma tabela nem cabeçalho', async () => {
    await renderizar([]);

    expect(page.getByRole('status').element().textContent).toContain(VAZIO);
    expect(raiz.querySelector('table, th')).toBeNull();
    expect(raiz.querySelector('button')).toBeNull();
  });

  it('Estados: alterna entre tabela e vazio quando a entrada itens muda', async () => {
    await renderizar();
    expect(raiz.textContent).not.toContain(VAZIO);

    fixture.componentRef.setInput('itens', []);
    await fixture.whenStable();
    expect(raiz.querySelector('table')).toBeNull();

    fixture.componentRef.setInput('itens', [item({ fornecedor: 'Outro' })]);
    await fixture.whenStable();
    expect((await linhas()).map((l) => l[1])).toEqual(['Outro']);
    expect(raiz.textContent).not.toContain(VAZIO);
  });

  it('Estados (padrão): colunas na ordem da spec, com os números à direita', async () => {
    await renderizar();

    const colunas = page.getByRole('columnheader').elements();
    expect(colunas.map((c) => c.textContent?.trim())).toEqual([
      'Produto',
      'Fornecedor',
      'Estoque atual',
      'Mínimo',
      'Sugestão de compra',
      'Previsão',
    ]);
    const alinhamentos = (celulas: Element[]) => celulas.map((c) => getComputedStyle(c).textAlign);
    const esperado = ['left', 'left', 'left', 'right', 'right', 'left'];
    const emInicio = (lista: string[]) => lista.map((a) => (a === 'start' ? 'left' : a));
    expect(emInicio(alinhamentos(colunas))).toEqual(esperado);
    expect(emInicio(alinhamentos(todos('tr[mat-row]:first-of-type td')))).toEqual(esperado);
  });

  it('Estados (padrão): as colunas numéricas usam algarismos tabulares', async () => {
    await renderizar();

    const celulas = todos('td.num');
    expect(celulas).toHaveLength(6);
    for (const celula of celulas) {
      expect(getComputedStyle(celula).fontVariantNumeric).toBe('tabular-nums');
    }
  });

  it('Estados (padrão): a última linha não tem borda inferior', async () => {
    await renderizar();

    for (const celula of todos('tr[mat-row]:last-of-type td')) {
      expect(getComputedStyle(celula).borderBottomWidth).toBe('0px');
    }
  });

  it('Estados (padrão): estoque atual usa a barra com o percentual de cada item', async () => {
    await renderizar();

    const barras = await loader.getAllHarnesses(MatProgressBarHarness);

    expect(await Promise.all(barras.map((b) => b.getValue()))).toEqual([0, 18, 27]);
  });

  it('Estados (padrão): miniatura do produto, também para item sem imagem', async () => {
    await renderizar();

    const miniaturas = todos('app-imagem-produto');
    expect(miniaturas).toHaveLength(3);
    expect(miniaturas[0].querySelector('img')?.getAttribute('src')).toBe(ITENS[0].imagemUrl);
    expect(miniaturas[2].querySelector('img')).toBeNull();
    expect(
      page.getByRole('img', { name: 'Foto do produto: Açúcar cristal 5 kg' }).elements(),
    ).toHaveLength(1);
  });

  it('Entradas: exibe os itens na ordem recebida, sem reordenar', async () => {
    await renderizar([ITENS[2], ITENS[0], ITENS[1]]);

    expect((await linhas()).map((l) => l[1])).toEqual([
      'Usina Três Rios',
      'Cítricos do Vale',
      'Laticínios Campo Novo',
    ]);
  });

  it('Acessibilidade: a tabela tem o nome "Produtos com reposição pendente"', async () => {
    await renderizar();

    expect(
      page.getByRole('table', { name: 'Produtos com reposição pendente' }).elements(),
    ).toHaveLength(1);
  });

  it('Fora de escopo: não interativa, sem ordenação, seleção nem geração de ordem', async () => {
    await renderizar();

    expect(
      raiz.querySelectorAll('a, button, input, select, [tabindex]:not([tabindex="-1"])'),
    ).toHaveLength(0);
    expect(todos('th[aria-sort]')).toHaveLength(0);
    await userEvent.tab();
    expect(raiz.contains(document.activeElement)).toBe(false);
  });

  it('Estados (padrão): fornecedor longo é truncado em uma linha, com no máximo 220px', async () => {
    await renderizar([item({ fornecedor: NOME_LONGO })]);

    const fornecedor = um('.fornecedor');
    const estilo = getComputedStyle(fornecedor);
    expect(fornecedor.getBoundingClientRect().width).toBe(220);
    expect(fornecedor.scrollWidth).toBeGreaterThan(fornecedor.clientWidth);
    expect(estilo.textOverflow).toBe('ellipsis');
    expect(estilo.overflowX).toBe('hidden');
    expect(estilo.whiteSpace).toBe('nowrap');
  });

  it('Estados (padrão): o matTooltip do fornecedor mostra o texto completo', async () => {
    await renderizar([item({ fornecedor: NOME_LONGO })]);

    const dica = await loader.getHarness(MatTooltipHarness.with({ selector: '.fornecedor' }));
    await dica.show();

    expect(await dica.getTooltipText()).toBe(NOME_LONGO);
  });

  it('Estados (padrão): o matTooltip existe também quando o fornecedor cabe na coluna', async () => {
    await renderizar([item({ fornecedor: 'Cítricos do Vale' })]);
    const fornecedor = um('.fornecedor');
    expect(fornecedor.scrollWidth).toBe(fornecedor.clientWidth);

    const dica = await loader.getHarness(MatTooltipHarness.with({ selector: '.fornecedor' }));
    await dica.show();

    expect(await dica.getTooltipText()).toBe('Cítricos do Vale');
  });

  it('Responsividade: em tela larga o contêiner não cria rolagem quando a tabela cabe', async () => {
    await renderizar();

    const rolagem = um('.rolagem');
    expect(getComputedStyle(rolagem).overflowX).toBe('auto');
    expect(rolagem.scrollWidth).toBe(rolagem.clientWidth);
  });

  describe('Responsividade', () => {
    afterEach(async () => {
      await page.viewport(1280, 800);
    });

    it.each([760, 375])(
      'Responsividade: em %ipx a tabela rola na horizontal, sem quebrar os valores',
      async (largura) => {
        await page.viewport(largura, 800);
        await renderizar();

        const rolagem = um('.rolagem');
        expect(getComputedStyle(rolagem).overflowX).toBe('auto');
        expect(rolagem.scrollWidth).toBeGreaterThan(rolagem.clientWidth);
        expect(rolagem.getBoundingClientRect().width).toBeLessThanOrEqual(largura);
        for (const celula of todos('td')) {
          expect(getComputedStyle(celula).whiteSpace).toBe('nowrap');
        }
        rolagem.scrollLeft = rolagem.scrollWidth;
        expect(um('tr[mat-row] td:last-child').getBoundingClientRect().right).toBeLessThanOrEqual(
          rolagem.getBoundingClientRect().right + 1,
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

describe.each<TemaDeTeste>(['claro', 'escuro'])('TabelaReposicao no tema %s', (tema) => {
  const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);

  beforeEach(() => {
    definirTema(tema);
  });

  afterEach(async () => {
    await userEvent.unhover(document.body);
    definirTema('claro');
  });

  it('COR: CA-04 cabeçalho, células e bordas de linha', async () => {
    await renderizar();

    for (const cabecalho of todos('th')) {
      expect(corDe(cabecalho, 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(cabecalho, 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(cabecalho, 'border-bottom-color')).toBe(cor('--cor-borda'));
    }
    for (const celula of todos('td')) {
      expect(corDe(celula, 'color')).toBe(cor('--cor-texto'));
    }
    // A última linha não tem borda própria: quem fecha a tabela é o cartão.
    for (const celula of todos('tr[mat-row]:not(:last-of-type) td')) {
      expect(corDe(celula, 'border-bottom-color')).toBe(cor('--cor-borda'));
      expect(getComputedStyle(celula).borderBottomWidth).toBe('1px');
    }
    // Elementos que de fato pintam o texto dentro das células.
    for (const texto of todos('.fornecedor, app-celula-produto .nome, app-barra-estoque span')) {
      expect(corDe(texto, 'color')).toBe(cor('--cor-texto'));
    }
    for (const sku of todos('app-celula-produto .sku')) {
      expect(corDe(sku, 'color')).toBe(cor('--cor-texto-suave'));
    }
    expect(corDe(um('table'), 'background-color')).toBe(cor('--cor-superficie'));
  });

  it('COR: Estados (padrão) barra de estoque: trilho e preenchimento pela situação', async () => {
    await renderizar();

    const barras = todos('mat-progress-bar');
    for (const barra of barras) {
      const trilho = barra.querySelector('.mdc-linear-progress__buffer-bar') as Element;
      expect(corDe(trilho, 'background-color')).toBe(cor('--cor-borda'));
    }
    const preenchimento = (barra: Element) =>
      corDe(barra.querySelector('.mdc-linear-progress__bar-inner') as Element, 'border-top-color');
    expect(preenchimento(barras[0])).toBe('rgba(0, 0, 0, 0)');
    expect(preenchimento(barras[1])).toBe(cor('--cor-destaque'));
    expect(preenchimento(barras[2])).toBe(cor('--cor-destaque'));
  });

  it('COR: Estados (padrão) hover da linha', async () => {
    await renderizar();
    const linha = um('tr[mat-row]');

    await userEvent.hover(linha);

    expect(corDe(linha, 'background-color')).toBe(cor('--cor-superficie-suave'));
    expect(corDe(um('.fornecedor'), 'color')).toBe(cor('--cor-texto'));
  });

  it('COR: Estados (padrão) dica do nome do fornecedor', async () => {
    await renderizar([item({ fornecedor: NOME_LONGO })]);
    const dica = await loader.getHarness(MatTooltipHarness.with({ selector: '.fornecedor' }));

    await dica.show();

    const superficie = document.querySelector('.mat-mdc-tooltip-surface') as Element;
    expect(corDe(superficie, 'background-color')).toBe(cor('--cor-inversa-fundo'));
    expect(corDe(superficie, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
  });

  it('COR: Estados (vazio) mensagem em texto suave', async () => {
    await renderizar([]);

    expect(corDe(um('app-mensagem-estado p'), 'color')).toBe(cor('--cor-texto-suave'));
    expect(corDe(um('app-mensagem-estado mat-icon'), 'color')).toBe(cor('--cor-texto-suave'));
  });
});
