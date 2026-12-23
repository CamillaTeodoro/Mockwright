import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { TelaDetalhePedido } from './tela-detalhe-pedido';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, template: '' })
class ListaDePedidos {}

const ROTAS = [
  { path: 'pedidos', component: ListaDePedidos },
  { path: 'pedidos/:numero', component: TelaDetalhePedido },
];

function configurar() {
  TestBed.configureTestingModule({
    providers: [...provedoresDeTeste(), provideRouter(ROTAS, withComponentInputBinding())],
  });
}

async function criar(numero = '10482') {
  configurar();
  const fixture = TestBed.createComponent(TelaDetalhePedido);
  fixture.componentRef.setInput('numero', numero);
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  const loader = TestbedHarnessEnvironment.loader(fixture);
  return { fixture, raiz, loader };
}

const titulo = () => page.getByRole('heading', { level: 1 }).element() as HTMLElement;
const trilha = () => page.getByRole('navigation', { name: 'Trilha' }).element() as HTMLElement;
const aviso = () => page.getByRole('note').element() as HTMLElement;
const link = () =>
  page.getByRole('link', { name: 'Voltar para pedidos' }).element() as HTMLAnchorElement;
const caixa = (elemento: Element) => elemento.getBoundingClientRect();

describe('TelaDetalhePedido', () => {
  // Ponto neutro no canto inferior esquerdo: o ponteiro fica onde o teste anterior o deixou
  // (ex.: após um clique) e poderia pôr em hover o link do teste seguinte.
  const pontoNeutro = document.createElement('div');
  pontoNeutro.style.cssText = 'position:fixed;left:0;bottom:0;width:8px;height:8px';

  beforeAll(() => document.body.appendChild(pontoNeutro));
  beforeEach(() => userEvent.hover(pontoNeutro));
  afterAll(() => pontoNeutro.remove());

  it('CA-01: mostra o título "Pedido #10482" como h1 e a trilha do pedido', async () => {
    await criar();

    expect(page.getByRole('heading').elements()).toHaveLength(1);
    expect(titulo().textContent).toBe('Pedido #10482');
    expect(trilha().textContent).toBe('Operação / Pedidos / #10482');
  });

  it('CA-01: título e trilha acompanham a troca do número', async () => {
    const { fixture } = await criar();
    fixture.componentRef.setInput('numero', '10501');
    await fixture.whenStable();

    expect(titulo().textContent).toBe('Pedido #10501');
    expect(trilha().textContent).toBe('Operação / Pedidos / #10501');
  });

  it('CA-01: o número vem do parâmetro de rota, inclusive quando a rota muda', async () => {
    configurar();
    const harness = await RouterTestingHarness.create('/pedidos/10482');
    await harness.fixture.whenStable();
    expect(titulo().textContent).toBe('Pedido #10482');

    await harness.navigateByUrl('/pedidos/10483');
    await harness.fixture.whenStable();
    expect(titulo().textContent).toBe('Pedido #10483');
  });

  it('Entradas: o número é exibido como recebido, sem validação própria', async () => {
    await criar('007');

    expect(titulo().textContent).toBe('Pedido #007');
    expect(trilha().textContent).toBe('Operação / Pedidos / #007');
  });

  it('CA-02: mostra o aviso "Detalhe do pedido em construção." abaixo do cabeçalho', async () => {
    await criar();

    await expect
      .element(page.getByRole('note').getByText('Detalhe do pedido em construção.'))
      .toBeVisible();
    expect(caixa(aviso()).top - caixa(link()).bottom).toBeCloseTo(20, 1);
  });

  it('CA-03: "Voltar para pedidos" é um link secundário para /pedidos, nas ações', async () => {
    const { loader } = await criar();
    const botao = await loader.getHarness(
      MatButtonHarness.with({
        text: 'Voltar para pedidos',
        appearance: 'outlined',
        ancestor: 'app-cabecalho-pagina',
      }),
    );

    expect(link().getAttribute('href')).toBe('/pedidos');
    expect(await (await botao.host()).getAttribute('href')).toBe('/pedidos');
  });

  it('CA-03: clicar no link leva para /pedidos', async () => {
    const { fixture } = await criar();
    await userEvent.click(link());
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/pedidos');
  });

  it('Interação e acessibilidade: o link é o único alvo de Tab e Enter navega', async () => {
    const { fixture, raiz } = await criar();
    expect(raiz.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(1);

    await userEvent.tab();
    expect(document.activeElement).toBe(link());

    await userEvent.keyboard('{Enter}');
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/pedidos');
  });

  it.each([
    ['desktop', 1280],
    ['tablet', 900],
    ['celular', 375],
  ])('Responsividade: no %s mostra o mesmo conteúdo, sem transbordar', async (_nome, largura) => {
    await page.viewport(largura, 800);
    try {
      const { raiz } = await criar();

      for (const elemento of [titulo(), trilha(), link(), aviso()]) {
        await expect.element(elemento).toBeVisible();
        expect(caixa(elemento).right).toBeLessThanOrEqual(caixa(raiz).right);
      }
      expect(raiz.scrollWidth).toBeLessThanOrEqual(raiz.clientWidth);
      expect(caixa(aviso()).width).toBeCloseTo(caixa(raiz).width, 1);
    } finally {
      await page.viewport(1280, 800);
    }
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    // Camada de estado do Material: deve continuar sem cor visível.
    const opacidadeDaCamada = () =>
      getComputedStyle(
        link().querySelector('.mat-mdc-button-persistent-ripple') as Element,
        '::before',
      ).opacity;

    beforeEach(() => definirTema(tema));
    afterEach(() => definirTema('claro'));

    it('COR: CA-04 link com borda, fundo e texto do botão secundário', async () => {
      await criar();

      expect(link().matches(':hover')).toBe(false);
      expect(corDe(link(), 'border-top-color')).toBe(cor('--cor-borda'));
      expect(getComputedStyle(link()).borderTopStyle).toBe('solid');
      expect(corDe(link(), 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(link(), 'color')).toBe(cor('--cor-texto'));
      expect(getComputedStyle(link()).textDecorationLine).toBe('none');
    });

    it('COR: CA-04 hover do link muda borda e texto, sem camada de estado', async () => {
      await criar();
      await userEvent.hover(link());

      expect(corDe(link(), 'border-top-color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(link(), 'color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(link(), 'background-color')).toBe(cor('--cor-superficie'));
      expect(opacidadeDaCamada()).toBe('0');
    });

    it('COR: CA-04 foco do link por teclado tem contorno da paleta', async () => {
      await criar();
      await userEvent.tab();

      expect(document.activeElement).toBe(link());
      expect(corDe(link(), 'outline-color')).toBe(cor('--cor-foco'));
      expect(getComputedStyle(link()).outlineStyle).toBe('solid');
      expect(getComputedStyle(link()).outlineWidth).toBe('2px');
      expect(corDe(link(), 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(link(), 'color')).toBe(cor('--cor-texto'));
      expect(opacidadeDaCamada()).toBe('0');
    });
  });
});
