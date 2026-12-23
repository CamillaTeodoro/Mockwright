import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatIconHarness } from '@angular/material/icon/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { FaixaDestaque } from './faixa-destaque';

const TITULO = 'Novo: inventário por leitura de código de barras';
const DESCRICAO = 'Conte o estoque pelo celular e sincronize em tempo real.';
const ROTULO = 'Conhecer';

async function criar(entradas: Record<string, string> = {}) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(FaixaDestaque);
  const todas = { titulo: TITULO, descricao: DESCRICAO, rotuloAcao: ROTULO, ...entradas };
  for (const [nome, valor] of Object.entries(todas)) {
    fixture.componentRef.setInput(nome, valor);
  }
  const acao = vi.fn();
  fixture.componentInstance.acao.subscribe(acao);
  await fixture.whenStable();

  const raiz = fixture.nativeElement as HTMLElement;
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const elemento = (seletor: string) => raiz.querySelector(seletor) as HTMLElement;
  return {
    fixture,
    raiz,
    loader,
    acao,
    cartao: () => elemento('mat-card'),
    icone: () => elemento('mat-icon'),
    // O círculo é o elemento que envolve o ícone e pinta o fundo.
    circulo: () => elemento('mat-icon').parentElement as HTMLElement,
    titulo: () => elemento('p'),
    descricao: () => elemento('p + p'),
    botao: () => elemento('button'),
  };
}

const caixa = (elemento: Element) => elemento.getBoundingClientRect();

describe('FaixaDestaque', () => {
  it('CA-01: mostra o título, a descrição e um botão com o rótulo da ação', async () => {
    const { loader } = await criar();

    await expect.element(page.getByText(TITULO)).toBeVisible();
    await expect.element(page.getByText(DESCRICAO)).toBeVisible();
    await expect.element(page.getByRole('button', { name: ROTULO })).toBeVisible();
    const botoes = await loader.getAllHarnesses(MatButtonHarness);
    expect(botoes).toHaveLength(1);
    expect(await botoes[0].getText()).toBe(ROTULO);
    expect(await botoes[0].getAppearance()).toBe('filled');
    expect(await (await botoes[0].host()).hasClass('botao-destaque')).toBe(true);
  });

  it('CA-01: acompanha a troca das entradas', async () => {
    const { fixture } = await criar();
    fixture.componentRef.setInput('titulo', 'Outro título');
    fixture.componentRef.setInput('descricao', 'Outra descrição');
    fixture.componentRef.setInput('rotuloAcao', 'Abrir');
    await fixture.whenStable();

    await expect.element(page.getByText('Outro título')).toBeVisible();
    await expect.element(page.getByText('Outra descrição')).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Abrir' })).toBeVisible();
  });

  it('CA-02: o clique no botão emite acao uma vez', async () => {
    const { loader, acao } = await criar();
    expect(acao).not.toHaveBeenCalled();

    await (await loader.getHarness(MatButtonHarness)).click();

    expect(acao).toHaveBeenCalledTimes(1);
    expect(acao).toHaveBeenCalledWith(undefined);
  });

  it('CA-02: clicar fora do botão não emite acao', async () => {
    const { acao } = await criar();

    await userEvent.click(page.getByText(TITULO));
    await userEvent.click(page.getByText(DESCRICAO));

    expect(acao).not.toHaveBeenCalled();
  });

  it('Interação e acessibilidade: o botão é alcançado por Tab e acionado por Enter e espaço', async () => {
    const { acao, botao } = await criar();

    await userEvent.tab();
    expect(document.activeElement).toBe(botao());
    await userEvent.keyboard('{Enter}');
    expect(acao).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    expect(acao).toHaveBeenCalledTimes(2);
  });

  it('CA-03: o ícone não é exposto a leitores de tela', async () => {
    const { loader, icone } = await criar();
    const harness = await loader.getHarness(MatIconHarness);

    expect(await harness.getName()).toBe('deployed_code');
    expect(icone().getAttribute('aria-hidden')).toBe('true');
    await expect.element(page.getByRole('img')).not.toBeInTheDocument();
  });

  it('Entradas: icone troca o Material Symbol do círculo', async () => {
    const { loader, icone } = await criar({ icone: 'campaign' });

    expect(await (await loader.getHarness(MatIconHarness)).getName()).toBe('campaign');
    expect(icone().getAttribute('aria-hidden')).toBe('true');
  });

  it('Estados (Padrão): sem botão de fechar, raio 10px, padding 18px 20px e 18px entre os elementos', async () => {
    const { raiz, cartao, circulo, titulo, botao } = await criar();
    raiz.style.width = '900px';
    const estilo = getComputedStyle(cartao());

    expect(estilo.borderRadius).toBe('10px');
    expect(estilo.padding).toBe('18px 20px');
    expect(raiz.querySelectorAll('button')).toHaveLength(1);
    expect(caixa(circulo()).left - caixa(cartao()).left).toBe(20);
    expect(caixa(circulo()).top - caixa(cartao()).top).toBe(18);
    expect(caixa(titulo().parentElement!).left - caixa(circulo()).right).toBeCloseTo(18, 1);
    expect(caixa(botao()).left - caixa(titulo().parentElement!).right).toBeCloseTo(18, 1);
  });

  it('Estados (Padrão): círculo de 56px com ícone de 28px centralizado', async () => {
    const { circulo, icone } = await criar();
    const c = caixa(circulo());
    const i = caixa(icone());

    expect([c.width, c.height]).toEqual([56, 56]);
    expect([i.width, i.height]).toEqual([28, 28]);
    expect(getComputedStyle(icone()).fontSize).toBe('28px');
    expect(getComputedStyle(icone()).fontFamily).toContain('Material Symbols Outlined');
    expect(i.left - c.left).toBe(14);
    expect(i.top - c.top).toBe(14);
    // Forma pintada: o canto da caixa fica fora do círculo, o meio do topo fica dentro.
    expect(document.elementFromPoint(c.left + 3, c.top + 3)).not.toBe(circulo());
    expect(document.elementFromPoint(c.left + 28, c.top + 3)).toBe(circulo());
  });

  it('Estados (Padrão): título 16px/700, descrição 2px abaixo e botão à direita, centralizado', async () => {
    const { cartao, circulo, titulo, descricao, botao } = await criar();

    expect(getComputedStyle(titulo()).fontSize).toBe('16px');
    expect(getComputedStyle(titulo()).fontWeight).toBe('700');
    expect(getComputedStyle(titulo()).fontFamily).toContain('Segoe UI');
    expect(getComputedStyle(descricao()).fontSize).toBe('14px');
    expect(getComputedStyle(descricao()).fontWeight).toBe('400');
    expect(caixa(descricao()).top - caixa(titulo()).bottom).toBeCloseTo(2, 1);
    expect(caixa(cartao()).right - caixa(botao()).right).toBeCloseTo(20, 1);
    const meio = (e: Element) => (caixa(e).top + caixa(e).bottom) / 2;
    expect(meio(botao())).toBeCloseTo(meio(cartao()), 0);
    expect(meio(circulo())).toBeCloseTo(meio(cartao()), 0);
    expect(meio(titulo().parentElement!)).toBeCloseTo(meio(cartao()), 0);
    await expect.element(page.getByRole('heading')).not.toBeInTheDocument();
  });

  it('Responsividade: acima de 760px o botão fica na mesma linha, à direita', async () => {
    await page.viewport(761, 800);
    try {
      const { cartao, circulo, botao } = await criar();

      expect(caixa(botao()).top).toBeLessThan(caixa(circulo()).bottom);
      expect(caixa(cartao()).right - caixa(botao()).right).toBeCloseTo(20, 1);
    } finally {
      await page.viewport(1280, 800);
    }
  });

  it.each([760, 375])(
    'Responsividade: com %ipx o botão vai para a linha de baixo, à esquerda',
    async (largura) => {
      await page.viewport(largura, 800);
      try {
        const { raiz, cartao, circulo, titulo, botao } = await criar();

        expect(caixa(botao()).top).toBeGreaterThanOrEqual(caixa(circulo()).bottom + 18);
        expect(caixa(botao()).top).toBeGreaterThan(caixa(titulo().parentElement!).bottom);
        expect(caixa(botao()).left - caixa(cartao()).left).toBeCloseTo(20, 1);
        expect(caixa(botao()).width).toBeLessThan(caixa(cartao()).width / 2);
        expect(raiz.scrollWidth).toBeLessThanOrEqual(raiz.clientWidth);
      } finally {
        await page.viewport(1280, 800);
      }
    },
  );

  it('Responsividade: textos longos quebram linha sem transbordar nem achatar o círculo', async () => {
    const { raiz, cartao, circulo, titulo, descricao } = await criar({
      titulo: 'a'.repeat(200),
      descricao: 'b'.repeat(200),
    });
    raiz.style.width = '400px';

    expect(cartao().scrollWidth).toBeLessThanOrEqual(cartao().clientWidth);
    expect(caixa(titulo()).height).toBeGreaterThan(40);
    expect(caixa(descricao()).height).toBeGreaterThan(40);
    expect(caixa(circulo()).width).toBe(56);
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    beforeEach(() => definirTema(tema));
    afterEach(async () => {
      await userEvent.unhover(document.body);
      definirTema('claro');
    });

    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const camada = (botao: Element) =>
      getComputedStyle(botao.querySelector('.mat-mdc-button-persistent-ripple')!, '::before')
        .opacity;

    it('COR: CA-04 fundo, círculo, ícone, título, descrição e botão', async () => {
      const { cartao, circulo, icone, titulo, descricao, botao } = await criar();

      expect(corDe(cartao(), 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(circulo(), 'background-color')).toBe(cor('--cor-primaria-escura'));
      expect(corDe(icone(), 'color')).toBe(cor('--cor-destaque'));
      expect(corDe(titulo(), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(corDe(descricao(), 'color')).toBe(cor('--cor-faixa-texto-suave'));
      expect(getComputedStyle(descricao()).opacity).toBe('1');
      expect(corDe(botao(), 'background-color')).toBe(cor('--cor-destaque'));
      expect(corDe(botao(), 'color')).toBe(cor('--cor-texto-sobre-destaque'));
    });

    it('COR: CA-04 sem borda nem sombra no cartão', async () => {
      const { cartao } = await criar();
      const estilo = getComputedStyle(cartao());

      for (const lado of ['top', 'right', 'bottom', 'left']) {
        expect(estilo.getPropertyValue(`border-${lado}-width`), lado).toBe('0px');
      }
      expect(estilo.boxShadow).toBe('none');
      expect(getComputedStyle(cartao(), '::after').borderTopStyle).toBe('none');
    });

    it('COR: CA-04 o botão mantém as cores ao passar o mouse, sem camada de estado', async () => {
      const { botao } = await criar();
      await userEvent.hover(botao());

      expect(botao().matches(':hover')).toBe(true);
      expect(corDe(botao(), 'background-color')).toBe(cor('--cor-destaque'));
      expect(corDe(botao(), 'color')).toBe(cor('--cor-texto-sobre-destaque'));
      expect(camada(botao())).toBe('0');
    });

    it('COR: Interação e acessibilidade: foco visível em --cor-foco-sobre-escuro', async () => {
      const { botao } = await criar();
      await userEvent.tab();
      const estilo = getComputedStyle(botao());

      expect(document.activeElement).toBe(botao());
      expect(estilo.outlineStyle).toBe('solid');
      expect(estilo.outlineWidth).toBe('2px');
      expect(estilo.outlineOffset).toBe('2px');
      expect(corDe(botao(), 'outline-color')).toBe(cor('--cor-foco-sobre-escuro'));
      expect(corDe(botao(), 'background-color')).toBe(cor('--cor-destaque'));
      expect(camada(botao())).toBe('0');
    });
  });
});
