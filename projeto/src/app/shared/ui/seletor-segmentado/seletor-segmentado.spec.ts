import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  MatButtonToggleGroupHarness,
  MatButtonToggleHarness,
} from '@angular/material/button-toggle/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { SeletorSegmentado } from './seletor-segmentado';

@Component({
  selector: 'app-anfitriao',
  imports: [SeletorSegmentado],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-seletor-segmentado
      rotuloAcessivel="Período"
      [opcoes]="opcoes"
      [valor]="valor()"
      (valorChange)="escolher($event)"
    />
  `,
})
class Anfitriao {
  readonly opcoes = [
    { valor: '6', rotulo: '6 meses' },
    { valor: '12', rotulo: '12 meses' },
  ];
  readonly valor = signal('12');
  readonly emitidos: string[] = [];

  escolher(valor: string): void {
    this.emitidos.push(valor);
    this.valor.set(valor);
  }
}

describe('SeletorSegmentado', () => {
  let fixture: ComponentFixture<Anfitriao>;
  let carregador: HarnessLoader;

  const opcao = (texto: string): Promise<MatButtonToggleHarness> =>
    carregador.getHarness(MatButtonToggleHarness.with({ text: texto }));

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    fixture = TestBed.createComponent(Anfitriao);
    carregador = TestbedHarnessEnvironment.loader(fixture);
    await fixture.whenStable();
  });

  it('CA-01: marca somente a opção igual a valor, na ordem recebida', async () => {
    const grupo = await carregador.getHarness(MatButtonToggleGroupHarness);
    const opcoes = await grupo.getToggles();
    expect(await Promise.all(opcoes.map((o) => o.getText()))).toEqual(['6 meses', '12 meses']);
    expect(await Promise.all(opcoes.map((o) => o.isChecked()))).toEqual([false, true]);
  });

  it('CA-01: acompanha a mudança de valor vinda de fora, sem emitir', async () => {
    fixture.componentInstance.valor.set('6');
    await fixture.whenStable();
    expect(await (await opcao('6 meses')).isChecked()).toBe(true);
    expect(await (await opcao('12 meses')).isChecked()).toBe(false);
    expect(fixture.componentInstance.emitidos).toEqual([]);
  });

  it('CA-01: com valor fora de opcoes, nada é marcado, escolhido ou emitido', async () => {
    const conferir = async (): Promise<void> => {
      await fixture.whenStable();
      const grupo = await carregador.getHarness(MatButtonToggleGroupHarness);
      const marcadas = await Promise.all((await grupo.getToggles()).map((o) => o.isChecked()));
      expect(marcadas).toEqual([false, false]);
      expect(fixture.componentInstance.valor()).toBe('99');
      expect(fixture.componentInstance.emitidos).toEqual([]);
    };

    // Valor trocado depois de renderizado.
    fixture.componentInstance.valor.set('99');
    await conferir();

    // Valor sem opção já na criação.
    fixture.destroy();
    fixture = TestBed.createComponent(Anfitriao);
    fixture.componentInstance.valor.set('99');
    carregador = TestbedHarnessEnvironment.loader(fixture);
    await conferir();
  });

  it('CA-02: clicar em uma opção inativa muda o valor para o dela', async () => {
    await (await opcao('6 meses')).check();
    expect(fixture.componentInstance.valor()).toBe('6');
    expect(fixture.componentInstance.emitidos).toEqual(['6']);
    expect(await (await opcao('6 meses')).isChecked()).toBe(true);
    expect(await (await opcao('12 meses')).isChecked()).toBe(false);
  });

  it('CA-02: as setas do teclado escolhem outra opção', async () => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    await fixture.whenStable();
    expect(fixture.componentInstance.emitidos).toEqual(['6']);
  });

  it('CA-03: clicar na opção ativa não muda o valor nem a desmarca', async () => {
    await userEvent.click(page.getByRole('radio', { name: '12 meses' }));
    await fixture.whenStable();
    expect(fixture.componentInstance.valor()).toBe('12');
    expect(fixture.componentInstance.emitidos).toEqual([]);
    expect(await (await opcao('12 meses')).isChecked()).toBe(true);
  });

  it('CA-04: o grupo tem o nome acessível recebido em rotuloAcessivel', async () => {
    await expect.element(page.getByRole('radiogroup', { name: 'Período' })).toBeInTheDocument();
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('cores no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const grupo = () => page.getByRole('radiogroup', { name: 'Período' }).element();
    const botao = (nome: string) =>
      page.getByRole('radio', { name: nome }).element() as HTMLElement;
    // O fundo e a sombra do segmento ficam no elemento que envolve o botão.
    const segmento = (nome: string) => botao(nome).parentElement as HTMLElement;
    const texto = (nome: string) => botao(nome).firstElementChild as HTMLElement;

    // Camada de estado que o Material pinta por cima da opção no hover.
    const camada = (nome: string) =>
      segmento(nome).querySelector('.mat-button-toggle-focus-overlay') as HTMLElement;

    const conferirCores = () => {
      expect(corDe(grupo(), 'background-color')).toBe(cor('--cor-fundo'));
      expect(corDe(segmento('12 meses'), 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(texto('12 meses'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(segmento('6 meses'), 'background-color')).toBe('rgba(0, 0, 0, 0)');
      expect(corDe(texto('6 meses'), 'color')).toBe(cor('--cor-texto-suave'));
    };

    beforeEach(() => definirTema(tema));

    afterEach(async () => {
      await userEvent.unhover(document.body);
      definirTema('claro');
    });

    it('COR: CA-05 grupo, opção ativa e opção inativa', () => {
      conferirCores();
      const sombra = tema === 'claro' ? '0.08' : '0.3';
      expect(getComputedStyle(segmento('12 meses')).boxShadow).toBe(
        `rgba(0, 0, 0, ${sombra}) 0px 1px 2px 0px`,
      );
      expect(getComputedStyle(segmento('6 meses')).boxShadow).toBe('none');
    });

    it('COR: hover não altera as cores das opções', async () => {
      for (const nome of ['6 meses', '12 meses']) {
        await userEvent.hover(botao(nome));
        expect(segmento(nome).matches(':hover'), nome).toBe(true);
        conferirCores();
        expect(corDe(camada('6 meses'), 'background-color')).toBe('rgba(0, 0, 0, 0)');
        expect(corDe(camada('12 meses'), 'background-color')).toBe('rgba(0, 0, 0, 0)');
      }
    });

    it('COR: foco por teclado com contorno --cor-foco, sem recorte pelo grupo', async () => {
      await userEvent.tab();
      const focado = document.activeElement as HTMLElement;
      expect(focado).toBe(botao('12 meses'));
      expect(corDe(focado, 'outline-color')).toBe(cor('--cor-foco'));
      expect(getComputedStyle(focado).outlineStyle).toBe('solid');
      expect(getComputedStyle(focado).outlineWidth).toBe('2px');
      expect(getComputedStyle(grupo()).overflow).toBe('visible');
    });
  });

  it('Estado Padrão: aplica as medidas da spec', () => {
    const grupo = page.getByRole('radiogroup').element();
    expect(getComputedStyle(grupo).borderRadius).toBe('6px');
    expect(getComputedStyle(grupo).padding).toBe('3px');
    const ativa = page.getByRole('radio', { name: '12 meses' }).element();
    const inativa = page.getByRole('radio', { name: '6 meses' }).element();
    expect(getComputedStyle(ativa.firstElementChild!).fontSize).toBe('12px');
    expect(getComputedStyle(ativa.firstElementChild!).fontWeight).toBe('600');
    expect(getComputedStyle(inativa.firstElementChild!).fontWeight).toBe('400');
    expect(getComputedStyle(ativa.parentElement!).borderRadius).toBe('4px');
  });
});
