import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatProgressBarHarness } from '@angular/material/progress-bar/testing';
import { page } from 'vitest/browser';
import { SituacaoEstoque } from '../../../core/modelos';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { BarraEstoque } from './barra-estoque';

describe('BarraEstoque', () => {
  let fixture: ComponentFixture<BarraEstoque>;
  let raiz: HTMLElement;

  async function criar(percentual: number, situacao: SituacaoEstoque, quantidade: number) {
    fixture = TestBed.createComponent(BarraEstoque);
    fixture.componentRef.setInput('percentual', percentual);
    fixture.componentRef.setInput('situacao', situacao);
    fixture.componentRef.setInput('quantidade', quantidade);
    raiz = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  }

  const barra = () => TestbedHarnessEnvironment.loader(fixture).getHarness(MatProgressBarHarness);
  // Partes internas do mat-progress-bar (permitido só em spec) para medir e ler cores.
  const parte = (seletor: string) => raiz.querySelector(seletor) as HTMLElement;
  const preenchimento = () => parte('.mdc-linear-progress__primary-bar');
  const corDoPreenchimento = () =>
    corDe(parte('.mdc-linear-progress__primary-bar > span'), 'border-top-color');

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  });

  afterEach(async () => {
    definirTema('claro');
    await page.viewport(1280, 800);
  });

  it('CA-01: informa no progressbar o percentual recebido', async () => {
    await criar(82, 'em-estoque', 412);

    expect(await (await barra()).getValue()).toBe(82);
    const progressbar = page.getByRole('progressbar', { name: 'Nível de estoque' }).element();
    expect(progressbar.getAttribute('aria-valuenow')).toBe('82');
    expect(preenchimento().getBoundingClientRect().width).toBeCloseTo(90 * 0.82, 0);
  });

  it('CA-02: exibe a quantidade com separador de milhar e "un."', async () => {
    await criar(64, 'em-estoque', 1280);

    expect(raiz.textContent?.trim()).toBe('1.280 un.');
  });

  it.each([
    [150, 100],
    [-5, 0],
  ])('CA-03: limita o percentual %i ao valor %i', async (percentual, esperado) => {
    await criar(percentual, 'em-estoque', 10);

    expect(await (await barra()).getValue()).toBe(esperado);
  });

  it('CA-04: em falta não mostra preenchimento e exibe "0 un."', async () => {
    await criar(0, 'em-falta', 0);

    expect(preenchimento().getBoundingClientRect().width).toBe(0);
    expect(raiz.textContent?.trim()).toBe('0 un.');
  });

  it('CA-04: em falta não pinta preenchimento mesmo com percentual acima de zero', async () => {
    await criar(30, 'em-falta', 0);

    expect(corDoPreenchimento()).toBe('rgba(0, 0, 0, 0)');
    expect(await (await barra()).getValue()).toBe(30);
  });

  it('atualiza a cor quando a situação muda', async () => {
    await criar(50, 'em-estoque', 10);
    fixture.componentRef.setInput('situacao', 'estoque-baixo');
    await fixture.whenStable();

    expect(corDoPreenchimento()).toBe(corDaPaleta('--cor-destaque', 'claro'));
  });

  it('mantém barra de 90x6px e quantidade na mesma linha, a 8px, no celular', async () => {
    await page.viewport(375, 812);
    await criar(82, 'em-estoque', 1280);

    const caixaBarra = parte('mat-progress-bar').getBoundingClientRect();
    const caixaTexto = parte(':scope > span').getBoundingClientRect();
    expect(caixaBarra.width).toBe(90);
    expect(caixaBarra.height).toBe(6);
    expect(caixaTexto.left - caixaBarra.right).toBeCloseTo(8, 0);
    expect(caixaTexto.top).toBeLessThan(caixaBarra.top);
    expect(caixaTexto.bottom).toBeGreaterThan(caixaBarra.bottom);
    expect(getComputedStyle(parte('.mdc-linear-progress__buffer')).borderRadius).toBe('99px');
  });

  /** Cores realmente pintadas na barra, lidas de uma captura dela. */
  async function fotografarBarra() {
    const captura = await page.screenshot({
      element: parte('mat-progress-bar'),
      base64: true,
      save: false,
    });
    const imagem = new Image();
    imagem.src = `data:image/png;base64,${captura}`;
    await imagem.decode();
    const tela = document.createElement('canvas');
    tela.width = imagem.width;
    tela.height = imagem.height;
    const contexto = tela.getContext('2d') as CanvasRenderingContext2D;
    contexto.drawImage(imagem, 0, 0);
    // Distância (soma dos canais) entre o pixel e uma cor "rgb(r, g, b)".
    const distancia = (x: number, y: number, cor: string) => {
      const pixel = contexto.getImageData(x, y, 1, 1).data;
      const canais = cor.match(/\d+/g) as RegExpMatchArray;
      return canais.reduce((soma, canal, n) => soma + Math.abs(pixel[n] - Number(canal)), 0);
    };
    return { distancia, base: imagem.height - 1, meio: Math.floor(imagem.height / 2) };
  }

  it.each([
    ['em-estoque', '--cor-sucesso'],
    ['estoque-baixo', '--cor-destaque'],
  ] as const)('recorta o início do preenchimento em %s pelo raio de pílula', async (sit, token) => {
    await criar(82, sit, 412);
    const { distancia, base, meio } = await fotografarBarra();
    const fill = corDaPaleta(token, 'claro');
    const pagina = corDaPaleta('--cor-fundo', 'claro');

    expect(distancia(2, meio, fill)).toBeLessThan(10);
    // Cantos do início: fora do arco, aparece o fundo da página.
    for (const y of [0, base]) {
      expect(distancia(0, y, pagina)).toBeLessThan(distancia(0, y, fill));
    }
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('cores no tema %s', (tema) => {
    beforeEach(() => definirTema(tema));

    it.each([
      ['em-estoque', '--cor-sucesso'],
      ['estoque-baixo', '--cor-destaque'],
    ] as const)('COR: CA-05 preenchimento %s usa %s', async (situacao, token) => {
      await criar(50, situacao, 10);

      expect(corDoPreenchimento()).toBe(corDaPaleta(token, tema));
    });

    it('COR: CA-05 em-falta não pinta o preenchimento', async () => {
      await criar(30, 'em-falta', 0);

      expect(corDoPreenchimento()).toBe('rgba(0, 0, 0, 0)');
    });

    it.each<SituacaoEstoque>(['em-estoque', 'estoque-baixo', 'em-falta'])(
      'COR: CA-05 trilho e texto em %s',
      async (situacao) => {
        await criar(50, situacao, 10);

        expect(corDe(parte('.mdc-linear-progress__buffer-bar'), 'background-color')).toBe(
          corDaPaleta('--cor-borda', tema),
        );
        expect(corDe(raiz, 'color')).toBe(corDaPaleta('--cor-texto', tema));
      },
    );
  });
});
