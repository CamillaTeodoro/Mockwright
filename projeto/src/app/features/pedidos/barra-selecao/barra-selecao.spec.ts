import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatToolbarHarness } from '@angular/material/toolbar/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { BarraSelecao } from './barra-selecao';

const ROTULOS = ['Imprimir etiquetas', 'Marcar como enviado', 'Cancelar pedidos'];
const NOME_REGIAO = 'Ações para pedidos selecionados';

async function criar(quantidade = 2) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(BarraSelecao);
  fixture.componentRef.setInput('quantidade', quantidade);
  const eventos = { imprimir: 0, enviado: 0, cancelar: 0 };
  fixture.componentInstance.imprimirEtiquetas.subscribe(() => eventos.imprimir++);
  fixture.componentInstance.marcarEnviado.subscribe(() => eventos.enviado++);
  fixture.componentInstance.cancelarPedidos.subscribe(() => eventos.cancelar++);
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const regiao = () => page.getByRole('region', { name: NOME_REGIAO }).element() as HTMLElement;
  const texto = () => raiz.querySelector('[aria-live]') as HTMLElement;
  const botao = (nome: string) =>
    page.getByRole('button', { name: nome, exact: true }).element() as HTMLElement;
  const definir = async (valor: number) => {
    fixture.componentRef.setInput('quantidade', valor);
    await fixture.whenStable();
  };
  return { fixture, raiz, loader, regiao, texto, botao, definir, eventos };
}

describe('BarraSelecao', () => {
  it('CA-01: com quantidade 2 mostra a contagem no plural e os três botões', async () => {
    const { loader, texto } = await criar(2);
    const botoes = await loader.getAllHarnesses(MatButtonHarness);

    expect(texto().textContent?.trim()).toBe('2 pedidos selecionados');
    await expect.element(page.getByText('2 pedidos selecionados')).toBeVisible();
    expect(await Promise.all(botoes.map((b) => b.getText()))).toEqual(ROTULOS);
    expect(await Promise.all(botoes.map((b) => b.getAppearance()))).toEqual([
      'outlined',
      'outlined',
      'filled',
    ]);
    expect(await Promise.all(botoes.map((b) => b.isDisabled()))).toEqual([false, false, false]);
  });

  it('CA-02: com quantidade 1 mostra a contagem no singular', async () => {
    const { texto } = await criar(1);

    expect(texto().textContent?.trim()).toBe('1 pedido selecionado');
  });

  it('CA-03: com quantidade 0 nada é renderizado', async () => {
    const { raiz, loader } = await criar(0);

    expect(raiz.children.length).toBe(0);
    expect(raiz.textContent).toBe('');
    expect(raiz.getBoundingClientRect().height).toBe(0);
    expect(await loader.getAllHarnesses(MatButtonHarness)).toEqual([]);
    expect(await loader.getAllHarnesses(MatToolbarHarness)).toEqual([]);
  });

  it('CA-03: some quando a seleção é zerada e volta quando há seleção', async () => {
    const { raiz, texto, definir } = await criar(2);

    await definir(0);
    expect(raiz.children.length).toBe(0);
    await definir(3);
    expect(texto().textContent?.trim()).toBe('3 pedidos selecionados');
  });

  it('Entradas: quantidade negativa ou não numérica não renderiza nada', async () => {
    const { raiz, definir } = await criar(-1);

    expect(raiz.children.length).toBe(0);
    await definir(Number.NaN);
    expect(raiz.children.length).toBe(0);
  });

  it('Entradas: quantidade a partir de mil usa o separador de milhar', async () => {
    const { texto } = await criar(1248);

    expect(texto().textContent?.trim()).toBe('1.248 pedidos selecionados');
  });

  it.each([
    ['Imprimir etiquetas', { imprimir: 1, enviado: 0, cancelar: 0 }],
    ['Marcar como enviado', { imprimir: 0, enviado: 1, cancelar: 0 }],
    ['Cancelar pedidos', { imprimir: 0, enviado: 0, cancelar: 1 }],
  ])('CA-04: clicar em "%s" emite só o evento correspondente, uma vez', async (nome, esperado) => {
    const { loader, eventos } = await criar();

    await (await loader.getHarness(MatButtonHarness.with({ text: nome }))).click();

    expect(eventos).toEqual(esperado);
  });

  it('Interação e acessibilidade: região nomeada e contagem anunciada com aria-live', async () => {
    const { regiao, texto, definir } = await criar(2);
    const anunciado = texto();

    expect(regiao().contains(anunciado)).toBe(true);
    expect(anunciado.getAttribute('aria-live')).toBe('polite');
    await definir(5);
    expect(texto()).toBe(anunciado);
    expect(anunciado.textContent?.trim()).toBe('5 pedidos selecionados');
  });

  it('Interação e acessibilidade: teclado percorre e aciona os botões na ordem visual', async () => {
    const { botao, eventos } = await criar();

    for (const nome of ROTULOS) {
      await userEvent.tab();
      expect(document.activeElement).toBe(botao(nome));
      await userEvent.keyboard(nome === 'Marcar como enviado' ? ' ' : '{Enter}');
    }

    expect(eventos).toEqual({ imprimir: 1, enviado: 1, cancelar: 1 });
    const posicoes = ROTULOS.map((nome) => botao(nome).getBoundingClientRect().left);
    expect(posicoes).toEqual([...posicoes].sort((a, b) => a - b));
  });

  it('Estados (Padrão): padding, espaços, borda inferior, fonte e altura automática', async () => {
    const { loader, raiz, regiao, texto, botao } = await criar();
    await loader.getHarness(MatToolbarHarness);
    raiz.style.width = '900px';
    const estilo = getComputedStyle(regiao());
    const caixa = regiao().getBoundingClientRect();
    const caixas = ROTULOS.map((nome) => botao(nome).getBoundingClientRect());
    const caixaTexto = texto().getBoundingClientRect();

    expect(estilo.padding).toBe('10px 18px');
    expect(estilo.borderBottomWidth).toBe('1px');
    expect(estilo.borderBottomStyle).toBe('solid');
    expect(estilo.borderTopWidth).toBe('0px');
    expect(getComputedStyle(texto()).fontWeight).toBe('600');
    expect(getComputedStyle(texto()).fontSize).toBe('14px');
    expect(getComputedStyle(texto()).fontFamily).toContain('Segoe UI');
    expect(caixaTexto.left - caixa.left).toBe(18);
    expect(caixas[0].left - caixaTexto.right).toBeCloseTo(12, 0);
    expect(caixas[1].left - caixas[0].right).toBeCloseTo(12, 0);
    expect(caixas[2].left - caixas[1].right).toBeCloseTo(12, 0);
    // 36px do botão + 20px de padding + 1px de borda.
    expect(caixa.height).toBe(57);
    expect(caixa.width).toBe(900);
  });

  it('Responsividade: os botões quebram linha quando não cabem', async () => {
    const { raiz, regiao, botao } = await criar();
    raiz.style.width = '320px';
    const caixa = regiao().getBoundingClientRect();
    const caixas = ROTULOS.map((nome) => botao(nome).getBoundingClientRect());

    expect(caixas[2].top).toBeGreaterThan(caixas[0].top);
    expect(caixa.height).toBeGreaterThan(57);
    expect(regiao().scrollWidth).toBeLessThanOrEqual(regiao().clientWidth);
    for (const atual of caixas) {
      expect(atual.height).toBe(36);
      expect(atual.right).toBeLessThanOrEqual(caixa.right);
      expect(atual.bottom).toBeLessThanOrEqual(caixa.bottom);
    }
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const camada = (botao: HTMLElement) =>
      getComputedStyle(
        botao.querySelector('.mat-mdc-button-persistent-ripple') as Element,
        '::before',
      ).opacity;

    beforeEach(() => definirTema(tema));
    afterEach(async () => {
      await userEvent.unhover(document.body);
      definirTema('claro');
    });

    it('COR: CA-05 fundo, borda inferior e texto da faixa', async () => {
      const { raiz, regiao, texto } = await criar();
      const barra = raiz.querySelector('mat-toolbar') as HTMLElement;

      expect(corDe(regiao(), 'background-color')).toBe(cor('--cor-primaria-clara'));
      expect(corDe(regiao(), 'border-bottom-color')).toBe(cor('--cor-borda'));
      expect(corDe(texto(), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(barra, 'background-color')).toBe('rgba(0, 0, 0, 0)');
    });

    it('COR: CA-05 botões secundários e de perigo em repouso', async () => {
      const { botao } = await criar();

      for (const nome of ROTULOS.slice(0, 2)) {
        expect(corDe(botao(nome), 'background-color'), nome).toBe(cor('--cor-superficie'));
        expect(corDe(botao(nome), 'border-top-color'), nome).toBe(cor('--cor-borda'));
        expect(corDe(botao(nome), 'color'), nome).toBe(cor('--cor-texto'));
      }
      const perigo = botao('Cancelar pedidos');
      expect(corDe(perigo, 'background-color')).toBe(cor('--cor-erro'));
      expect(corDe(perigo, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    });

    it('COR: CA-05 hover dos botões, sem camada de estado', async () => {
      const { botao } = await criar();

      for (const nome of ROTULOS.slice(0, 2)) {
        await userEvent.hover(botao(nome));
        expect(corDe(botao(nome), 'background-color'), nome).toBe(cor('--cor-superficie'));
        expect(corDe(botao(nome), 'border-top-color'), nome).toBe(cor('--cor-primaria-texto'));
        expect(corDe(botao(nome), 'color'), nome).toBe(cor('--cor-primaria-texto'));
        expect(camada(botao(nome)), nome).toBe('0');
      }
      const perigo = botao('Cancelar pedidos');
      await userEvent.hover(perigo);
      expect(corDe(perigo, 'background-color')).toBe(cor('--cor-erro'));
      expect(corDe(perigo, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(camada(perigo)).toBe('0');
    });

    it('COR: CA-05 foco por teclado, com contorno e sem camada de estado', async () => {
      const { botao } = await criar();

      for (const nome of ROTULOS) {
        await userEvent.tab();
        const focado = botao(nome);
        expect(document.activeElement).toBe(focado);
        expect(getComputedStyle(focado).outlineStyle, nome).toBe('solid');
        expect(getComputedStyle(focado).outlineWidth, nome).toBe('2px');
        expect(corDe(focado, 'outline-color'), nome).toBe(cor('--cor-foco'));
        const perigo = nome === 'Cancelar pedidos';
        expect(corDe(focado, 'background-color'), nome).toBe(
          cor(perigo ? '--cor-erro' : '--cor-superficie'),
        );
        expect(corDe(focado, 'color'), nome).toBe(
          cor(perigo ? '--cor-texto-sobre-primaria' : '--cor-texto'),
        );
        expect(camada(focado), nome).toBe('0');
      }
    });
  });
});
