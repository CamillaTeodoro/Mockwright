import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatIconHarness } from '@angular/material/icon/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { MensagemEstado } from './mensagem-estado';

type Tipo = 'vazio' | 'erro';

const MENSAGEM = 'Nenhum pedido encontrado.';
const ACAO = 'Tentar de novo';

async function criar(tipo: Tipo = 'vazio', mensagem = MENSAGEM, rotuloAcao?: string | null) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(MensagemEstado);
  fixture.componentRef.setInput('tipo', tipo);
  fixture.componentRef.setInput('mensagem', mensagem);
  if (rotuloAcao !== undefined) {
    fixture.componentRef.setInput('rotuloAcao', rotuloAcao);
  }
  const emitidos: unknown[] = [];
  fixture.componentInstance.acao.subscribe((valor) => emitidos.push(valor));
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const conteiner = () =>
    page.getByRole(tipo === 'erro' ? 'alert' : 'status').element() as HTMLElement;
  const icone = () => raiz.querySelector('mat-icon') as HTMLElement;
  const texto = () => raiz.querySelector('p') as HTMLElement;
  const botao = () => page.getByRole('button').element() as HTMLElement;
  return { fixture, raiz, loader, emitidos, conteiner, icone, texto, botao };
}

@Component({
  imports: [MensagemEstado],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button">Antes</button>
    <app-mensagem-estado tipo="vazio" mensagem="Sem dados" />
    <button type="button">Depois</button>
  `,
})
class EntreBotoes {}

describe('MensagemEstado', () => {
  it('CA-01: vazio mostra a mensagem em um elemento com papel status e sem botão', async () => {
    const { loader } = await criar('vazio');

    await expect.element(page.getByRole('status').getByText(MENSAGEM)).toBeVisible();
    expect(page.getByRole('alert').elements()).toHaveLength(0);
    expect(await loader.getAllHarnesses(MatButtonHarness)).toHaveLength(0);
    expect(page.getByRole('button').elements()).toHaveLength(0);
  });

  it('CA-02: erro mostra a mensagem em um elemento com papel alert', async () => {
    await criar('erro', 'Não foi possível carregar.');

    await expect
      .element(page.getByRole('alert').getByText('Não foi possível carregar.'))
      .toBeVisible();
    expect(page.getByRole('status').elements()).toHaveLength(0);
  });

  it('CA-03: o clique no botão emite acao uma vez, sem valor', async () => {
    const { loader, emitidos } = await criar('erro', MENSAGEM, ACAO);
    const botao = await loader.getHarness(MatButtonHarness);

    expect(await botao.getText()).toBe(ACAO);
    expect(await botao.getAppearance()).toBe('outlined');
    expect(emitidos).toHaveLength(0);
    await botao.click();

    expect(emitidos).toEqual([undefined]);
  });

  it.each(['{Enter}', ' '])(
    'Interação e acessibilidade: o botão é alcançável por Tab e acionado por "%s"',
    async (tecla) => {
      const { emitidos, botao } = await criar('vazio', MENSAGEM, ACAO);

      await userEvent.tab();
      expect(document.activeElement).toBe(botao());
      await userEvent.keyboard(tecla);

      expect(emitidos).toHaveLength(1);
    },
  );

  it('Interação e acessibilidade: sem ação, nada recebe foco', async () => {
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    const fixture = TestBed.createComponent(EntreBotoes);
    await fixture.whenStable();

    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe('Antes');
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe('Depois');
  });

  it.each([
    ['vazio', 'inbox'],
    ['erro', 'error'],
  ] as const)(
    'Estados: tipo %s usa o ícone %s, oculto dos leitores de tela',
    async (tipo, nome) => {
      const { loader, icone } = await criar(tipo);
      const harness = await loader.getHarness(MatIconHarness);

      expect(await harness.getName()).toBe(nome);
      expect(icone().getAttribute('aria-hidden')).toBe('true');
      expect(getComputedStyle(icone()).fontFamily).toContain('Material Symbols Outlined');
    },
  );

  it('Entradas: acompanha a troca de tipo, mensagem e rótulo da ação', async () => {
    const { fixture, loader, raiz } = await criar('vazio');
    fixture.componentRef.setInput('tipo', 'erro');
    fixture.componentRef.setInput('mensagem', 'Falhou.');
    fixture.componentRef.setInput('rotuloAcao', 'Limpar filtros');
    await fixture.whenStable();

    await expect.element(page.getByRole('alert').getByText('Falhou.')).toBeVisible();
    expect(raiz.textContent).not.toContain(MENSAGEM);
    expect(await (await loader.getHarness(MatIconHarness)).getName()).toBe('error');
    expect(await (await loader.getHarness(MatButtonHarness)).getText()).toBe('Limpar filtros');

    fixture.componentRef.setInput('rotuloAcao', null);
    await fixture.whenStable();
    expect(await loader.getAllHarnesses(MatButtonHarness)).toHaveLength(0);
  });

  it.each([null, ''])('Entradas: rotuloAcao %j não mostra botão', async (rotulo) => {
    const { loader } = await criar('erro', MENSAGEM, rotulo);

    expect(await loader.getAllHarnesses(MatButtonHarness)).toHaveLength(0);
  });

  it('Entradas: mensagem vazia mantém o ícone e o botão', async () => {
    const { texto, icone, botao } = await criar('vazio', '', ACAO);

    expect(texto().textContent).toBe('');
    expect(icone().getBoundingClientRect().width).toBe(32);
    expect(botao().textContent?.trim()).toBe(ACAO);
  });

  it.each(['vazio', 'erro'] as const)(
    'Estados: tipo %s centraliza, com padding 32px 18px, ícone de 32px e espaço de 8px',
    async (tipo) => {
      const { raiz, conteiner, icone, texto, botao } = await criar(tipo, MENSAGEM, ACAO);
      raiz.style.width = '600px';
      const estilo = getComputedStyle(conteiner());
      const caixa = conteiner().getBoundingClientRect();
      const caixaIcone = icone().getBoundingClientRect();
      const caixaTexto = texto().getBoundingClientRect();
      const caixaBotao = botao().getBoundingClientRect();
      const centro = caixa.left + caixa.width / 2;

      expect(estilo.padding).toBe('32px 18px');
      expect(estilo.textAlign).toBe('center');
      expect(caixaIcone.width).toBe(32);
      expect(caixaIcone.height).toBe(32);
      expect(getComputedStyle(icone()).fontSize).toBe('32px');
      expect(caixaIcone.top - caixa.top).toBe(32);
      expect(caixa.bottom - caixaBotao.bottom).toBe(32);
      expect(caixaTexto.top - caixaIcone.bottom).toBeCloseTo(8, 1);
      expect(caixaBotao.top - caixaTexto.bottom).toBeCloseTo(8, 1);
      for (const parte of [caixaIcone, caixaTexto, caixaBotao]) {
        expect(parte.left + parte.width / 2).toBeCloseTo(centro, 0);
      }
      expect(getComputedStyle(texto()).fontSize).toBe('14px');
      expect(getComputedStyle(texto()).fontFamily).toContain('Segoe UI');
    },
  );

  it('Estados: o botão fica dentro do elemento com o papel, que tem a altura do conteúdo', async () => {
    const { raiz, conteiner, botao } = await criar('erro', MENSAGEM, ACAO);
    const altura = conteiner().getBoundingClientRect().height;
    raiz.style.height = '500px';

    expect(conteiner().contains(botao())).toBe(true);
    expect(conteiner().getBoundingClientRect().height).toBe(altura);
    expect(conteiner().getBoundingClientRect().top).toBe(raiz.getBoundingClientRect().top);
  });

  it.each([1280, 900, 375])('Responsividade: mesmas medidas na janela de %ipx', async (largura) => {
    await page.viewport(largura, 800);
    try {
      const { conteiner, icone } = await criar('vazio', MENSAGEM, ACAO);

      expect(getComputedStyle(conteiner()).padding).toBe('32px 18px');
      expect(getComputedStyle(conteiner()).flexDirection).toBe('column');
      expect(icone().getBoundingClientRect().width).toBe(32);
    } finally {
      await page.viewport(1280, 800);
    }
  });

  it('Responsividade: mensagem longa, mesmo sem espaços, quebra sem transbordar', async () => {
    const { raiz, conteiner, texto } = await criar('vazio', 'a'.repeat(200));
    raiz.style.width = '160px';

    expect(conteiner().scrollWidth).toBeLessThanOrEqual(conteiner().clientWidth);
    expect(texto().getBoundingClientRect().width).toBeLessThanOrEqual(160 - 36);
    expect(texto().getBoundingClientRect().height).toBeGreaterThan(40);
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const SEM_COR = 'rgba(0, 0, 0, 0)';

    beforeEach(() => definirTema(tema));
    afterEach(async () => {
      await userEvent.unhover(document.body);
      definirTema('claro');
    });

    it('COR: CA-04 vazio com ícone e mensagem em texto suave', async () => {
      const { icone, texto } = await criar('vazio');

      expect(corDe(icone(), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(texto(), 'color')).toBe(cor('--cor-texto-suave'));
    });

    it('COR: CA-04 erro com ícone em erro-texto e mensagem em texto', async () => {
      const { icone, texto } = await criar('erro');

      expect(corDe(icone(), 'color')).toBe(cor('--cor-erro-texto'));
      expect(corDe(texto(), 'color')).toBe(cor('--cor-texto'));
    });

    it.each(['vazio', 'erro'] as const)(
      'COR: Estados tipo %s sem fundo nem borda próprios',
      async (tipo) => {
        const { conteiner } = await criar(tipo);

        expect(corDe(conteiner(), 'background-color')).toBe(SEM_COR);
        expect(getComputedStyle(conteiner()).borderTopStyle).toBe('none');
      },
    );

    it.each(['vazio', 'erro'] as const)(
      'COR: Estados botão secundário do tipo %s em repouso e hover',
      async (tipo) => {
        const { botao } = await criar(tipo, MENSAGEM, ACAO);
        const camada = () =>
          botao().querySelector('.mat-mdc-button-persistent-ripple') as HTMLElement;

        expect(corDe(botao(), 'background-color')).toBe(cor('--cor-superficie'));
        expect(corDe(botao(), 'color')).toBe(cor('--cor-texto'));
        expect(corDe(botao(), 'border-top-color')).toBe(cor('--cor-borda'));

        await userEvent.hover(botao());
        expect(corDe(botao(), 'background-color')).toBe(cor('--cor-superficie'));
        expect(corDe(botao(), 'color')).toBe(cor('--cor-primaria-texto'));
        expect(corDe(botao(), 'border-top-color')).toBe(cor('--cor-primaria-texto'));
        expect(getComputedStyle(camada(), '::before').opacity).toBe('0');
      },
    );

    it('COR: Interação e acessibilidade, foco do botão por teclado em --cor-foco', async () => {
      const { botao } = await criar('erro', MENSAGEM, ACAO);

      await userEvent.tab();

      expect(document.activeElement).toBe(botao());
      expect(corDe(botao(), 'outline-color')).toBe(cor('--cor-foco'));
      expect(getComputedStyle(botao()).outlineStyle).toBe('solid');
      expect(getComputedStyle(botao()).outlineWidth).toBe('2px');
      const camada = botao().querySelector('.mat-mdc-button-persistent-ripple') as HTMLElement;
      expect(getComputedStyle(camada, '::before').opacity).toBe('0');
    });
  });
});
