import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatTooltipHarness } from '@angular/material/tooltip/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { CelulaProduto } from './celula-produto';

const NOME = 'Suco de laranja 900 ml';
const NOME_LONGO =
  'Leite integral UHT fortificado com vitaminas e minerais, caixa fechada com doze unidades de um litro';
const FOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36"><rect width="36" height="36" fill="#ff0000"/></svg>',
)}`;

async function criar({ nome = NOME, sku = '30882', imagemUrl = FOTO as string | null } = {}) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(CelulaProduto);
  fixture.componentRef.setInput('nome', nome);
  fixture.componentRef.setInput('sku', sku);
  fixture.componentRef.setInput('imagemUrl', imagemUrl);
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  const achar = (seletor: string) => raiz.querySelector(seletor) as HTMLElement;
  const miniatura = () => achar('app-imagem-produto');
  const elNome = () => achar('.nome');
  const elSku = () => achar('.sku');
  const dica = () => TestbedHarnessEnvironment.loader(fixture).getHarness(MatTooltipHarness);
  return { fixture, raiz, miniatura, elNome, elSku, dica };
}

const caixa = (elemento: Element) => elemento.getBoundingClientRect();

describe('CelulaProduto', () => {
  it('CA-01: mostra o nome e "SKU 30882"', async () => {
    const { raiz, elNome } = await criar();

    const celula = page.elementLocator(raiz);
    await expect.element(celula.getByText(NOME, { exact: true })).toBeVisible();
    await expect.element(celula.getByText('SKU 30882', { exact: true })).toBeVisible();
    expect(elNome().textContent?.trim()).toBe(NOME);
    expect(raiz.querySelector('a, button, input, [tabindex]')).toBeNull();
  });

  it('CA-01: o texto do SKU acompanha a entrada', async () => {
    const { fixture, elSku } = await criar({ sku: '10417' });
    expect(elSku().textContent?.trim()).toBe('SKU 10417');

    fixture.componentRef.setInput('sku', '55001');
    await fixture.whenStable();

    expect(elSku().textContent?.trim()).toBe('SKU 55001');
  });

  it('CA-02: a miniatura tem o nome acessível "Foto do produto: <nome>"', async () => {
    const { raiz } = await criar();

    const foto = page.getByRole('img', { name: `Foto do produto: ${NOME}`, exact: true });
    await expect.element(foto).toBeVisible();
    expect(foto.element().getAttribute('src')).toBe(FOTO);
    expect(raiz.querySelectorAll('img')).toHaveLength(1);
  });

  it('CA-02: sem imagem, o espaço reservado mantém o mesmo nome acessível', async () => {
    const { raiz } = await criar({ imagemUrl: null });

    await expect
      .element(page.getByRole('img', { name: `Foto do produto: ${NOME}`, exact: true }))
      .toBeVisible();
    expect(raiz.querySelector('img')).toBeNull();
  });

  it('CA-02: trocar o nome atualiza o texto, a descrição da foto e a dica', async () => {
    const { fixture, elNome, dica } = await criar();

    fixture.componentRef.setInput('nome', 'Café torrado');
    await fixture.whenStable();

    expect(elNome().textContent?.trim()).toBe('Café torrado');
    await expect
      .element(page.getByRole('img', { name: 'Foto do produto: Café torrado', exact: true }))
      .toBeVisible();
    const tooltip = await dica();
    await tooltip.show();
    expect(await tooltip.getTooltipText()).toBe('Café torrado');
  });

  it('CA-03: nome longo fica em uma linha, com 280px e reticências', async () => {
    const { elNome } = await criar({ nome: NOME_LONGO });
    const estilo = getComputedStyle(elNome());

    expect(caixa(elNome()).width).toBe(280);
    expect(elNome().scrollWidth).toBeGreaterThan(elNome().clientWidth);
    expect(estilo.textOverflow).toBe('ellipsis');
    expect(estilo.overflowX).toBe('hidden');
    expect(estilo.whiteSpace).toBe('nowrap');
    expect(caixa(elNome()).height).toBeLessThan(2 * parseFloat(estilo.fontSize));
  });

  it('CA-03: dentro de uma tabela, o nome longo não alarga a célula além do limite', async () => {
    const { raiz, elNome } = await criar({ nome: NOME_LONGO });
    const tabela = document.createElement('table');
    tabela.style.cssText = 'border-collapse: collapse; width: 100px';
    const celula = tabela.insertRow().insertCell();
    celula.style.padding = '0';
    raiz.parentElement?.appendChild(tabela);
    celula.appendChild(raiz);

    try {
      expect(caixa(elNome()).width).toBe(280);
      expect(caixa(celula).width).toBe(36 + 10 + 280);
    } finally {
      tabela.remove();
    }
  });

  it('Estados (Padrão): a dica do nome mostra o nome completo ao passar o mouse', async () => {
    const { elNome, dica } = await criar({ nome: NOME_LONGO });
    const tooltip = await dica();
    expect(await tooltip.isOpen()).toBe(false);

    await userEvent.hover(elNome());

    await expect.poll(() => tooltip.isOpen()).toBe(true);
    expect(await tooltip.getTooltipText()).toBe(NOME_LONGO);
    await userEvent.unhover(elNome());
  });

  it('Suposições: nome curto, sem reticências, também tem dica', async () => {
    const { elNome, dica } = await criar();
    expect(elNome().scrollWidth).toBe(elNome().clientWidth);

    const tooltip = await dica();
    await tooltip.show();

    expect(await tooltip.getTooltipText()).toBe(NOME);
  });

  it('Estados (Padrão): miniatura de 36px, 10px de espaço, SKU de 12px abaixo do nome', async () => {
    const { miniatura, elNome, elSku } = await criar();
    const foto = caixa(miniatura());

    expect([foto.width, foto.height]).toEqual([36, 36]);
    expect(caixa(elNome()).left - foto.right).toBe(10);
    expect(caixa(elSku()).left).toBe(caixa(elNome()).left);
    expect(caixa(elSku()).top).toBeGreaterThanOrEqual(caixa(elNome()).bottom);
    expect(getComputedStyle(elSku()).fontSize).toBe('12px');
    const meioTexto = (caixa(elNome()).top + caixa(elSku()).bottom) / 2;
    expect(Math.abs(meioTexto - (foto.top + foto.height / 2))).toBeLessThanOrEqual(1);
  });

  it('Suposições: o SKU não quebra linha em célula estreita', async () => {
    const { raiz, elSku } = await criar({ nome: 'Sal' });
    const altura = caixa(elSku()).height;

    raiz.style.width = '50px';

    expect(caixa(elSku()).height).toBe(altura);
    expect(getComputedStyle(elSku()).whiteSpace).toBe('nowrap');
  });

  it('Responsividade: igual em desktop, tablet e celular', async () => {
    const { miniatura, elNome, elSku } = await criar({ nome: NOME_LONGO });
    const medidas = () =>
      [miniatura(), elNome(), elSku()].map((e) => {
        const { x, width, height } = caixa(e);
        return [x, width, height, getComputedStyle(e).fontSize];
      });
    const desktop = medidas();

    try {
      for (const [largura, altura] of [
        [900, 800],
        [390, 800],
      ]) {
        await page.viewport(largura, altura);
        expect(medidas()).toEqual(desktop);
      }
    } finally {
      await page.viewport(1280, 800);
    }
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    beforeEach(() => definirTema(tema));
    afterEach(() => definirTema('claro'));

    it('COR: CA-04 nome em --cor-texto e SKU em --cor-texto-suave, sem herdar da célula', async () => {
      const { raiz, elNome, elSku } = await criar();
      const pai = raiz.parentElement as HTMLElement;
      pai.style.color = 'red';

      try {
        expect(corDe(elNome(), 'color')).toBe(corDaPaleta('--cor-texto', tema));
        expect(corDe(elSku(), 'color')).toBe(corDaPaleta('--cor-texto-suave', tema));
      } finally {
        pai.style.color = '';
      }
    });

    it('COR: Estados (Padrão): a linha não pinta fundo, nem com o mouse sobre o nome', async () => {
      const { raiz, elNome, elSku } = await criar();
      await userEvent.hover(elNome());

      for (const elemento of [raiz, elNome(), elSku()]) {
        expect(corDe(elemento, 'background-color')).toBe('rgba(0, 0, 0, 0)');
      }
      expect(corDe(elNome(), 'color')).toBe(corDaPaleta('--cor-texto', tema));
      await userEvent.unhover(elNome());
    });

    it('COR: Estados (Padrão): dica com fundo inverso e texto claro', async () => {
      const { dica } = await criar();
      const tooltip = await dica();
      await tooltip.show();

      const superficie = document.querySelector('.mat-mdc-tooltip-surface') as HTMLElement;

      expect(corDe(superficie, 'background-color')).toBe(corDaPaleta('--cor-inversa-fundo', tema));
      expect(corDe(superficie, 'color')).toBe(corDaPaleta('--cor-texto-sobre-primaria', tema));
    });
  });
});
