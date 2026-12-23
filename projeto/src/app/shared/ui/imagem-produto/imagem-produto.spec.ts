import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatIconHarness } from '@angular/material/icon/testing';
import { page } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { ImagemProduto } from './imagem-produto';

const DESCRICAO = 'Foto do produto: café torrado';
// Imagem vermelha e larga (8:1), para distinguir dos tokens e exigir recorte.
const FOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="100"><rect width="800" height="100" fill="#ff0000"/></svg>',
)}`;
const QUEBRADA = 'data:image/png;base64,naoeimagem';

interface Opcoes {
  url?: string | null;
  formato?: 'cartao' | 'miniatura';
  /** Empurra o componente para longe da janela, para o carregamento adiado não começar. */
  foraDaTela?: boolean;
}

async function criar({ url = FOTO, formato, foraDaTela = false }: Opcoes = {}) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(ImagemProduto);
  const raiz = fixture.nativeElement as HTMLElement;
  if (foraDaTela) {
    raiz.style.marginTop = '20000px';
  }
  fixture.componentRef.setInput('url', url);
  fixture.componentRef.setInput('descricao', DESCRICAO);
  if (formato) {
    fixture.componentRef.setInput('formato', formato);
  }
  await fixture.whenStable();
  const imagem = () => raiz.querySelector('img');
  const reservado = () => raiz.querySelector<HTMLElement>('[role="img"]');
  const icone = () => raiz.querySelector('mat-icon');
  const medidas = () => {
    const { width, height } = raiz.getBoundingClientRect();
    return [width, height];
  };
  const trocarUrl = async (nova: string | null) => {
    fixture.componentRef.setInput('url', nova);
    await fixture.whenStable();
  };
  const carregada = () => expect.poll(() => imagem()?.naturalWidth).toBeGreaterThan(0);
  return { fixture, raiz, imagem, reservado, icone, medidas, trocarUrl, carregada };
}

/** Cor pintada em um ponto do componente, lida de uma captura dele. */
async function fotografar(elemento: HTMLElement) {
  const captura = await page.screenshot({ element: elemento, base64: true, save: false });
  const foto = new Image();
  foto.src = `data:image/png;base64,${captura}`;
  await foto.decode();
  const tela = document.createElement('canvas');
  tela.width = foto.width;
  tela.height = foto.height;
  const contexto = tela.getContext('2d') as CanvasRenderingContext2D;
  contexto.drawImage(foto, 0, 0);
  const pixel = (x: number, y: number) =>
    Array.from(contexto.getImageData(x, y, 1, 1).data.slice(0, 3));
  return { pixel, largura: foto.width, altura: foto.height };
}

describe('ImagemProduto', () => {
  it('CA-01: mostra a imagem com nome igual à descrição e carregamento adiado', async () => {
    const { imagem, carregada, reservado, icone } = await criar();
    await carregada();

    await expect.element(page.getByRole('img', { name: DESCRICAO })).toBeVisible();
    expect(page.getByRole('img', { name: DESCRICAO }).element()).toBe(imagem());
    expect(imagem()?.getAttribute('loading')).toBe('lazy');
    expect(imagem()?.getAttribute('src')).toBe(FOTO);
    expect(reservado()).toBeNull();
    expect(icone()).toBeNull();
  });

  it('CA-02: sem url não há img e o espaço reservado tem papel img com a descrição', async () => {
    const { imagem, reservado, icone, fixture } = await criar({ url: null });

    expect(imagem()).toBeNull();
    await expect.element(page.getByRole('img', { name: DESCRICAO })).toBeVisible();
    expect(page.getByRole('img', { name: DESCRICAO }).element()).toBe(reservado());
    const harness = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatIconHarness);
    expect(await harness.getName()).toBe('inventory_2');
    expect(icone()?.getAttribute('aria-hidden')).toBe('true');
  });

  it('CA-03: o evento error troca a imagem pelo espaço reservado', async () => {
    const { fixture, imagem, reservado, icone } = await criar();

    imagem()?.dispatchEvent(new Event('error'));
    await fixture.whenStable();

    expect(imagem()).toBeNull();
    expect(reservado()?.getAttribute('aria-label')).toBe(DESCRICAO);
    expect(icone()?.textContent?.trim()).toBe('inventory_2');
  });

  it('CA-03: um endereço que não é imagem cai no espaço reservado', async () => {
    const { imagem, reservado } = await criar({ url: QUEBRADA });

    await expect.poll(imagem).toBeNull();
    expect(reservado()?.getAttribute('aria-label')).toBe(DESCRICAO);
  });

  it('CA-03: depois de uma falha, uma nova url é carregada', async () => {
    const { imagem, reservado, trocarUrl, carregada } = await criar({ url: QUEBRADA });
    await expect.poll(imagem).toBeNull();

    await trocarUrl(FOTO);
    await carregada();
    expect(reservado()).toBeNull();

    await trocarUrl(null);
    expect(imagem()).toBeNull();
    expect(reservado()).not.toBeNull();
  });

  it('Suposições: url vazia é tratada como sem imagem', async () => {
    const { imagem, reservado } = await criar({ url: '' });

    expect(imagem()).toBeNull();
    expect(reservado()?.getAttribute('aria-label')).toBe(DESCRICAO);
  });

  it('CA-04: o formato miniatura mede 36px por 36px, raio 8px', async () => {
    const { raiz, medidas, carregada } = await criar({ formato: 'miniatura' });
    await carregada();

    expect(medidas()).toEqual([36, 36]);
    expect(getComputedStyle(raiz).borderRadius).toBe('8px');
  });

  it('CA-04: a miniatura sem imagem também mede 36px, sem encolher em linha flexível', async () => {
    const { raiz, medidas } = await criar({ url: null, formato: 'miniatura' });
    const linha = raiz.parentElement as HTMLElement;
    const anterior = linha.style.cssText;
    linha.style.cssText = 'display: flex; width: 20px';

    expect(medidas()).toEqual([36, 36]);
    linha.style.cssText = anterior;
  });

  it('Estados (Vazio): ícone centralizado, 24px no cartão', async () => {
    const { raiz, icone } = await criar({ url: null });
    raiz.style.width = '200px';
    const caixa = raiz.getBoundingClientRect();
    const caixaIcone = (icone() as Element).getBoundingClientRect();

    expect([caixaIcone.width, caixaIcone.height]).toEqual([24, 24]);
    expect(getComputedStyle(icone() as Element).fontSize).toBe('24px');
    expect(caixaIcone.left - caixa.left).toBe(88);
    expect(caixaIcone.top - caixa.top).toBe(63);
  });

  it('Estados (Vazio): ícone centralizado, 18px na miniatura', async () => {
    const { raiz, icone } = await criar({ url: null, formato: 'miniatura' });
    const caixa = raiz.getBoundingClientRect();
    const caixaIcone = (icone() as Element).getBoundingClientRect();

    expect([caixaIcone.width, caixaIcone.height]).toEqual([18, 18]);
    expect(getComputedStyle(icone() as Element).fontSize).toBe('18px');
    expect(caixaIcone.left - caixa.left).toBe(9);
    expect(caixaIcone.top - caixa.top).toBe(9);
  });

  it.each(['cartao', 'miniatura'] as const)(
    'Estados (Padrão): no formato %s a imagem ocupa tudo, com object-fit cover',
    async (formato) => {
      const { raiz, imagem, carregada } = await criar({ formato });
      await carregada();
      const caixa = (imagem() as HTMLImageElement).getBoundingClientRect();
      const host = raiz.getBoundingClientRect();

      expect(getComputedStyle(imagem() as Element).objectFit).toBe('cover');
      expect([caixa.width, caixa.height]).toEqual([host.width, host.height]);
    },
  );

  it('Responsividade: o cartão é o padrão, acompanha o contêiner e mantém 4:3', async () => {
    const { raiz, medidas, carregada } = await criar();
    await carregada();
    const conteiner = raiz.parentElement as HTMLElement;
    const anterior = conteiner.style.cssText;

    for (const largura of [400, 160]) {
      conteiner.style.width = `${largura}px`;
      expect(medidas()).toEqual([largura, largura * 0.75]);
    }
    conteiner.style.cssText = anterior;
  });

  it('Interação e acessibilidade: não tem elemento interativo nem focável', async () => {
    const { raiz } = await criar({ url: null });

    expect(raiz.querySelector('a, button, input, [tabindex]')).toBeNull();
    expect(raiz.hasAttribute('tabindex')).toBe(false);
  });

  it('Estados (Padrão): os cantos da miniatura são recortados na imagem pintada', async () => {
    const { raiz, carregada } = await criar({ formato: 'miniatura' });
    await carregada();
    const { pixel, largura, altura } = await fotografar(raiz);

    expect(pixel(Math.floor(largura / 2), Math.floor(altura / 2))).toEqual([255, 0, 0]);
    for (const [x, y] of [
      [0, 0],
      [largura - 1, 0],
      [0, altura - 1],
      [largura - 1, altura - 1],
    ]) {
      expect(pixel(x, y)).not.toEqual([255, 0, 0]);
    }
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    beforeEach(() => definirTema(tema));
    afterEach(() => definirTema('claro'));

    it.each(['cartao', 'miniatura'] as const)(
      'COR: CA-05 espaço reservado sem url, formato %s',
      async (formato) => {
        const { raiz, icone } = await criar({ url: null, formato });

        expect(corDe(raiz, 'background-color')).toBe(corDaPaleta('--cor-primaria-clara', tema));
        expect(corDe(icone() as Element, 'color')).toBe(corDaPaleta('--cor-primaria-texto', tema));
      },
    );

    it('COR: CA-05 espaço reservado após falha da imagem', async () => {
      const { raiz, imagem, icone } = await criar({ url: QUEBRADA });
      await expect.poll(imagem).toBeNull();

      expect(corDe(raiz, 'background-color')).toBe(corDaPaleta('--cor-primaria-clara', tema));
      expect(corDe(icone() as Element, 'color')).toBe(corDaPaleta('--cor-primaria-texto', tema));
    });

    it('COR: Suposições: o fundo permanece atrás da imagem carregada', async () => {
      const { raiz, carregada } = await criar();
      await carregada();

      expect(corDe(raiz, 'background-color')).toBe(corDaPaleta('--cor-primaria-clara', tema));
    });

    it('COR: Estados (Carregando): só o fundo, sem ícone', async () => {
      // Endereço de rede: o carregamento adiado não se aplica a data URL.
      const { raiz, imagem, icone } = await criar({ url: '/pendente.png', foraDaTela: true });

      expect(imagem()?.complete).toBe(false);
      expect(icone()).toBeNull();
      expect(corDe(raiz, 'background-color')).toBe(corDaPaleta('--cor-primaria-clara', tema));
    });
  });
});
