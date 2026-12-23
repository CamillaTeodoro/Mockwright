import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatChipListboxHarness, MatChipOptionHarness } from '@angular/material/chips/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { ChipsFiltro } from './chips-filtro';

const OPCOES = [
  { valor: 'todos', rotulo: 'Todos' },
  { valor: 'graos', rotulo: 'Grãos' },
  { valor: 'laticinios', rotulo: 'Laticínios' },
  { valor: 'bebidas', rotulo: 'Bebidas' },
  { valor: 'limpeza', rotulo: 'Limpeza' },
  { valor: 'em-falta', rotulo: 'Em falta' },
];

let fixture: ComponentFixture<ChipsFiltro>;
let raiz: HTMLElement;
let emitidos: string[];

async function criar(opcoes = OPCOES, valor = 'todos'): Promise<void> {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  fixture = TestBed.createComponent(ChipsFiltro);
  fixture.componentRef.setInput('opcoes', opcoes);
  fixture.componentRef.setInput('valor', valor);
  fixture.componentRef.setInput('rotuloAcessivel', 'Categoria');
  emitidos = [];
  fixture.componentInstance.valor.subscribe((v) => emitidos.push(v));
  raiz = fixture.nativeElement as HTMLElement;
  await fixture.whenStable();
}

const lista = () => TestbedHarnessEnvironment.loader(fixture).getHarness(MatChipListboxHarness);
const chips = async (): Promise<MatChipOptionHarness[]> => (await lista()).getChips();
const selecionados = async (): Promise<string[]> => {
  const marcados: string[] = [];
  for (const chip of await chips()) {
    if (await chip.isSelected()) marcados.push(await chip.getText());
  }
  return marcados;
};
const opcao = (nome: string) =>
  page.getByRole('option', { name: nome, exact: true }).element() as HTMLElement;
const hosts = () => Array.from(raiz.querySelectorAll<HTMLElement>('mat-chip-option'));

describe('ChipsFiltro', () => {
  it('CA-01: mostra 6 chips e só o do valor está selecionado', async () => {
    await criar();
    expect((await chips()).length).toBe(6);
    expect(await Promise.all((await chips()).map((c) => c.getText()))).toEqual(
      OPCOES.map((o) => o.rotulo),
    );
    expect(await selecionados()).toEqual(['Todos']);
    await expect.element(page.getByRole('listbox', { name: 'Categoria' })).toBeInTheDocument();
  });

  it('CA-02: clicar em um inativo muda o valor e só ele fica selecionado', async () => {
    await criar();
    await userEvent.click(opcao('Bebidas'));
    await fixture.whenStable();
    expect(fixture.componentInstance.valor()).toBe('bebidas');
    expect(emitidos).toEqual(['bebidas']);
    expect(await selecionados()).toEqual(['Bebidas']);
  });

  it('CA-03: clicar no ativo não muda o valor nem desmarca', async () => {
    await criar();
    await userEvent.click(opcao('Todos'));
    await fixture.whenStable();
    await userEvent.click(opcao('Todos'));
    await fixture.whenStable();
    expect(fixture.componentInstance.valor()).toBe('todos');
    expect(emitidos).toEqual([]);
    expect(await selecionados()).toEqual(['Todos']);
  });

  it('CA-04: sem opções, nada é renderizado', async () => {
    await criar([]);
    expect(raiz.children.length).toBe(0);
    expect(raiz.textContent?.trim()).toBe('');
  });

  it('Entradas (valor): acompanha a mudança vinda de fora', async () => {
    await criar();
    fixture.componentRef.setInput('valor', 'limpeza');
    await fixture.whenStable();
    expect(await selecionados()).toEqual(['Limpeza']);
  });

  it('Suposições (valor fora de opcoes): nenhum chip fica selecionado e nada é emitido', async () => {
    await criar(OPCOES, 'inexistente');
    expect((await chips()).length).toBe(6);
    expect(await selecionados()).toEqual([]);
    expect(fixture.componentInstance.valor()).toBe('inexistente');
    expect(emitidos).toEqual([]);
  });

  it('Suposições (valor fora de opcoes): a troca por fora desmarca o chip ativo', async () => {
    await criar();
    fixture.componentRef.setInput('valor', 'inexistente');
    await fixture.whenStable();
    expect(await selecionados()).toEqual([]);
    expect(fixture.componentInstance.valor()).toBe('inexistente');
    expect(emitidos).toEqual([]);
  });

  it('Interação e acessibilidade: é operável por teclado e mantém um chip ativo', async () => {
    await criar();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard(' ');
    await fixture.whenStable();
    expect(fixture.componentInstance.valor()).toBe('graos');
    await userEvent.keyboard(' ');
    await fixture.whenStable();
    expect(await selecionados()).toEqual(['Grãos']);
    expect(emitidos).toEqual(['graos']);
  });

  it('Estado Padrão: quebra linha com 8px entre os chips, padding 6px 12px e formato de pílula', async () => {
    await criar();
    raiz.style.width = '220px';
    const caixas = hosts().map((h) => h.getBoundingClientRect());
    const primeiraLinha = caixas.filter((c) => c.top === caixas[0].top);
    const segunda = caixas[primeiraLinha.length];
    expect(primeiraLinha.length).toBeGreaterThan(1);
    expect(primeiraLinha.length).toBeLessThan(caixas.length);
    expect(caixas[1].left - caixas[0].right).toBeCloseTo(8, 0);
    expect(segunda.top - caixas[0].bottom).toBeCloseTo(8, 0);
    expect(caixas[0].left).toBeCloseTo(raiz.getBoundingClientRect().left, 0);
    expect(caixas[0].top).toBeCloseTo(raiz.getBoundingClientRect().top, 0);
    expect(caixas[0].height).toBe(32);
    const rotulo = hosts()[0].querySelector('.mdc-evolution-chip__text-label') as Element;
    expect(rotulo.getBoundingClientRect().left - caixas[0].left).toBeCloseTo(12, 0);
    expect(rotulo.getBoundingClientRect().top - caixas[0].top).toBeCloseTo(6, 0);
    expect(getComputedStyle(opcao('Todos'), '::before').borderTopLeftRadius).toBe('99px');
  });
});

describe.each<TemaDeTeste>(['claro', 'escuro'])('ChipsFiltro, cores no tema %s', (tema) => {
  const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
  const texto = (indice: number) =>
    hosts()[indice].querySelector('.mdc-evolution-chip__text-label') as Element;
  const conferir = (indice: number, fundo: string, borda: string, letra: string) => {
    const botao = opcao(OPCOES[indice].rotulo);
    expect(corDe(hosts()[indice], 'background-color')).toBe(fundo);
    expect(corDe(botao, 'border-top-color', '::before')).toBe(borda);
    expect(getComputedStyle(botao, '::before').borderTopWidth).toBe('1px');
    expect(corDe(texto(indice), 'color')).toBe(letra);
  };
  const ativo = () =>
    conferir(0, cor('--cor-primaria'), cor('--cor-primaria'), cor('--cor-texto-sobre-primaria'));
  const inativo = () =>
    conferir(1, cor('--cor-superficie'), cor('--cor-borda'), cor('--cor-texto'));

  beforeEach(async () => {
    definirTema(tema);
    await criar();
  });

  afterEach(async () => {
    await userEvent.unhover(document.body);
    definirTema('claro');
  });

  it('CA-05 COR: chip ativo e inativo', () => {
    ativo();
    inativo();
    expect(getComputedStyle(texto(0)).fontWeight).toBe('600');
    expect(getComputedStyle(texto(1)).fontWeight).toBe('400');
    expect(raiz.querySelector('.mat-mdc-chip-graphic')).toBeNull();
  });

  it('COR: Estado Padrão, hover não altera as cores nem pinta a camada de estado', async () => {
    const semCamada = (indice: number) => {
      const chip = hosts()[indice];
      expect(chip.matches(':hover')).toBe(true);
      const camada = chip.querySelector('.mat-mdc-chip-focus-overlay') as Element;
      expect(getComputedStyle(camada).opacity).toBe('0');
      expect(corDe(camada, 'background-color')).toBe('rgba(0, 0, 0, 0)');
    };
    await userEvent.hover(opcao('Todos'));
    ativo();
    semCamada(0);
    await userEvent.hover(opcao('Grãos'));
    inativo();
    semCamada(1);
  });

  it('COR: Interação e acessibilidade, foco por teclado com contorno --cor-foco', async () => {
    await userEvent.tab();
    expect(document.activeElement).toBe(opcao('Todos'));
    const chip = hosts()[0];
    expect(corDe(chip, 'outline-color')).toBe(cor('--cor-foco'));
    expect(getComputedStyle(chip).outlineStyle).toBe('solid');
    expect(getComputedStyle(chip).outlineWidth).toBe('2px');
    ativo();
    await userEvent.keyboard('{ArrowRight}');
    expect(corDe(hosts()[1], 'outline-color')).toBe(cor('--cor-foco'));
    expect(getComputedStyle(chip).outlineStyle).toBe('none');
    inativo();
  });
});
