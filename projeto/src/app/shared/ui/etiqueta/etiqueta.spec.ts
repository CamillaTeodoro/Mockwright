import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatChipHarness, MatChipSetHarness } from '@angular/material/chips/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { Tom } from '../../../core/modelos';
import { Etiqueta } from './etiqueta';

const TONS: Tom[] = ['sucesso', 'alerta', 'erro', 'info'];

async function criar(tom: Tom = 'sucesso', texto = 'Entregue') {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(Etiqueta);
  fixture.componentRef.setInput('tom', tom);
  fixture.componentRef.setInput('texto', texto);
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  const chip = () => raiz.querySelector('mat-chip') as HTMLElement;
  return { fixture, raiz, chip };
}

@Component({
  imports: [Etiqueta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button">Antes</button>
    <app-etiqueta tom="info" texto="Em transporte" />
    <button type="button">Depois</button>
  `,
})
class EntreBotoes {}

describe('Etiqueta', () => {
  it('CA-01: mostra o texto recebido', async () => {
    const { fixture } = await criar('sucesso', 'Entregue');
    const chip = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatChipHarness);

    expect(await chip.getText()).toBe('Entregue');
    await expect.element(page.getByText('Entregue')).toBeVisible();
  });

  it('CA-01: acompanha a troca de texto e tom', async () => {
    const { fixture, chip } = await criar('sucesso', 'Entregue');
    fixture.componentRef.setInput('tom', 'erro');
    fixture.componentRef.setInput('texto', 'Cancelado');
    await fixture.whenStable();

    expect(chip().textContent?.trim()).toBe('Cancelado');
    expect(corDe(chip(), 'color')).toBe(corDaPaleta('--cor-erro-texto', 'claro'));
  });

  it('CA-03: não é alcançável por Tab nem tem papel de botão', async () => {
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    const fixture = TestBed.createComponent(EntreBotoes);
    await fixture.whenStable();
    const etiqueta = (fixture.nativeElement as HTMLElement).querySelector(
      'app-etiqueta',
    ) as HTMLElement;

    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe('Antes');
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe('Depois');

    expect(etiqueta.querySelector('button, [role="button"], [tabindex="0"]')).toBeNull();
    expect(page.getByRole('button').elements()).toHaveLength(2);
    const conjunto = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatChipSetHarness);
    expect(await conjunto.getChips()).toHaveLength(1);
  });

  it('é uma pílula de 12px/600, sem quebra de linha e sem recuo', async () => {
    const { raiz, chip } = await criar('alerta', 'Em separação');
    raiz.style.width = '30px';
    const estilo = getComputedStyle(chip());

    expect(estilo.borderTopLeftRadius).toBe('99px');
    expect(estilo.fontSize).toBe('12px');
    expect(estilo.fontWeight).toBe('600');
    expect(estilo.padding).toBe('2px 9px');
    expect(estilo.whiteSpace).toBe('nowrap');
    expect(chip().getBoundingClientRect().height).toBeLessThan(24);
    expect(chip().getBoundingClientRect().left).toBe(raiz.getBoundingClientRect().left);
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    beforeEach(() => definirTema(tema));
    afterEach(() => definirTema('claro'));

    it.each(TONS)('COR: CA-02 tom %s', async (tom) => {
      const { chip } = await criar(tom, 'Situação');
      const rotulo = page.getByText('Situação').element();

      expect(corDe(rotulo, 'color')).toBe(corDaPaleta(`--cor-${tom}-texto`, tema));
      expect(corDe(chip(), 'background-color')).toBe(corDaPaleta(`--cor-${tom}-fundo`, tema));
    });
  });
});
