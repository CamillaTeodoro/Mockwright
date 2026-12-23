import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatToolbarHarness } from '@angular/material/toolbar/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { CabecalhoPagina } from './cabecalho-pagina';

@Component({
  imports: [CabecalhoPagina, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-cabecalho-pagina
      [titulo]="titulo()"
      [subtitulo]="subtitulo()"
      [trilha]="trilha()"
      [style.width.px]="largura()"
    >
      <button acoes mat-stroked-button type="button">Importar planilha</button>
      <button acoes mat-flat-button type="button">Novo pedido</button>
      <button acoes mat-button type="button">Ajuda</button>
    </app-cabecalho-pagina>
  `,
})
class ComAcoes {
  readonly titulo = signal('Pedidos');
  readonly subtitulo = signal<string | null>('1.248 pedidos em dezembro');
  readonly trilha = signal(['Operação', 'Pedidos']);
  readonly largura = signal(900);
}

interface Entradas {
  titulo?: string;
  subtitulo?: string | null;
  trilha?: string[];
}

async function criar(entradas: Entradas = {}) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(CabecalhoPagina);
  const definir = async (novas: Entradas) => {
    for (const [nome, valor] of Object.entries(novas)) {
      fixture.componentRef.setInput(nome, valor);
    }
    await fixture.whenStable();
  };
  await definir({ titulo: 'Pedidos', ...entradas });
  const raiz = fixture.nativeElement as HTMLElement;
  return { fixture, raiz, definir, loader: TestbedHarnessEnvironment.loader(fixture) };
}

async function criarComAcoes() {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture: ComponentFixture<ComAcoes> = TestBed.createComponent(ComAcoes);
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  const cabecalho = raiz.querySelector('app-cabecalho-pagina') as HTMLElement;
  return { fixture, raiz, cabecalho, loader: TestbedHarnessEnvironment.loader(fixture) };
}

const titulo = () => page.getByRole('heading', { level: 1 }).element() as HTMLElement;
const trilha = () => page.getByRole('navigation', { name: 'Trilha' });
const botao = (nome: string) => page.getByRole('button', { name: nome }).element() as HTMLElement;
const caixa = (elemento: Element) => elemento.getBoundingClientRect();

describe('CabecalhoPagina', () => {
  it('CA-01: mostra o título como cabeçalho de nível 1, o único da tela', async () => {
    const { definir } = await criar();

    await expect.element(page.getByRole('heading', { level: 1, name: 'Pedidos' })).toBeVisible();
    expect(page.getByRole('heading').elements()).toHaveLength(1);

    await definir({ titulo: 'Produtos' });
    expect(titulo().textContent).toBe('Produtos');
  });

  it('CA-02: mostra o subtítulo quando informado', async () => {
    await criar({ subtitulo: '1.248 pedidos em dezembro' });

    await expect.element(page.getByText('1.248 pedidos em dezembro')).toBeVisible();
  });

  it('CA-02: com subtítulo null (padrão), não renderiza o elemento', async () => {
    const { raiz, definir } = await criar();
    expect(raiz.querySelector('p')).toBeNull();

    await definir({ subtitulo: 'Resumo' });
    await definir({ subtitulo: null });
    expect(raiz.querySelector('p')).toBeNull();
    expect(raiz.textContent?.trim()).toBe('Pedidos');
  });

  it('CA-02: subtítulo vazio também não renderiza o elemento', async () => {
    const { raiz } = await criar({ subtitulo: '' });

    expect(raiz.querySelector('p')).toBeNull();
  });

  it('CA-03: une os níveis por " / " dentro da navegação "Trilha", sem links', async () => {
    await criar({ trilha: ['Operação', 'Pedidos'] });

    await expect.element(trilha()).toBeVisible();
    expect(trilha().element().textContent).toBe('Operação / Pedidos');
    expect(trilha().element().querySelector('a, button, [tabindex]')).toBeNull();
  });

  it('CA-03: trilha de um nível aparece sem separador', async () => {
    await criar({ trilha: ['Operação'] });

    expect(trilha().element().textContent).toBe('Operação');
  });

  it('CA-03: com trilha vazia (padrão), a navegação não é renderizada', async () => {
    const { raiz, definir } = await criar();
    expect(raiz.querySelector('nav')).toBeNull();

    await definir({ trilha: ['Operação'] });
    await definir({ trilha: [] });
    expect(trilha().elements()).toHaveLength(0);
    expect(raiz.querySelector('nav')).toBeNull();
  });

  it('CA-04: os elementos projetados com "acoes" aparecem dentro do cabeçalho', async () => {
    const { cabecalho, loader } = await criarComAcoes();
    const botoes = await loader.getAllHarnesses(
      MatButtonHarness.with({ ancestor: 'app-cabecalho-pagina' }),
    );

    expect(await Promise.all(botoes.map((b) => b.getText()))).toEqual([
      'Importar planilha',
      'Novo pedido',
      'Ajuda',
    ]);
    expect(cabecalho.contains(botao('Novo pedido'))).toBe(true);
    await expect.element(page.getByRole('button', { name: 'Novo pedido' })).toBeVisible();
  });

  it('Interação e acessibilidade: sem elementos interativos próprios', async () => {
    const { raiz, loader } = await criar({ trilha: ['Operação'], subtitulo: 'Resumo' });
    await loader.getHarness(MatToolbarHarness);

    expect(raiz.querySelector('a, button, input, [tabindex]')).toBeNull();
  });

  it('Estados (Padrão): tamanhos, pesos e espaços da trilha, do título e do subtítulo', async () => {
    const { raiz, loader } = await criar({
      trilha: ['Operação', 'Pedidos'],
      subtitulo: '1.248 pedidos em dezembro',
    });
    const barra = await (await loader.getHarness(MatToolbarHarness)).host();
    const nav = trilha().element() as HTMLElement;
    const subtitulo = raiz.querySelector('p') as HTMLElement;

    expect(getComputedStyle(nav).fontSize).toBe('12px');
    expect(getComputedStyle(nav).fontWeight).toBe('400');
    expect(getComputedStyle(titulo()).fontSize).toBe('22px');
    expect(getComputedStyle(titulo()).fontWeight).toBe('700');
    expect(getComputedStyle(subtitulo).fontSize).toBe('14px');
    expect(getComputedStyle(subtitulo).fontWeight).toBe('400');
    for (const elemento of [nav, titulo(), subtitulo]) {
      expect(getComputedStyle(elemento).fontFamily).toContain('Segoe UI');
    }
    expect(caixa(titulo()).top - caixa(nav).bottom).toBeCloseTo(6, 1);
    expect(caixa(subtitulo).top - caixa(titulo()).bottom).toBeCloseTo(2, 1);
    expect(getComputedStyle(raiz).marginBottom).toBe('20px');
    expect(getComputedStyle(raiz).paddingLeft).toBe('0px');
    expect(getComputedStyle(raiz).paddingRight).toBe('0px');
    expect((await barra.getDimensions()).height).toBeCloseTo(caixa(raiz).height, 1);
    expect(caixa(nav).left).toBe(caixa(raiz).left);
    expect(caixa(titulo()).left).toBe(caixa(raiz).left);
    expect(caixa(nav).top).toBe(caixa(raiz).top);
    expect(caixa(subtitulo).bottom).toBeCloseTo(caixa(raiz).bottom, 1);
  });

  it('Estados (Padrão): sem ações, nada é acrescentado abaixo dos textos', async () => {
    const { raiz } = await criar({ titulo: 'Título '.repeat(10) });
    raiz.style.width = '200px';

    expect(caixa(raiz).height).toBeCloseTo(caixa(titulo()).height, 1);
  });

  it('Estados (Padrão): ações à direita e à base, com 8px entre elas', async () => {
    const { cabecalho, raiz } = await criarComAcoes();
    const textos = raiz.querySelector('mat-toolbar') as HTMLElement;
    const [importar, novo, ajuda] = ['Importar planilha', 'Novo pedido', 'Ajuda'].map(botao);

    expect(caixa(ajuda).right).toBeCloseTo(caixa(cabecalho).right, 1);
    expect(caixa(ajuda).bottom).toBeCloseTo(caixa(textos).bottom, 1);
    expect(caixa(importar).left).toBeGreaterThan(caixa(textos).right);
    expect(caixa(novo).left - caixa(importar).right).toBeCloseTo(8, 1);
    expect(caixa(ajuda).left - caixa(novo).right).toBeCloseTo(8, 1);
  });

  it('Responsividade: as ações vão para a linha de baixo quando não cabem', async () => {
    const { fixture, cabecalho, raiz } = await criarComAcoes();
    const textos = raiz.querySelector('mat-toolbar') as HTMLElement;
    fixture.componentInstance.largura.set(420);
    await fixture.whenStable();

    expect(caixa(botao('Importar planilha')).top - caixa(textos).bottom).toBeCloseTo(16, 1);
    expect(caixa(botao('Ajuda')).right).toBeCloseTo(caixa(cabecalho).right, 1);
    expect(cabecalho.scrollWidth).toBeLessThanOrEqual(cabecalho.clientWidth);
  });

  it('Responsividade: em largura mínima, ações e título longo quebram sem transbordar', async () => {
    const { fixture, cabecalho } = await criarComAcoes();
    fixture.componentInstance.titulo.set('a'.repeat(120));
    fixture.componentInstance.largura.set(200);
    await fixture.whenStable();

    expect(cabecalho.scrollWidth).toBeLessThanOrEqual(cabecalho.clientWidth);
    expect(caixa(titulo()).right).toBeLessThanOrEqual(caixa(cabecalho).right);
    expect(caixa(botao('Ajuda')).top).toBeGreaterThan(caixa(botao('Importar planilha')).top);
  });

  it('Responsividade: no celular a barra continua com altura automática', async () => {
    await page.viewport(375, 800);
    try {
      const { raiz } = await criar();

      expect(caixa(raiz).height).toBeCloseTo(caixa(titulo()).height, 1);
    } finally {
      await page.viewport(1280, 800);
    }
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);

    beforeEach(() => definirTema(tema));
    afterEach(async () => {
      await userEvent.unhover(document.body);
      definirTema('claro');
    });

    it('COR: CA-05 título, subtítulo, trilha e fundo transparente', async () => {
      const { raiz } = await criar({ trilha: ['Operação'], subtitulo: 'Resumo' });
      const barra = raiz.querySelector('mat-toolbar') as HTMLElement;

      expect(corDe(titulo(), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(raiz.querySelector('p') as Element, 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(trilha().element(), 'color')).toBe(cor('--cor-texto-suave'));
      for (const elemento of [raiz, barra, titulo()]) {
        expect(corDe(elemento, 'background-color'), elemento.tagName).toBe('rgba(0, 0, 0, 0)');
      }
      expect(getComputedStyle(barra).boxShadow).toBe('none');
      expect(getComputedStyle(barra).borderTopStyle).toBe('none');
    });

    it('COR: CA-05 passar o mouse não muda as cores', async () => {
      await criar({ trilha: ['Operação'], subtitulo: 'Resumo' });
      await userEvent.hover(titulo());

      expect(corDe(titulo(), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(trilha().element(), 'color')).toBe(cor('--cor-texto-suave'));
    });

    it('COR: CA-04 os botões projetados mantêm as cores do tema, inclusive no hover', async () => {
      await criarComAcoes();

      expect(corDe(botao('Importar planilha'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(botao('Importar planilha'), 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(botao('Novo pedido'), 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(botao('Novo pedido'), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(corDe(botao('Ajuda'), 'color')).toBe(cor('--cor-primaria-texto'));

      await userEvent.hover(botao('Importar planilha'));
      expect(corDe(botao('Importar planilha'), 'color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(botao('Importar planilha'), 'border-top-color')).toBe(
        cor('--cor-primaria-texto'),
      );
    });
  });
});
