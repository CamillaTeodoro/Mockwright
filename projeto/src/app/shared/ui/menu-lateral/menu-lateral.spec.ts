import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatNavListHarness } from '@angular/material/list/testing';
import { provideRouter, Router } from '@angular/router';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { ItemMenu } from './item-menu';
import { MenuLateral } from './menu-lateral';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, template: '' })
class Vazia {}

const ITENS: ItemMenu[] = [
  { rotulo: 'Painel', rota: '/painel' },
  { rotulo: 'Pedidos', rota: '/pedidos', contador: 12 },
  { rotulo: 'Produtos', rota: '/produtos', contador: 0 },
  { rotulo: 'Novo pedido', rota: '/pedidos/novo' },
  { rotulo: 'Ajuda e treinamento', rota: '/ajuda' },
];
const ROTULOS = ITENS.map((item) => item.rotulo);
const TRANSPARENTE = 'rgba(0, 0, 0, 0)';

describe('MenuLateral', () => {
  let fixture: ComponentFixture<MenuLateral>;
  let raiz: HTMLElement;

  async function criar(itens: ItemMenu[] = ITENS, url = '/painel'): Promise<void> {
    TestBed.configureTestingModule({
      providers: [...provedoresDeTeste(), provideRouter([{ path: '**', component: Vazia }])],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    fixture = TestBed.createComponent(MenuLateral);
    fixture.componentRef.setInput('nomeMarca', 'Lume Estoque');
    fixture.componentRef.setInput('tituloGrupo', 'Operação');
    fixture.componentRef.setInput('itens', itens);
    fixture.componentRef.setInput('rodape', 'Unidade Contagem · v2.4');
    raiz = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  }

  async function navegar(url: string): Promise<void> {
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
  }

  const nav = () => page.getByRole('navigation', { name: 'Principal' });
  const links = () => Array.from(raiz.querySelectorAll<HTMLAnchorElement>('a'));
  const link = (rotulo: string) => links()[ROTULOS.indexOf(rotulo)];
  const texto = (conteudo: string) =>
    page.getByText(conteudo, { exact: true }).element() as HTMLElement;
  const rotuloDe = texto;
  const atuais = () =>
    links()
      .filter((a) => a.getAttribute('aria-current') === 'page')
      .map((a) => a.getAttribute('href'));
  const caixa = (elemento: Element) => elemento.getBoundingClientRect();
  const harness = () => TestbedHarnessEnvironment.loader(fixture).getHarness(MatNavListHarness);

  afterEach(async () => {
    await userEvent.unhover(document.body);
    await page.viewport(1280, 800);
  });

  it('CA-01: mostra os 5 links na navegação "Principal", na ordem, com href da rota', async () => {
    await criar();
    const itens = await (await harness()).getItems();

    expect(await Promise.all(itens.map((item) => item.getHref()))).toEqual(
      ITENS.map((item) => item.rota),
    );
    expect(await Promise.all(itens.map((item) => item.getTitle()))).toEqual([
      'Painel',
      'Pedidos12',
      'Produtos',
      'Novo pedido',
      'Ajuda e treinamento',
    ]);
    expect(nav().getByRole('link').elements()).toEqual(links());
    expect(page.getByRole('navigation').elements()).toHaveLength(1);
  });

  it.each([
    ['/painel', ['/painel']],
    ['/pedidos', ['/pedidos']],
    ['/pedidos?busca=x', ['/pedidos']],
    ['/pedidos#topo', ['/pedidos']],
    ['/pedidos/novo', ['/pedidos/novo']],
    ['/pedidos/10482', []],
  ])('CA-02: na rota %s os links atuais são %j', async (url, esperado) => {
    await criar(ITENS, url);

    expect(atuais()).toEqual(esperado);
    const itens = await (await harness()).getItems();
    const ativados = await Promise.all(itens.map((item) => item.isActivated()));
    expect(ativados.filter(Boolean)).toHaveLength(esperado.length);
  });

  it('CA-02: o item atual acompanha a troca de rota', async () => {
    await criar();
    await navegar('/pedidos?busca=x');
    expect(atuais()).toEqual(['/pedidos']);
    await navegar('/pedidos/10482');
    expect(atuais()).toEqual([]);
    await navegar('/ajuda');
    expect(atuais()).toEqual(['/ajuda']);
  });

  it('CA-03: mostra o contador 12 só no item que o tem', async () => {
    await criar();

    await expect.element(page.getByText('12', { exact: true })).toBeVisible();
    expect(link('Pedidos').contains(texto('12'))).toBe(true);
    expect(raiz.querySelectorAll('.contador')).toHaveLength(1);
    expect(link('Produtos').textContent?.trim()).toBe('Produtos');
    expect(link('Painel').textContent?.trim()).toBe('Painel');
  });

  it.each([0, -3, Number.NaN, undefined])(
    'CA-03: contador %s não mostra pílula nem altera o nome do link',
    async (contador) => {
      await criar([{ rotulo: 'Pedidos', rota: '/pedidos', contador }]);

      expect(links()[0].textContent?.trim()).toBe('Pedidos');
      expect(links()[0].hasAttribute('aria-label')).toBe(false);
    },
  );

  it('CA-03: o contador acompanha a troca dos itens', async () => {
    await criar();
    fixture.componentRef.setInput('itens', [{ rotulo: 'Pedidos', rota: '/pedidos', contador: 0 }]);
    await fixture.whenStable();

    expect(links()).toHaveLength(1);
    expect(links()[0].textContent?.trim()).toBe('Pedidos');
  });

  it.each([
    [1, '1'],
    [12, '12'],
    [1248, '1.248'],
  ])(
    'Interação e acessibilidade: contador %i é lido como "Pedidos, %s pendentes"',
    async (contador, exibido) => {
      await criar([{ rotulo: 'Pedidos', rota: '/pedidos', contador }]);

      expect(texto(exibido)).not.toBeNull();
      await expect
        .element(page.getByRole('link', { name: `Pedidos, ${exibido} pendentes`, exact: true }))
        .toBeInTheDocument();
    },
  );

  it('CA-05: mostra a marca, o título do grupo e o rodapé informados', async () => {
    await criar();

    for (const conteudo of ['Lume Estoque', 'Operação', 'Unidade Contagem · v2.4']) {
      await expect.element(page.getByText(conteudo, { exact: true })).toBeVisible();
    }
  });

  it('CA-05: acompanha a troca de marca, título e rodapé', async () => {
    await criar();
    fixture.componentRef.setInput('nomeMarca', 'Outra marca');
    fixture.componentRef.setInput('tituloGrupo', 'Gestão');
    fixture.componentRef.setInput('rodape', 'v3');
    await fixture.whenStable();

    for (const conteudo of ['Outra marca', 'Gestão', 'v3']) {
      await expect.element(page.getByText(conteudo, { exact: true })).toBeVisible();
    }
  });

  it('estado vazio: sem itens, mantém marca, título e rodapé', async () => {
    await criar([]);

    expect(links()).toHaveLength(0);
    await expect.element(nav()).toBeInTheDocument();
    for (const conteudo of ['Lume Estoque', 'Operação', 'Unidade Contagem · v2.4']) {
      await expect.element(page.getByText(conteudo, { exact: true })).toBeVisible();
    }
  });

  it('estado padrão: medidas, tipografia e logotipo do mockup', async () => {
    await criar();
    const host = getComputedStyle(raiz);
    const logo = raiz.querySelector('img') as HTMLImageElement;
    const marca = getComputedStyle(texto('Lume Estoque'));
    const titulo = getComputedStyle(texto('Operação'));
    const item = getComputedStyle(link('Painel'));
    const rodape = getComputedStyle(texto('Unidade Contagem · v2.4'));

    expect([host.flexDirection, host.padding, host.rowGap]).toEqual([
      'column',
      '20px 14px',
      '24px',
    ]);
    expect(logo.getAttribute('src')).toBe('assets/marca.svg');
    expect(logo.getAttribute('alt')).toBe('');
    await expect.poll(() => logo.naturalWidth).toBe(28);
    expect([caixa(logo).width, caixa(logo).height]).toEqual([28, 28]);
    expect([marca.fontSize, marca.fontWeight]).toEqual(['17px', '700']);
    expect([titulo.fontSize, titulo.textTransform]).toEqual(['11px', 'uppercase']);
    expect([marca.letterSpacing, titulo.letterSpacing]).toEqual(['0.2px', '1px']);
    expect([item.padding, item.borderTopLeftRadius]).toEqual(['0px 10px', '6px']);
    expect(caixa(link('Painel')).height).toBe(38);
    expect(getComputedStyle(rotuloDe('Produtos')).fontSize).toBe('14px');
    expect(getComputedStyle(rotuloDe('Produtos')).fontWeight).toBe('400');
    expect(getComputedStyle(rotuloDe('Produtos')).fontFamily).toContain('Segoe UI');
    expect([rodape.fontSize, rodape.borderTopWidth]).toEqual(['12px', '1px']);
  });

  it('estado padrão: itens empilhados e rodapé no fim da coluna', async () => {
    await criar();
    raiz.style.height = '700px';
    const rodape = texto('Unidade Contagem · v2.4');

    for (let i = 1; i < links().length; i++) {
      expect(caixa(links()[i]).top - caixa(links()[i - 1]).bottom).toBe(2);
    }
    expect(caixa(raiz).bottom - caixa(rodape).bottom).toBe(20);
  });

  it('estado ativo: peso 600', async () => {
    await criar(ITENS, '/pedidos');

    expect(getComputedStyle(rotuloDe('Pedidos')).fontWeight).toBe('600');
    expect(getComputedStyle(rotuloDe('Produtos')).fontWeight).toBe('400');
  });

  it('estado contador: pílula de 11px/700 à direita do item', async () => {
    await criar();
    const pilula = texto('12');
    const estilo = getComputedStyle(pilula);

    expect([estilo.fontSize, estilo.fontWeight]).toEqual(['11px', '700']);
    expect(estilo.borderTopLeftRadius).toBe('99px');
    expect([estilo.height, estilo.padding]).toEqual(['17px', '0px 6px']);
    expect(caixa(link('Pedidos')).right - caixa(pilula).right).toBe(10);
  });

  it('rótulo longo é truncado em uma linha, sem esconder o contador', async () => {
    const rotulo = 'Um rótulo de menu muito maior do que o espaço disponível';
    await criar([{ rotulo, rota: '/x', contador: 5 }]);
    raiz.style.width = '232px';
    const elemento = texto(rotulo);

    expect(getComputedStyle(elemento).textOverflow).toBe('ellipsis');
    expect(elemento.scrollWidth).toBeGreaterThan(elemento.clientWidth);
    expect(caixa(links()[0]).height).toBe(38);
    expect(caixa(texto('5')).right).toBeLessThanOrEqual(caixa(links()[0]).right);
  });

  it('Interação: os links são alcançados por Tab, em ordem, e ativados com Enter', async () => {
    await criar(ITENS, '/painel');
    for (const item of ITENS) {
      await userEvent.tab();
      expect(document.activeElement?.getAttribute('href')).toBe(item.rota);
    }

    await userEvent.keyboard('{Enter}');
    await expect.poll(() => TestBed.inject(Router).url).toBe('/ajuda');
    await expect.poll(atuais).toEqual(['/ajuda']);
  });

  it('Interação: clicar num item navega para a rota dele', async () => {
    await criar();
    await userEvent.click(link('Produtos'));

    await expect.poll(() => TestBed.inject(Router).url).toBe('/produtos');
    await expect.poll(atuais).toEqual(['/produtos']);
  });

  it('CA-04: em 760px vira barra horizontal, sem título nem rodapé', async () => {
    await page.viewport(760, 800);
    await criar();
    const host = getComputedStyle(raiz);

    await expect.element(page.getByText('Operação')).not.toBeVisible();
    await expect.element(page.getByText('Unidade Contagem · v2.4')).not.toBeVisible();
    await expect.element(page.getByText('Lume Estoque')).toBeVisible();
    expect([host.flexDirection, host.padding, host.overflowX]).toEqual(['row', '10px', 'auto']);
    for (let i = 1; i < links().length; i++) {
      expect(caixa(links()[i]).top).toBe(caixa(links()[0]).top);
      expect(caixa(links()[i]).left).toBeGreaterThan(caixa(links()[i - 1]).right);
    }
  });

  it('CA-04: em tela estreita a barra rola na horizontal sem encolher os itens', async () => {
    await page.viewport(375, 800);
    await criar();

    expect(raiz.scrollWidth).toBeGreaterThan(raiz.clientWidth);
    for (const rotulo of ROTULOS) {
      const elemento = texto(rotulo);
      expect(elemento.scrollWidth, rotulo).toBeLessThanOrEqual(elemento.clientWidth);
    }
    raiz.scrollLeft = raiz.scrollWidth;
    expect(caixa(link('Ajuda e treinamento')).right).toBeLessThanOrEqual(caixa(raiz).right);
  });

  it('CA-04: em 761px continua em coluna, com título e rodapé', async () => {
    await page.viewport(761, 800);
    await criar();

    await expect.element(page.getByText('Operação')).toBeVisible();
    await expect.element(page.getByText('Unidade Contagem · v2.4')).toBeVisible();
    expect(getComputedStyle(raiz).flexDirection).toBe('column');
    expect(caixa(links()[1]).top).toBeGreaterThan(caixa(links()[0]).top);
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('cores no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const camada = (elemento: Element) => getComputedStyle(elemento, '::before').opacity;

    const conferirInativo = () => {
      expect(corDe(link('Painel'), 'background-color')).toBe(TRANSPARENTE);
      expect(corDe(rotuloDe('Painel'), 'color')).toBe(cor('--cor-menu-texto'));
    };
    const conferirAtivo = () => {
      expect(corDe(link('Pedidos'), 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(rotuloDe('Pedidos'), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    };

    beforeEach(async () => {
      definirTema(tema);
      await criar(ITENS, '/pedidos');
    });

    afterEach(() => definirTema('claro'));

    it('COR: CA-06 fundo, marca, título do grupo e rodapé', () => {
      const rodape = texto('Unidade Contagem · v2.4');

      expect(corDe(raiz, 'background-color')).toBe(cor('--cor-primaria-escura'));
      expect(corDe(texto('Lume Estoque'), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(corDe(texto('Operação'), 'color')).toBe(cor('--cor-menu-texto-suave'));
      expect(corDe(rodape, 'color')).toBe(cor('--cor-menu-rodape'));
      expect(corDe(rodape, 'border-top-color')).toBe(cor('--cor-menu-borda'));
    });

    it('COR: CA-06 item inativo, item ativo e contador', () => {
      conferirInativo();
      conferirAtivo();
      expect(corDe(texto('12'), 'background-color')).toBe(cor('--cor-destaque'));
      expect(corDe(texto('12'), 'color')).toBe(cor('--cor-texto-sobre-destaque'));
    });

    it('COR: hover do item inativo, sem camada de estado do Material', async () => {
      await userEvent.hover(link('Painel'));

      expect(corDe(link('Painel'), 'background-color')).toBe(cor('--cor-menu-hover'));
      expect(corDe(rotuloDe('Painel'), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(camada(link('Painel'))).toBe('0');
      expect(corDe(link('Produtos'), 'background-color')).toBe(TRANSPARENTE);
    });

    it('COR: hover do item ativo não altera as cores', async () => {
      await userEvent.hover(link('Pedidos'));

      conferirAtivo();
      expect(camada(link('Pedidos'))).toBe('0');
    });

    it('COR: foco por teclado com contorno --cor-foco-sobre-escuro', async () => {
      await userEvent.tab();
      const focado = document.activeElement as HTMLElement;

      expect(focado).toBe(link('Painel'));
      expect(corDe(focado, 'outline-color')).toBe(cor('--cor-foco-sobre-escuro'));
      expect(getComputedStyle(focado).outlineStyle).toBe('solid');
      expect(getComputedStyle(focado).outlineWidth).toBe('2px');
      expect(camada(focado)).toBe('0');
      conferirInativo();

      await userEvent.hover(focado);
      expect(corDe(rotuloDe('Painel'), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(corDe(focado, 'background-color')).toBe(cor('--cor-menu-hover'));

      await userEvent.tab();
      conferirAtivo();
      expect(corDe(document.activeElement as Element, 'outline-color')).toBe(
        cor('--cor-foco-sobre-escuro'),
      );
    });
  });
});
