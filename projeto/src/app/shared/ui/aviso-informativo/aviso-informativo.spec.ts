import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatIconHarness } from '@angular/material/icon/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { AvisoInformativo } from './aviso-informativo';

const MENSAGEM = 'Pedidos confirmados até as 14h saem para entrega no mesmo dia.';

async function criar(texto = MENSAGEM) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(AvisoInformativo);
  fixture.componentRef.setInput('texto', texto);
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const nota = () => page.getByRole('note').element() as HTMLElement;
  const icone = () => raiz.querySelector('mat-icon') as HTMLElement;
  const mensagem = () => raiz.querySelector('span') as HTMLElement;
  return { fixture, raiz, loader, nota, icone, mensagem };
}

@Component({
  imports: [AvisoInformativo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button">Antes</button>
    <app-aviso-informativo texto="Aviso" />
    <button type="button">Depois</button>
  `,
})
class EntreBotoes {}

describe('AvisoInformativo', () => {
  it('CA-01: mostra a mensagem dentro de um elemento com papel note', async () => {
    const { nota } = await criar();

    await expect.element(page.getByRole('note')).toBeVisible();
    await expect.element(page.getByRole('note').getByText(MENSAGEM)).toBeVisible();
    expect(nota().tagName).toBe('MAT-CARD');
  });

  it('CA-01: acompanha a troca do texto', async () => {
    const { fixture, mensagem } = await criar();
    fixture.componentRef.setInput('texto', 'Outra informação');
    await fixture.whenStable();

    expect(mensagem().textContent).toBe('Outra informação');
  });

  it('CA-02: o ícone info não é exposto a leitores de tela', async () => {
    const { loader, icone } = await criar();
    const harness = await loader.getHarness(MatIconHarness);

    expect(await harness.getName()).toBe('info');
    expect(icone().getAttribute('aria-hidden')).toBe('true');
  });

  it('Entradas: texto vazio mantém a faixa só com o ícone', async () => {
    const { nota, mensagem, icone } = await criar('');

    expect(mensagem().textContent).toBe('');
    expect(icone().getBoundingClientRect().width).toBe(18);
    expect(nota().getBoundingClientRect().height).toBeGreaterThan(0);
  });

  it('Interação e acessibilidade: não é interativo nem recebe foco', async () => {
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    const fixture = TestBed.createComponent(EntreBotoes);
    await fixture.whenStable();
    const aviso = page.getByRole('note').element();

    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe('Antes');
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe('Depois');
    expect(aviso.querySelector('button, a, input, [tabindex]')).toBeNull();
    expect(aviso.hasAttribute('tabindex')).toBe(false);
  });

  it('Estados (Padrão): ícone de 18px ao topo, espaço de 10px, padding 12px 14px e raio 6px', async () => {
    const { loader, raiz, nota, icone, mensagem } = await criar();
    await loader.getHarness(MatCardHarness);
    raiz.style.width = '200px';
    const estilo = getComputedStyle(nota());
    const caixa = nota().getBoundingClientRect();
    const caixaIcone = icone().getBoundingClientRect();
    const caixaTexto = mensagem().getBoundingClientRect();

    expect(estilo.padding).toBe('12px 14px');
    expect(getComputedStyle(mensagem()).fontSize).toBe('14px');
    expect(getComputedStyle(mensagem()).fontWeight).toBe('400');
    expect(getComputedStyle(mensagem()).fontFamily).toContain('Segoe UI');
    expect(estilo.borderRadius).toBe('6px');
    expect(caixaIcone.width).toBe(18);
    expect(caixaIcone.height).toBe(18);
    expect(getComputedStyle(icone()).fontSize).toBe('18px');
    expect(getComputedStyle(icone()).fontFamily).toContain('Material Symbols Outlined');
    expect(caixaIcone.left - caixa.left).toBe(14);
    expect(caixaIcone.top - caixa.top).toBe(12);
    expect(caixaTexto.top - caixa.top).toBe(12);
    expect(caixaTexto.left - caixaIcone.right).toBe(10);
    expect(caixaTexto.height).toBeGreaterThan(caixaIcone.height);
  });

  it('Responsividade: ocupa a largura disponível e o texto quebra linha', async () => {
    const { raiz, nota, icone, mensagem } = await criar();
    raiz.style.width = '600px';
    expect(nota().getBoundingClientRect().width).toBe(600);
    const alturaLarga = mensagem().getBoundingClientRect().height;

    raiz.style.width = '160px';
    expect(nota().getBoundingClientRect().width).toBe(160);
    expect(mensagem().getBoundingClientRect().height).toBeGreaterThan(alturaLarga);
    expect(icone().getBoundingClientRect().width).toBe(18);
    expect(nota().scrollWidth).toBeLessThanOrEqual(nota().clientWidth);
  });

  it('Responsividade: palavra maior que o espaço também quebra, sem transbordar', async () => {
    const { raiz, nota, mensagem } = await criar('a'.repeat(200));
    raiz.style.width = '160px';

    expect(nota().scrollWidth).toBeLessThanOrEqual(nota().clientWidth);
    expect(mensagem().getBoundingClientRect().right).toBeLessThanOrEqual(
      nota().getBoundingClientRect().right - 14,
    );
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    beforeEach(() => definirTema(tema));
    afterEach(async () => {
      await userEvent.unhover(document.body);
      definirTema('claro');
    });

    it('COR: CA-03 fundo, texto e ícone de informação, sem borda nem sombra', async () => {
      const { nota, icone, mensagem } = await criar();

      expect(corDe(nota(), 'background-color')).toBe(corDaPaleta('--cor-info-fundo', tema));
      expect(corDe(mensagem(), 'color')).toBe(corDaPaleta('--cor-info-texto', tema));
      expect(corDe(icone(), 'color')).toBe(corDaPaleta('--cor-info-texto', tema));
      const estilo = getComputedStyle(nota());
      for (const lado of ['top', 'right', 'bottom', 'left']) {
        expect(estilo.getPropertyValue(`border-${lado}-width`), lado).toBe('0px');
      }
      expect(estilo.boxShadow).toBe('none');
      expect(getComputedStyle(nota(), '::after').borderTopStyle).toBe('none');
    });

    it('COR: CA-03 passar o mouse não muda as cores', async () => {
      const { nota, mensagem } = await criar();
      await userEvent.hover(nota());

      expect(corDe(nota(), 'background-color')).toBe(corDaPaleta('--cor-info-fundo', tema));
      expect(corDe(mensagem(), 'color')).toBe(corDaPaleta('--cor-info-texto', tema));
      expect(getComputedStyle(nota()).boxShadow).toBe('none');
    });
  });
});
