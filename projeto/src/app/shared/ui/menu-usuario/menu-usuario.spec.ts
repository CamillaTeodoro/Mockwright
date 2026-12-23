import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { MenuUsuario } from './menu-usuario';

const CARGO = 'Supervisora de estoque';

describe('MenuUsuario', () => {
  let fixture: ComponentFixture<MenuUsuario>;
  let raiz: HTMLElement;
  let emissoes: number;

  async function criar(nome = 'Marina Rocha'): Promise<void> {
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    fixture = TestBed.createComponent(MenuUsuario);
    fixture.componentRef.setInput('nome', nome);
    fixture.componentRef.setInput('cargo', CARGO);
    emissoes = 0;
    fixture.componentInstance.sair.subscribe(() => emissoes++);
    raiz = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  }

  const gatilho = () =>
    page.getByRole('button', { name: 'Menu do usuário: Marina Rocha' }).element() as HTMLElement;
  const texto = (conteudo: string) => page.getByText(conteudo, { exact: true }).element();
  const circulo = () => texto('MR') as HTMLElement;
  const menu = () => TestbedHarnessEnvironment.loader(fixture).getHarness(MatMenuHarness);
  const itemSair = () => page.getByRole('menuitem', { name: 'Sair' }).element() as HTMLElement;

  afterEach(async () => {
    await page.viewport(1280, 800);
  });

  it('CA-01: mostra as iniciais, o nome e o cargo', async () => {
    await criar();

    for (const conteudo of ['MR', 'Marina Rocha', CARGO]) {
      await expect.element(page.getByText(conteudo, { exact: true })).toBeVisible();
    }
  });

  it.each([
    ['Carlos', 'C'],
    ['ana maria de souza', 'AS'],
    ['  Marina   Rocha  ', 'MR'],
    ['élida ávila', 'ÉÁ'],
  ])('CA-02: iniciais de "%s" são "%s"', async (nome, iniciais) => {
    await criar(nome);

    expect(raiz.querySelector('[aria-hidden="true"]')?.textContent?.trim()).toBe(iniciais);
  });

  it('CA-02: as iniciais acompanham a troca do nome', async () => {
    await criar();
    fixture.componentRef.setInput('nome', 'Carlos');
    await fixture.whenStable();

    expect(raiz.querySelector('[aria-hidden="true"]')?.textContent?.trim()).toBe('C');
  });

  it.each(['', '   '])(
    'Estados (padrão): com nome "%s" o círculo fica sem iniciais',
    async (nome) => {
      await criar(nome);
      const semIniciais = raiz.querySelector('[aria-hidden="true"]') as HTMLElement;

      expect(semIniciais.textContent?.trim()).toBe('');
      expect(semIniciais.getBoundingClientRect().width).toBe(34);
      expect(semIniciais.getBoundingClientRect().height).toBe(34);
    },
  );

  it('CA-03: escolher "Sair" no menu emite sair uma vez', async () => {
    await criar();
    const harness = await menu();
    await harness.open();
    expect(emissoes).toBe(0);

    await harness.clickItem({ text: /Sair/ });

    expect(emissoes).toBe(1);
    expect(await harness.isOpen()).toBe(false);
  });

  it.each([
    ['Enter', '{Enter}'],
    ['Espaço', ' '],
  ])('CA-03: com teclado, %s abre o menu e escolhe "Sair"', async (_tecla, sequencia) => {
    await criar();
    await userEvent.tab();
    expect(document.activeElement).toBe(gatilho());

    await userEvent.keyboard(sequencia);
    await fixture.whenStable();
    await expect.poll(() => document.activeElement).toBe(itemSair());

    await userEvent.keyboard('{Enter}');
    await fixture.whenStable();
    expect(emissoes).toBe(1);
  });

  it('Estados (menu aberto): o menu tem um único item, com o ícone logout, e Esc fecha sem emitir', async () => {
    await criar();
    const harness = await menu();
    await userEvent.click(gatilho());
    await fixture.whenStable();

    const itens = await harness.getItems();
    expect(itens).toHaveLength(1);
    expect(itemSair().querySelector('mat-icon')?.textContent?.trim()).toBe('logout');

    await userEvent.keyboard('{Escape}');
    await fixture.whenStable();
    expect(await harness.isOpen()).toBe(false);
    expect(document.activeElement).toBe(gatilho());
    expect(emissoes).toBe(0);
  });

  it('CA-04: o botão tem o nome acessível "Menu do usuário: <nome>" e esconde as iniciais', async () => {
    await criar();

    await expect
      .element(page.getByRole('button', { name: 'Menu do usuário: Marina Rocha', exact: true }))
      .toBeInTheDocument();
    expect(circulo().getAttribute('aria-hidden')).toBe('true');
  });

  it.each([760, 375])('CA-05: em %ipx só o círculo fica visível', async (largura) => {
    await page.viewport(largura, 800);
    await criar();

    await expect.element(page.getByText('Marina Rocha', { exact: true })).not.toBeVisible();
    await expect.element(page.getByText(CARGO)).not.toBeVisible();
    await expect.element(page.getByText('MR', { exact: true })).toBeVisible();
    expect(circulo().getBoundingClientRect().width).toBe(34);
    // O nome acessível permanece mesmo com o nome e o cargo ocultos.
    await expect
      .element(page.getByRole('button', { name: 'Menu do usuário: Marina Rocha', exact: true }))
      .toBeInTheDocument();
  });

  it('CA-05: em 761px nome e cargo continuam visíveis', async () => {
    await page.viewport(761, 800);
    await criar();

    await expect.element(page.getByText('Marina Rocha', { exact: true })).toBeVisible();
    await expect.element(page.getByText(CARGO)).toBeVisible();
  });

  it('Estados (padrão): círculo de 34px, tipografia e cargo abaixo do nome', async () => {
    await criar();
    const iniciais = getComputedStyle(circulo());
    const caixa = circulo().getBoundingClientRect();
    const nome = texto('Marina Rocha');
    const cargo = texto(CARGO);

    expect([caixa.width, caixa.height]).toEqual([34, 34]);
    expect(iniciais.borderTopLeftRadius).toBe('99px');
    expect([iniciais.fontSize, iniciais.fontWeight]).toEqual(['13px', '700']);
    expect(getComputedStyle(nome).fontWeight).toBe('700');
    expect(getComputedStyle(nome).fontSize).toBe('14px');
    expect(getComputedStyle(cargo).fontSize).toBe('12px');
    expect(getComputedStyle(cargo).fontWeight).toBe('400');
    expect(getComputedStyle(nome).fontFamily).toContain('Segoe UI');
    expect(cargo.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      nome.getBoundingClientRect().bottom - 1,
    );
    expect(nome.getBoundingClientRect().left - caixa.right).toBe(12);
    expect(nome.getBoundingClientRect().left).toBe(cargo.getBoundingClientRect().left);
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('cores no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);

    const conferirCores = () => {
      expect(corDe(circulo(), 'background-color')).toBe(cor('--cor-destaque'));
      expect(corDe(circulo(), 'color')).toBe(cor('--cor-texto-sobre-destaque'));
      expect(corDe(texto('Marina Rocha'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(texto(CARGO), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(gatilho(), 'background-color')).toBe('rgba(0, 0, 0, 0)');
    };

    beforeEach(async () => {
      definirTema(tema);
      await criar();
    });

    afterEach(async () => {
      await userEvent.unhover(document.body);
      definirTema('claro');
    });

    it('COR: CA-06 círculo, nome e cargo', () => {
      conferirCores();
    });

    // O Material pinta o hover e o foco em uma camada sobreposta ao botão.
    const conferirSemCamadaDeEstado = () => {
      const camada = gatilho().querySelector('.mat-mdc-button-persistent-ripple') as Element;
      expect(getComputedStyle(camada, '::before').opacity).toBe('0');
    };

    it('COR: Interação e acessibilidade: hover não altera as cores do botão', async () => {
      await userEvent.hover(gatilho());
      expect(gatilho().matches(':hover')).toBe(true);
      conferirCores();
      conferirSemCamadaDeEstado();
    });

    it('COR: Interação e acessibilidade: foco por teclado com contorno --cor-foco', async () => {
      await userEvent.tab();
      const focado = document.activeElement as HTMLElement;

      expect(focado).toBe(gatilho());
      expect(corDe(focado, 'outline-color')).toBe(cor('--cor-foco'));
      expect(getComputedStyle(focado).outlineStyle).toBe('solid');
      expect(getComputedStyle(focado).outlineWidth).toBe('2px');
      conferirCores();
      conferirSemCamadaDeEstado();
    });

    it('COR: Estados (menu aberto): item "Sair" em repouso e hover', async () => {
      // Aberto com o ponteiro, o item não recebe o destaque de foco do teclado.
      await userEvent.click(gatilho());
      await userEvent.unhover(gatilho());
      await fixture.whenStable();
      const item = itemSair();
      const painel = item.closest('[role="menu"]') as HTMLElement;
      const rotulo = page.getByText('Sair', { exact: true }).element();

      expect(corDe(painel, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(painel, 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(rotulo, 'color')).toBe(cor('--cor-texto'));
      expect(corDe(item.querySelector('mat-icon') as Element, 'color')).toBe(cor('--cor-texto'));

      expect(corDe(item, 'background-color')).toBe('rgba(0, 0, 0, 0)');

      await userEvent.hover(item);
      expect(corDe(item, 'background-color')).toBe(cor('--cor-superficie-suave'));
    });

    it('COR: Interação e acessibilidade: item "Sair" com foco de teclado', async () => {
      await userEvent.tab();
      await userEvent.keyboard('{Enter}');
      await fixture.whenStable();
      await expect.poll(() => document.activeElement).toBe(itemSair());
      const item = itemSair();
      const rotulo = page.getByText('Sair', { exact: true }).element();

      expect(corDe(item, 'outline-color')).toBe(cor('--cor-foco'));
      expect(getComputedStyle(item).outlineStyle).toBe('solid');
      expect(getComputedStyle(item).outlineWidth).toBe('2px');
      expect(corDe(item, 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(rotulo, 'color')).toBe(cor('--cor-texto'));
      expect(corDe(item.querySelector('mat-icon') as Element, 'color')).toBe(cor('--cor-texto'));
    });
  });
});
