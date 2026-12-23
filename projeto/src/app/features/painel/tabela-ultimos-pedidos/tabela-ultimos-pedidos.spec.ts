import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatChipHarness } from '@angular/material/chips/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { MatTooltipHarness } from '@angular/material/tooltip/testing';
import { provideRouter } from '@angular/router';
import { page, userEvent } from 'vitest/browser';
import { Pedido } from '../../../core/modelos';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { normalizarTexto } from '../../../../testing/texto';
import { TabelaUltimosPedidos } from './tabela-ultimos-pedidos';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class TelaFalsa {}

const NOME_LONGO = 'Distribuidora de Alimentos e Bebidas Santa Terezinha do Vale Verde Ltda.';

function pedido(numero: number, parcial: Partial<Pedido> = {}): Pedido {
  return {
    numero,
    cliente: 'Mercado Bela Vista',
    data: '2026-12-22T09:14:00',
    itens: 3,
    pagamento: 'Pix',
    situacao: 'em-separacao',
    total: 3214.9,
    ...parcial,
  };
}

const PEDIDOS: Pedido[] = [
  pedido(10482),
  pedido(10481, { cliente: 'Padaria Dois Irmãos', situacao: 'em-transporte', total: 842 }),
  pedido(10480, {
    cliente: 'Empório Serra Azul',
    data: '2026-12-21T16:40:00',
    situacao: 'entregue',
    total: 5670.35,
  }),
  pedido(10479, {
    cliente: 'Restaurante Quintal',
    data: '2026-12-21T11:02:00',
    situacao: 'cancelado',
    total: 1108.6,
  }),
  pedido(10478, {
    cliente: 'Mercearia do Lago',
    data: '2026-12-20T08:30:00',
    situacao: 'entregue',
    total: 2390,
  }),
];

let fixture: ComponentFixture<TabelaUltimosPedidos>;
let raiz: HTMLElement;
let loader: HarnessLoader;

async function renderizar(pedidos: Pedido[] = PEDIDOS): Promise<void> {
  fixture = TestBed.createComponent(TabelaUltimosPedidos);
  raiz = fixture.nativeElement as HTMLElement;
  loader = TestbedHarnessEnvironment.loader(fixture);
  fixture.componentRef.setInput('pedidos', pedidos);
  await fixture.whenStable();
}

const um = (seletor: string): HTMLElement => {
  const elemento = raiz.querySelector<HTMLElement>(seletor);
  expect(elemento, seletor).not.toBeNull();
  return elemento as HTMLElement;
};
const todos = (seletor: string) => Array.from(raiz.querySelectorAll<HTMLElement>(seletor));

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

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [
      ...provedoresDeTeste(),
      provideRouter([{ path: 'pedidos/:numero', component: TelaFalsa }]),
    ],
  });
});

describe('TabelaUltimosPedidos', () => {
  it('CA-01: 5 pedidos geram 5 linhas com número, cliente, data, situação e total', async () => {
    await renderizar();

    expect(await linhas()).toEqual([
      ['#10482', 'Mercado Bela Vista', '22/12/2026', 'Em separação', 'R$ 3.214,90'],
      ['#10481', 'Padaria Dois Irmãos', '22/12/2026', 'Em transporte', 'R$ 842,00'],
      ['#10480', 'Empório Serra Azul', '21/12/2026', 'Entregue', 'R$ 5.670,35'],
      ['#10479', 'Restaurante Quintal', '21/12/2026', 'Cancelado', 'R$ 1.108,60'],
      ['#10478', 'Mercearia do Lago', '20/12/2026', 'Entregue', 'R$ 2.390,00'],
    ]);
  });

  it('CA-02: o número é um link para /pedidos/<numero>', async () => {
    await renderizar();

    for (const { numero } of PEDIDOS) {
      const link = page.getByRole('link', { name: `#${numero}` }).element();
      expect(link.getAttribute('href')).toBe(`/pedidos/${numero}`);
    }
  });

  it('CA-02: clicar no número navega para o pedido', async () => {
    await renderizar();

    await userEvent.click(page.getByRole('link', { name: '#10480' }));

    await expect.poll(() => TestBed.inject(Location).path()).toBe('/pedidos/10480');
  });

  it('CA-03: a situação em-separacao aparece como etiqueta "Em separação"', async () => {
    await renderizar([pedido(1)]);

    const etiquetas = await loader.getAllHarnesses(MatChipHarness);

    expect(await Promise.all(etiquetas.map((e) => e.getText()))).toEqual(['Em separação']);
  });

  it('CA-04: lista vazia mostra "Nenhum pedido encontrado" e nenhuma tabela', async () => {
    await renderizar([]);

    expect(page.getByRole('status').element().textContent).toContain('Nenhum pedido encontrado');
    expect(raiz.querySelector('table, th')).toBeNull();
    expect(raiz.querySelector('button')).toBeNull();
  });

  it('Estados: alterna entre tabela e vazio quando a entrada pedidos muda', async () => {
    await renderizar();
    expect(raiz.textContent).not.toContain('Nenhum pedido encontrado');

    fixture.componentRef.setInput('pedidos', []);
    await fixture.whenStable();
    expect(raiz.querySelector('table')).toBeNull();

    fixture.componentRef.setInput('pedidos', [pedido(7)]);
    await fixture.whenStable();
    expect((await linhas()).map((l) => l[0])).toEqual(['#7']);
    expect(raiz.textContent).not.toContain('Nenhum pedido encontrado');
  });

  it('Estados (padrão): colunas na ordem da spec, com o total alinhado à direita', async () => {
    await renderizar();

    const colunas = page.getByRole('columnheader').elements();
    expect(colunas.map((c) => c.textContent?.trim())).toEqual([
      'Pedido',
      'Cliente',
      'Data',
      'Situação',
      'Total',
    ]);
    expect(getComputedStyle(colunas[4]).textAlign).toBe('right');
    for (const celula of todos('tr[mat-row] td:last-child')) {
      expect(getComputedStyle(celula).textAlign).toBe('right');
    }
  });

  it('Entradas: exibe os pedidos na ordem recebida, sem reordenar', async () => {
    await renderizar([pedido(2), pedido(9), pedido(5)]);

    expect((await linhas()).map((l) => l[0])).toEqual(['#2', '#9', '#5']);
  });

  it('Fora de escopo: sem ordenação, seleção, paginação nem ações por linha', async () => {
    await renderizar();

    expect(page.getByRole('button').elements()).toHaveLength(0);
    expect(page.getByRole('checkbox').elements()).toHaveLength(0);
    expect(page.getByRole('navigation').elements()).toHaveLength(0);
    expect(todos('th[aria-sort]')).toHaveLength(0);
  });

  it('Acessibilidade: a tabela tem o nome "Últimos pedidos"', async () => {
    await renderizar();

    expect(page.getByRole('table', { name: 'Últimos pedidos' }).elements()).toHaveLength(1);
  });

  it('Acessibilidade: Tab percorre os links, com contorno de foco, e Enter navega', async () => {
    await renderizar();

    for (const { numero } of PEDIDOS) {
      await userEvent.tab();
      const focado = document.activeElement as HTMLElement;
      expect(focado.textContent?.trim()).toBe(`#${numero}`);
      expect(getComputedStyle(focado).outlineStyle).toBe('solid');
      expect(getComputedStyle(focado).outlineWidth).toBe('2px');
    }
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => TestBed.inject(Location).path()).toBe('/pedidos/10478');
  });

  it('Estados (padrão): cliente longo é truncado em uma linha, com no máximo 220px', async () => {
    await renderizar([pedido(1, { cliente: NOME_LONGO })]);

    const cliente = um('.cliente');
    const estilo = getComputedStyle(cliente);
    expect(cliente.getBoundingClientRect().width).toBe(220);
    expect(cliente.scrollWidth).toBeGreaterThan(cliente.clientWidth);
    expect(estilo.textOverflow).toBe('ellipsis');
    expect(estilo.overflowX).toBe('hidden');
    expect(estilo.whiteSpace).toBe('nowrap');
  });

  it('Estados (padrão): o matTooltip do cliente mostra o texto completo', async () => {
    await renderizar([pedido(1, { cliente: NOME_LONGO }), pedido(2)]);

    const [longo, curto] = await loader.getAllHarnesses(MatTooltipHarness);
    await longo.show();
    expect(await longo.getTooltipText()).toBe(NOME_LONGO);
    await longo.hide();
    // Suposição: a dica existe também quando o nome cabe na coluna.
    await curto.show();
    expect(await curto.getTooltipText()).toBe('Mercado Bela Vista');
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
      'Responsividade: em %ipx a tabela rola na horizontal dentro do contêiner',
      async (largura) => {
        await page.viewport(largura, 800);
        // Largura de cartão em tela pequena, menor que o conteúdo da tabela.
        await renderizar([pedido(1, { cliente: NOME_LONGO })]);
        raiz.style.maxWidth = '343px';

        const rolagem = um('.rolagem');
        expect(getComputedStyle(rolagem).overflowX).toBe('auto');
        expect(rolagem.scrollWidth).toBeGreaterThan(rolagem.clientWidth);
        expect(rolagem.getBoundingClientRect().width).toBeLessThanOrEqual(343);
        rolagem.scrollLeft = rolagem.scrollWidth;
        expect(um('tr[mat-row] td:last-child').getBoundingClientRect().right).toBeLessThanOrEqual(
          rolagem.getBoundingClientRect().right + 1,
        );
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(largura);
      },
    );

    it('Responsividade: em uma grade estreita a tabela não alarga a coluna', async () => {
      await renderizar([pedido(1, { cliente: NOME_LONGO })]);
      const grade = document.createElement('div');
      grade.style.cssText = 'display: grid; width: 343px';
      raiz.parentElement?.appendChild(grade);
      grade.appendChild(raiz);

      expect(raiz.getBoundingClientRect().width).toBe(343);
      expect(um('.rolagem').scrollWidth).toBeGreaterThan(um('.rolagem').clientWidth);
      grade.remove();
    });
  });
});

describe.each<TemaDeTeste>(['claro', 'escuro'])('TabelaUltimosPedidos no tema %s', (tema) => {
  const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);

  beforeEach(() => {
    definirTema(tema);
  });

  afterEach(async () => {
    await userEvent.unhover(document.body);
    definirTema('claro');
  });

  it('COR: CA-05 cabeçalho, célula, link e borda de linha', async () => {
    await renderizar();

    for (const cabecalho of todos('th')) {
      expect(corDe(cabecalho, 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(cabecalho, 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(cabecalho, 'border-bottom-color')).toBe(cor('--cor-borda'));
    }
    for (const celula of todos('tr[mat-row]:first-of-type td')) {
      expect(corDe(celula, 'color')).toBe(cor('--cor-texto'));
      expect(corDe(celula, 'border-bottom-color')).toBe(cor('--cor-borda'));
      expect(getComputedStyle(celula).borderBottomWidth).toBe('1px');
    }
    expect(corDe(um('.cliente'), 'color')).toBe(cor('--cor-texto'));
    for (const link of todos('a')) {
      expect(corDe(link, 'color')).toBe(cor('--cor-primaria-texto'));
    }
    expect(corDe(um('table'), 'background-color')).toBe(cor('--cor-superficie'));
  });

  it('COR: CA-03 etiquetas com o tom de cada situação', async () => {
    await renderizar();

    const tons = ['alerta', 'info', 'sucesso', 'erro', 'sucesso'] as const;
    const etiquetas = todos('mat-chip');
    expect(etiquetas).toHaveLength(tons.length);
    etiquetas.forEach((etiqueta, indice) => {
      const texto = etiqueta.querySelector('.mdc-evolution-chip__text-label') ?? etiqueta;
      expect(corDe(texto, 'color')).toBe(cor(`--cor-${tons[indice]}-texto`));
      expect(corDe(etiqueta, 'background-color')).toBe(cor(`--cor-${tons[indice]}-fundo`));
    });
  });

  it('COR: Estados (padrão) hover da linha', async () => {
    await renderizar();
    const linha = um('tr[mat-row]');

    await userEvent.hover(linha);

    expect(corDe(linha, 'background-color')).toBe(cor('--cor-superficie-suave'));
    expect(corDe(um('a'), 'color')).toBe(cor('--cor-primaria-texto'));
  });

  it('COR: Acessibilidade foco do link em --cor-foco', async () => {
    await renderizar();

    await userEvent.tab();

    const focado = document.activeElement as HTMLElement;
    expect(focado).toBe(um('a'));
    expect(corDe(focado, 'outline-color')).toBe(cor('--cor-foco'));
    expect(corDe(focado, 'color')).toBe(cor('--cor-primaria-texto'));
  });

  it('COR: Estados (padrão) dica do nome do cliente', async () => {
    await renderizar([pedido(1, { cliente: NOME_LONGO })]);
    const dica = await loader.getHarness(MatTooltipHarness);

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
