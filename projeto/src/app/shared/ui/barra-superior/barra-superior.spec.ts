import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { MatToolbarHarness } from '@angular/material/toolbar/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { Usuario } from '../../../core/modelos';
import { BarraSuperior } from './barra-superior';

const USUARIO: Usuario = {
  nome: 'Marina Rocha',
  cargo: 'Supervisora de estoque',
  email: 'marina@exemplo.com',
};
const NOME_MENU = 'Menu do usuário: Marina Rocha';
const TRANSPARENTE = 'rgba(0, 0, 0, 0)';

describe('BarraSuperior', () => {
  let fixture: ComponentFixture<BarraSuperior>;
  let raiz: HTMLElement;
  let buscas: string[];
  let notificacoes: number;
  let trocasDeTema: number;
  let saidas: number;

  async function criar(tema: 'claro' | 'escuro' = 'claro'): Promise<void> {
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    fixture = TestBed.createComponent(BarraSuperior);
    fixture.componentRef.setInput('usuario', USUARIO);
    fixture.componentRef.setInput('tema', tema);
    buscas = [];
    notificacoes = 0;
    trocasDeTema = 0;
    saidas = 0;
    const barra = fixture.componentInstance;
    barra.buscar.subscribe((termo) => buscas.push(termo));
    barra.notificacoes.subscribe(() => notificacoes++);
    barra.alternarTema.subscribe(() => trocasDeTema++);
    barra.sair.subscribe(() => saidas++);
    raiz = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  }

  const carregador = () => TestbedHarnessEnvironment.loader(fixture);
  const um = (seletor: string) => raiz.querySelector(seletor) as HTMLElement;
  const caixa = (elemento: Element) => elemento.getBoundingClientRect();
  const botao = (nome: string) =>
    page.getByRole('button', { name: nome, exact: true }).element() as HTMLElement;
  const campo = () =>
    page.getByRole('searchbox', { name: 'Buscar', exact: true }).element() as HTMLInputElement;
  const notificar = () => botao('Notificações');
  const alternador = () => botao('Ativar tema escuro');
  const gatilho = () => botao(NOME_MENU);
  const icone = (elemento: Element) => elemento.querySelector('mat-icon') as HTMLElement;
  const nomeDoIcone = (elemento: Element) => icone(elemento).textContent?.trim();
  const texto = (conteudo: string) => page.getByText(conteudo, { exact: true });

  async function pesquisar(termo: string): Promise<void> {
    await userEvent.click(campo());
    if (termo) {
      await userEvent.keyboard(termo);
    }
    await userEvent.keyboard('{Enter}');
    await fixture.whenStable();
  }

  // A borda em pílula é desenhada no mat-form-field por sombra interna de 1px.
  const corDaPilula = () => {
    const sombra = getComputedStyle(um('mat-form-field')).boxShadow;
    expect(sombra).toMatch(/0px 0px 0px 1px inset$/);
    return /^rgba?\([^)]*\)/.exec(sombra)?.[0];
  };

  // Um clique ou hover anterior deixa o ponteiro sobre o componente do teste seguinte.
  beforeEach(async () => {
    await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
  });

  afterEach(async () => {
    await page.viewport(1280, 800);
  });

  it('CA-01: mostra o campo "Buscar", os botões e o menu do usuário com o nome', async () => {
    await criar();

    await expect.element(page.getByRole('searchbox', { name: 'Buscar' })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Notificações' })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Ativar tema escuro' })).toBeVisible();
    await expect.element(page.getByRole('button', { name: NOME_MENU })).toBeVisible();
    await expect.element(texto('Marina Rocha')).toBeVisible();
    await expect.element(texto(USUARIO.cargo)).toBeVisible();
    expect(await (await carregador().getHarness(MatInputHarness)).getPlaceholder()).toBe(
      'Buscar pedido, produto ou cliente',
    );
  });

  it('CA-01: a troca da entrada usuario atualiza o menu', async () => {
    await criar();

    fixture.componentRef.setInput('usuario', { ...USUARIO, nome: 'Carlos Lima', cargo: 'Gerente' });
    await fixture.whenStable();

    await expect.element(texto('Carlos Lima')).toBeVisible();
    await expect.element(texto('Gerente')).toBeVisible();
    await expect.element(texto('CL')).toBeVisible();
  });

  it('CA-02: Enter emite o termo sem espaços nas pontas e limpa o campo', async () => {
    await criar();

    await pesquisar(' café ');

    expect(buscas).toEqual(['café']);
    expect(campo().value).toBe('');
  });

  it('CA-02: uma segunda busca emite apenas o novo termo', async () => {
    await criar();

    await pesquisar('café');
    await pesquisar('leite  integral');

    expect(buscas).toEqual(['café', 'leite  integral']);
    expect(campo().value).toBe('');
  });

  it('CA-02: o envio do formulário não recarrega a página', async () => {
    await criar();
    let cancelado = false;
    raiz.addEventListener('submit', (evento) => (cancelado = evento.defaultPrevented));

    await pesquisar('café');

    expect(cancelado).toBe(true);
  });

  it('CA-03: Enter com o campo vazio não emite', async () => {
    await criar();
    let envios = 0;
    raiz.addEventListener('submit', () => envios++);

    await pesquisar('');

    expect(envios).toBe(1);
    expect(buscas).toEqual([]);
  });

  it('CA-03: Enter só com espaços não emite e mantém o que foi digitado', async () => {
    await criar();

    await pesquisar('   ');

    expect(buscas).toEqual([]);
    expect(campo().value).toBe('   ');
  });

  it('Saídas: digitar sem pressionar Enter não emite', async () => {
    await criar();

    await (await carregador().getHarness(MatInputHarness)).setValue('café');

    expect(buscas).toEqual([]);
  });

  it('CA-04: clicar em "Notificações" emite notificacoes uma vez', async () => {
    await criar();

    await (await carregador().getHarness(MatButtonHarness.with({ text: 'notifications' }))).click();

    expect(notificacoes).toBe(1);
    expect([trocasDeTema, saidas, buscas.length]).toEqual([0, 0, 0]);
  });

  it.each([
    ['claro', 'Ativar tema escuro', 'dark_mode'],
    ['escuro', 'Ativar tema claro', 'light_mode'],
  ] as const)(
    'CA-05: com tema="%s" o botão se chama "%s" (ícone %s) e emite alternarTema',
    async (tema, nome, nomeIcone) => {
      await criar(tema);
      const alternar = botao(nome);

      expect(nomeDoIcone(alternar)).toBe(nomeIcone);
      await userEvent.click(alternar);

      expect(trocasDeTema).toBe(1);
      expect([notificacoes, saidas, buscas.length]).toEqual([0, 0, 0]);
    },
  );

  it('CA-05: a troca da entrada tema atualiza o nome e o ícone', async () => {
    await criar();

    fixture.componentRef.setInput('tema', 'escuro');
    await fixture.whenStable();

    expect(nomeDoIcone(botao('Ativar tema claro'))).toBe('light_mode');
    await expect
      .element(page.getByRole('button', { name: 'Ativar tema escuro' }))
      .not.toBeInTheDocument();
  });

  it('CA-06: escolher "Sair" no menu do usuário emite sair', async () => {
    await criar();
    const menu = await carregador().getHarness(MatMenuHarness);
    await menu.open();
    expect(saidas).toBe(0);

    await menu.clickItem({ text: /Sair/ });

    expect(saidas).toBe(1);
    expect([notificacoes, trocasDeTema, buscas.length]).toEqual([0, 0, 0]);
  });

  it('Interação e acessibilidade: header com a busca em um formulário de papel search', async () => {
    await criar();
    const barra = await carregador().getHarness(MatToolbarHarness);
    const busca = page.getByRole('search').element();

    await expect.element(page.getByRole('banner')).toBeInTheDocument();
    expect(busca.tagName).toBe('FORM');
    expect(busca.contains(campo())).toBe(true);
    expect(await barra.hasMultipleRows()).toBe(false);
    expect(icone(um('mat-form-field')).textContent?.trim()).toBe('search');
    expect(nomeDoIcone(notificar())).toBe('notifications');
  });

  it('Interação e acessibilidade: ordem de foco busca, notificações, tema e menu', async () => {
    await criar();
    const esperados = [campo(), notificar(), alternador(), gatilho()];

    for (const esperado of esperados) {
      await userEvent.tab();
      expect(document.activeElement).toBe(esperado);
    }
  });

  it('Interação e acessibilidade: os botões respondem ao teclado', async () => {
    await criar();

    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    await userEvent.keyboard(' ');

    expect(notificacoes).toBe(1);
    expect(trocasDeTema).toBe(1);
    expect(buscas).toEqual([]);
  });

  it('Estados (Padrão): padding, borda, espaços e altura automática', async () => {
    await criar();
    const cabecalho = getComputedStyle(um('header'));
    const acoes = [notificar(), alternador(), gatilho()].map(caixa);
    const form = caixa(um('form'));
    const barra = caixa(um('header'));

    expect([cabecalho.paddingTop, cabecalho.paddingLeft]).toEqual(['12px', '28px']);
    expect([cabecalho.paddingBottom, cabecalho.paddingRight]).toEqual(['12px', '28px']);
    expect([cabecalho.borderBottomWidth, cabecalho.borderBottomStyle]).toEqual(['1px', 'solid']);
    expect(barra.height).toBe(36 + 24 + 1);
    expect(acoes[1].left - acoes[0].right).toBeCloseTo(12, 1);
    expect(acoes[2].left - acoes[1].right).toBeCloseTo(12, 1);
    expect(acoes[2].right).toBeCloseTo(barra.right - 28, 1);
    expect(form.left).toBeCloseTo(barra.left + 28, 1);
    expect([acoes[0].width, acoes[0].height]).toEqual([32, 32]);
  });

  it('Estados (Padrão): busca em pílula de 36px, largura máxima de 420px', async () => {
    await criar();
    const formField = await carregador().getHarness(MatFormFieldHarness);
    const elemento = um('mat-form-field');

    expect(await formField.getAppearance()).toBe('outline');
    expect(caixa(elemento).width).toBe(420);
    expect(caixa(elemento).height).toBe(36);
    expect(getComputedStyle(elemento).borderTopLeftRadius).toBe('99px');
    expect(getComputedStyle(elemento).boxShadow).toMatch(/0px 0px 0px 1px inset$/);
    const lupa = caixa(icone(elemento));
    expect([lupa.width, lupa.height]).toEqual([15, 15]);
    expect(lupa.left - caixa(elemento).left).toBeCloseTo(12, 0);
    expect(caixa(campo()).left - lupa.right).toBeCloseTo(8, 0);
    expect([getComputedStyle(campo()).fontSize, getComputedStyle(campo()).fontWeight]).toEqual([
      '14px',
      '400',
    ]);
    expect(getComputedStyle(campo()).fontFamily).toContain('Segoe UI');
  });

  it('Estados (Padrão): a busca ocupa o espaço disponível, a 16px das ações', async () => {
    await page.viewport(600, 800);
    await criar();

    const busca = caixa(um('mat-form-field'));

    expect(busca.width).toBeLessThan(420);
    expect(caixa(notificar()).left - busca.right).toBeCloseTo(16, 1);
  });

  it('Estados (Padrão) e Suposições: o texto da busca tem 16px de recuo à direita', async () => {
    await criar();
    const formField = caixa(um('mat-form-field'));
    const entrada = caixa(campo());

    expect(formField.right - entrada.right).toBeCloseTo(16, 0);
    expect(entrada.width).toBeGreaterThanOrEqual(420 - 35 - 16 - 1);
  });

  it.each([414, 375, 320])(
    'Responsividade e Suposições: em %ipx a busca encolhe e mantém área para digitar',
    async (largura) => {
      await page.viewport(largura, 800);
      await criar();
      const formField = caixa(um('mat-form-field'));
      const entrada = caixa(campo());

      expect(formField.right - entrada.right).toBeCloseTo(16, 0);
      // Só o ícone (35px até o texto) e o recuo de 16px ficam fora da área de digitação.
      expect(entrada.width).toBeGreaterThanOrEqual(formField.width - 35 - 16 - 1);
      expect(entrada.width).toBeGreaterThanOrEqual(80);
      expect(um('header').scrollWidth).toBeLessThanOrEqual(um('header').clientWidth);
    },
  );

  it('Estados (Padrão): ícones de 18px centralizados nos botões de ícone', async () => {
    await criar();

    for (const elemento of [notificar(), alternador()]) {
      const fora = caixa(elemento);
      const dentro = caixa(icone(elemento));

      expect([dentro.width, dentro.height]).toEqual([18, 18]);
      expect(dentro.left + dentro.width / 2).toBeCloseTo(fora.left + fora.width / 2, 1);
      expect(dentro.top + dentro.height / 2).toBeCloseTo(fora.top + fora.height / 2, 1);
    }
  });

  it.each([760, 375])(
    'Responsividade: em %ipx, padding 10px 16px e só o avatar',
    async (largura) => {
      await page.viewport(largura, 800);
      await criar();
      const cabecalho = getComputedStyle(um('header'));

      expect([cabecalho.paddingTop, cabecalho.paddingLeft]).toEqual(['10px', '16px']);
      expect([cabecalho.paddingBottom, cabecalho.paddingRight]).toEqual(['10px', '16px']);
      await expect.element(texto('Marina Rocha')).not.toBeVisible();
      await expect.element(texto(USUARIO.cargo)).not.toBeVisible();
      await expect.element(texto('MR')).toBeVisible();
      expect(um('header').scrollWidth).toBeLessThanOrEqual(um('header').clientWidth);
    },
  );

  it('Responsividade: em 761px mantém o padding 12px 28px e o nome', async () => {
    await page.viewport(761, 800);
    await criar();
    const cabecalho = getComputedStyle(um('header'));

    expect([cabecalho.paddingTop, cabecalho.paddingLeft]).toEqual(['12px', '28px']);
    await expect.element(texto('Marina Rocha')).toBeVisible();
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('cores no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const contorno = () => um('.mdc-notched-outline__leading');
    const botoes = () => [notificar(), botaoTema()];
    const botaoTema = () => botao(tema === 'claro' ? 'Ativar tema escuro' : 'Ativar tema claro');

    // O Material pinta hover e foco em uma camada sobreposta ao botão.
    const conferirSemCamadaDeEstado = (elemento: HTMLElement) => {
      const camada = elemento.querySelector('.mat-mdc-button-persistent-ripple') as Element;
      expect(getComputedStyle(camada, '::before').opacity).toBe('0');
    };

    beforeEach(async () => {
      definirTema(tema);
      await criar(tema);
    });

    afterEach(async () => {
      await userEvent.unhover(document.body);
      definirTema('claro');
    });

    it('COR: CA-07 fundo e borda da barra, campo de busca e ícones', () => {
      expect(corDe(um('header'), 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(um('header'), 'border-bottom-color')).toBe(cor('--cor-borda'));
      expect(corDe(um('mat-toolbar'), 'background-color')).toBe(TRANSPARENTE);
      expect(corDe(um('mat-form-field'), 'background-color')).toBe(cor('--cor-fundo'));
      expect(corDaPilula()).toBe(cor('--cor-borda'));
      expect(corDe(contorno(), 'border-top-color')).toBe(TRANSPARENTE);
      expect(corDe(icone(um('mat-form-field')), 'color')).toBe(cor('--cor-texto-suave'));
      for (const elemento of botoes()) {
        expect(corDe(icone(elemento), 'color')).toBe(cor('--cor-texto'));
        expect(corDe(elemento, 'background-color')).toBe(TRANSPARENTE);
        expect(corDe(elemento, 'border-top-color')).toBe(TRANSPARENTE);
      }
    });

    it('COR: Estados (Padrão): placeholder e texto digitado na busca', async () => {
      expect(corDe(campo(), 'color', '::placeholder')).toBe(cor('--cor-texto-suave'));

      await userEvent.fill(campo(), 'café');

      expect(corDe(campo(), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(campo(), 'caret-color')).toBe(cor('--cor-texto'));
    });

    it('COR: Estados (Padrão): o menu do usuário mantém as cores do tema', () => {
      expect(corDe(texto('Marina Rocha').element(), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(texto(USUARIO.cargo).element(), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(texto('MR').element(), 'background-color')).toBe(cor('--cor-destaque'));
      expect(corDe(gatilho(), 'background-color')).toBe(TRANSPARENTE);
    });

    it('COR: Interação e acessibilidade: hover dos botões de ícone', async () => {
      for (const elemento of botoes()) {
        await userEvent.hover(elemento);

        expect(corDe(elemento, 'background-color')).toBe(cor('--cor-fundo'));
        expect(corDe(elemento, 'border-top-color')).toBe(cor('--cor-borda'));
        expect(getComputedStyle(elemento).borderTopStyle).toBe('solid');
        expect(getComputedStyle(elemento).borderTopWidth).toBe('1px');
        expect(corDe(icone(elemento), 'color')).toBe(cor('--cor-texto'));
        conferirSemCamadaDeEstado(elemento);
      }
    });

    it('COR: Estados (Padrão): campo de busca em hover mantém borda e fundo', async () => {
      const formField = um('mat-form-field');

      await userEvent.hover(formField);

      expect(formField.matches(':hover')).toBe(true);
      expect(corDaPilula()).toBe(cor('--cor-borda'));
      expect(corDe(contorno(), 'border-top-color')).toBe(TRANSPARENTE);
      expect(corDe(formField, 'background-color')).toBe(cor('--cor-fundo'));
      expect(corDe(icone(formField), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(campo(), 'color', '::placeholder')).toBe(cor('--cor-texto-suave'));
    });

    it('COR: Interação e acessibilidade: campo em foco como os demais campos', async () => {
      await userEvent.tab();
      expect(document.activeElement).toBe(campo());
      const formField = um('mat-form-field');

      expect(corDaPilula()).toBe(cor('--cor-primaria-texto'));
      expect(corDe(contorno(), 'border-top-color')).toBe(TRANSPARENTE);
      expect(corDe(formField, 'outline-color')).toBe(cor('--cor-primaria-clara'));
      expect(getComputedStyle(formField).outlineStyle).toBe('solid');
      expect(getComputedStyle(formField).outlineWidth).toBe('2px');
      expect(getComputedStyle(campo()).outlineStyle).toBe('none');
      expect(corDe(formField, 'background-color')).toBe(cor('--cor-fundo'));
      expect(corDe(icone(formField), 'color')).toBe(cor('--cor-texto-suave'));
    });

    it('COR: Interação e acessibilidade: foco dos botões com --cor-foco', async () => {
      await userEvent.tab();
      for (const elemento of [...botoes(), gatilho()]) {
        await userEvent.tab();
        const estilo = getComputedStyle(elemento);

        expect(document.activeElement).toBe(elemento);
        expect(corDe(elemento, 'outline-color')).toBe(cor('--cor-foco'));
        expect([estilo.outlineStyle, estilo.outlineWidth, estilo.outlineOffset]).toEqual([
          'solid',
          '2px',
          '2px',
        ]);
        conferirSemCamadaDeEstado(elemento);
      }
    });
  });
});
