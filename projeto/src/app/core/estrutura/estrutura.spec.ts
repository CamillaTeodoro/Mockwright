import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatNavListHarness } from '@angular/material/list/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { MatSidenavHarness } from '@angular/material/sidenav/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../testing/cores';
import { provedoresDeTeste } from '../../../testing/provedores';
import { AvisoService } from '../aviso/aviso.service';
import { PedidosService } from '../dados/pedidos.service';
import { SessaoService } from '../dados/sessao.service';
import { Usuario } from '../modelos';
import { Tema, TemaService } from '../tema/tema.service';
import { Estrutura } from './estrutura';

const USUARIO: Usuario = {
  nome: 'Marina Rocha',
  cargo: 'Supervisora de estoque',
  email: 'marina@exemplo.com',
};

@Component({ template: '<label>Rascunho <input /></label>' })
class TelaFalsa {}

const TEMAS: TemaDeTeste[] = ['claro', 'escuro'];

describe('Estrutura', () => {
  let raiz: HTMLElement;
  let carregador: HarnessLoader;
  let navegacao: RouterTestingHarness;
  let router: Router;

  const emSeparacao = signal(12);
  const usuario = signal<Usuario | null>(USUARIO);
  const tema = signal<Tema>('claro');
  const sessao = { usuario, entrar: vi.fn(), sair: vi.fn() };
  const servicoTema = { tema, alternar: vi.fn() };
  const aviso = { mostrar: vi.fn() };

  async function criar(rota = '/painel'): Promise<void> {
    TestBed.configureTestingModule({
      providers: [
        ...provedoresDeTeste(),
        provideRouter([
          { path: 'login', component: TelaFalsa },
          {
            path: '',
            component: Estrutura,
            children: ['painel', 'pedidos', 'produtos', 'pedidos/novo', 'ajuda'].map((path) => ({
              path,
              component: TelaFalsa,
            })),
          },
        ]),
        { provide: PedidosService, useValue: { emSeparacao } },
        { provide: SessaoService, useValue: sessao },
        { provide: TemaService, useValue: servicoTema },
        { provide: AvisoService, useValue: aviso },
      ],
    });
    navegacao = await RouterTestingHarness.create(rota);
    router = TestBed.inject(Router);
    raiz = navegacao.fixture.nativeElement as HTMLElement;
    carregador = TestbedHarnessEnvironment.loader(navegacao.fixture);
    await estabilizar();
  }

  const estabilizar = () => navegacao.fixture.whenStable();
  const um = (seletor: string) => raiz.querySelector(seletor) as HTMLElement;
  const todos = (seletor: string) => Array.from(raiz.querySelectorAll(seletor));
  const caixa = (seletor: string) => um(seletor).getBoundingClientRect();
  const principal = () => page.getByRole('main').element() as HTMLElement;
  const linkPular = () =>
    page.getByRole('link', { name: 'Pular para o conteúdo' }).element() as HTMLElement;
  const botao = (nome: string) =>
    carregador.getHarness(MatButtonHarness.with({ selector: `[aria-label="${nome}"]` }));
  const itensDoMenu = async () => {
    const lista = await carregador.getHarness(MatNavListHarness);
    return lista.getItems();
  };
  const textosDoMenu = async () =>
    Promise.all((await itensDoMenu()).map((item) => item.getFullText()));

  beforeEach(async () => {
    vi.clearAllMocks();
    emSeparacao.set(12);
    usuario.set(USUARIO);
    tema.set('claro');
    definirTema('claro');
    await page.viewport(1280, 800);
    // Um clique anterior deixa o ponteiro sobre o componente do teste seguinte.
    await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
  });

  afterAll(async () => {
    definirTema('claro');
    await page.viewport(1280, 800);
  });

  it('CA-01: mostra a navegação Principal, a barra com o usuário e o marco main', async () => {
    await criar();

    await expect.element(page.getByRole('navigation', { name: 'Principal' })).toBeVisible();
    const itens = await itensDoMenu();
    const rotas = await Promise.all(
      itens.map(async (item) => (await item.host()).getAttribute('href')),
    );
    expect(rotas).toEqual(['/painel', '/pedidos', '/produtos', '/pedidos/novo', '/ajuda']);
    expect((await textosDoMenu()).map((texto) => texto.replace(/\d+/g, '').trim())).toEqual([
      'Painel',
      'Pedidos',
      'Produtos',
      'Novo pedido',
      'Ajuda e treinamento',
    ]);
    await expect.element(page.getByRole('banner')).toBeVisible();
    await expect.element(page.getByText('Marina Rocha', { exact: true })).toBeVisible();
    await expect.element(page.getByRole('main')).toBeVisible();
  });

  it('CA-01: mostra a marca, o título do grupo, o rodapé e a tela da rota dentro do main', async () => {
    await criar();

    for (const texto of ['Lume Estoque', 'Operação', 'Unidade Contagem · v2.4']) {
      await expect.element(page.getByText(texto, { exact: true })).toBeVisible();
    }
    expect(principal().querySelector('input')).not.toBeNull();
  });

  it('CA-02: o item Pedidos mostra o total em separação e acompanha o sinal', async () => {
    await criar();
    expect((await textosDoMenu())[1]).toMatch(/^Pedidos\s*12$/);

    emSeparacao.set(13);
    await estabilizar();

    expect((await textosDoMenu())[1]).toMatch(/^Pedidos\s*13$/);
  });

  it('CA-03: buscar navega para /pedidos com o parâmetro busca', async () => {
    await criar();
    const campo = await carregador.getHarness(MatInputHarness.with({ selector: '[type=search]' }));

    await campo.setValue('café');
    await userEvent.click(um('input[type=search]'));
    await userEvent.keyboard('{Enter}');

    await expect.poll(() => router.url.split('?')[0]).toBe('/pedidos');
    expect(router.parseUrl(router.url).queryParams).toEqual({ busca: 'café' });
  });

  it('CA-04: sair encerra a sessão e navega para /login', async () => {
    await criar();
    const menu = await carregador.getHarness(MatMenuHarness);

    await menu.clickItem({ text: /Sair/ });

    expect(sessao.sair).toHaveBeenCalledOnce();
    await expect.poll(() => router.url).toBe('/login');
  });

  it('CA-05: o botão de tema chama TemaService.alternar e o rótulo segue o tema', async () => {
    await criar();

    await (await botao('Ativar tema escuro')).click();
    expect(servicoTema.alternar).toHaveBeenCalledOnce();

    tema.set('escuro');
    await estabilizar();
    await expect.element(page.getByRole('button', { name: 'Ativar tema claro' })).toBeVisible();
  });

  it('CA-06: notificações mostra o aviso de funcionalidade em breve', async () => {
    await criar();

    await (await botao('Notificações')).click();

    expect(aviso.mostrar).toHaveBeenCalledExactlyOnceWith('Funcionalidade em breve.');
  });

  for (const [largura, formato] of [
    [1280, 'largo'],
    [390, 'celular'],
  ] as const) {
    it(`CA-07: o link de pular é o primeiro foco e leva o foco ao main (${formato})`, async () => {
      await page.viewport(largura, 800);
      await criar();
      expect(document.activeElement).toBe(document.body);
      expect(linkPular().getBoundingClientRect().bottom).toBeLessThanOrEqual(0);

      await userEvent.tab();

      expect(document.activeElement).toBe(linkPular());
      const visivel = linkPular().getBoundingClientRect();
      expect(visivel.top).toBeGreaterThanOrEqual(0);
      expect(document.elementFromPoint(visivel.left + 8, visivel.top + 8)).toBe(linkPular());

      await userEvent.keyboard('{Enter}');

      expect(document.activeElement).toBe(principal());
      expect(principal().getAttribute('tabindex')).toBe('-1');
      expect(getComputedStyle(principal()).outlineStyle).toBe('none');
      expect(router.url).toBe('/painel');
      expect(linkPular().getBoundingClientRect().bottom).toBeLessThanOrEqual(0);
    });
  }

  it('Interação: a ordem de foco é pular, menu, barra superior e conteúdo', async () => {
    await criar();
    const regioes: string[] = [];

    for (let passo = 0; passo < 14; passo++) {
      await userEvent.tab();
      const foco = document.activeElement as HTMLElement;
      const regiao = foco.matches('.pular')
        ? 'pular'
        : foco.closest('app-menu-lateral')
          ? 'menu'
          : foco.closest('app-barra-superior')
            ? 'barra'
            : foco.closest('main')
              ? 'conteudo'
              : 'outro';
      if (regioes.at(-1) !== regiao) {
        regioes.push(regiao);
      }
      if (regiao === 'conteudo') {
        break;
      }
    }

    expect(regioes).toEqual(['pular', 'menu', 'barra', 'conteudo']);
  });

  it('Estados: sem usuário, a barra superior não é renderizada', async () => {
    usuario.set(null);
    await criar();

    expect(todos('app-barra-superior')).toHaveLength(0);
    expect(todos('app-menu-lateral')).toHaveLength(1);
    expect(principal()).not.toBeNull();
  });

  it('CA-08: acima de 760px o menu fica à esquerda, com 232px e a altura da janela', async () => {
    await page.viewport(761, 700);
    await criar();

    const gaveta = await carregador.getHarness(MatSidenavHarness);
    expect(await gaveta.getMode()).toBe('side');
    expect(await gaveta.isOpen()).toBe(true);
    const menu = caixa('app-menu-lateral');
    expect([menu.left, menu.top, menu.width, menu.height]).toEqual([0, 0, 232, 700]);
    expect(caixa('app-barra-superior').left).toBe(232);
    expect(caixa('app-barra-superior').top).toBe(0);
    expect(caixa('main').left).toBe(232);
    expect(caixa('main').top).toBe(caixa('app-barra-superior').bottom);
    expect(caixa('main').right).toBe(761);
  });

  it('Estados: o menu fica parado quando o conteúdo rola', async () => {
    await criar();
    const enchimento = document.createElement('div');
    enchimento.style.height = '2000px';
    principal().appendChild(enchimento);

    const conteudo = um('mat-sidenav-content');
    conteudo.scrollTop = 500;

    expect(conteudo.scrollTop).toBe(500);
    expect(caixa('app-menu-lateral').top).toBe(0);
    expect(document.documentElement.scrollHeight).toBe(800);
  });

  // O enchimento fica no main, que permanece montado entre as rotas.
  async function rolarTela(): Promise<() => number> {
    const enchimento = document.createElement('div');
    enchimento.style.height = '2000px';
    principal().appendChild(enchimento);
    const area = raiz.querySelector('mat-sidenav-content');
    (area ?? window).scrollTo(0, 500);
    const posicao = () => (area ? area.scrollTop : window.scrollY);
    expect(posicao()).toBe(500);
    return posicao;
  }

  for (const [largura, area] of [
    [1280, 'o conteúdo'],
    [390, 'a janela'],
  ] as const) {
    it(`Comportamento: trocar de tela pelo menu volta ${area} ao topo (${largura}px)`, async () => {
      await page.viewport(largura, 800);
      await criar();
      const posicao = await rolarTela();

      // Clique sem mover o ponteiro, que rolaria a janela até o link.
      um('app-menu-lateral a[href="/produtos"]').click();
      await expect.poll(() => router.url).toBe('/produtos');
      await estabilizar();

      expect(posicao()).toBe(0);
    });

    it(`Comportamento: mudar só a consulta mantém a posição d${area} (${largura}px)`, async () => {
      await page.viewport(largura, 800);
      await criar('/pedidos?busca=cafe');
      const posicao = await rolarTela();

      await router.navigateByUrl('/pedidos');
      await estabilizar();

      expect(router.url).toBe('/pedidos');
      expect(posicao()).toBe(500);
    });
  }

  it('Interação: Escape não fecha o menu lateral', async () => {
    await criar();
    const gaveta = await carregador.getHarness(MatSidenavHarness);
    um('app-menu-lateral a').focus();

    await userEvent.keyboard('{Escape}');

    expect(await gaveta.isOpen()).toBe(true);
  });

  it('CA-08: em 760px não há sidenav e menu, barra e conteúdo ficam em uma coluna', async () => {
    await page.viewport(760, 700);
    await criar();

    expect(todos('mat-sidenav-container')).toHaveLength(0);
    const menu = caixa('app-menu-lateral');
    const barra = caixa('app-barra-superior');
    const main = caixa('main');
    expect([menu.left, menu.top, menu.width]).toEqual([0, 0, 760]);
    expect([barra.left, barra.top]).toEqual([0, menu.bottom]);
    expect([main.left, main.top, main.width]).toEqual([0, barra.bottom, 760]);
  });

  it('Responsividade: cruzar 760px troca o layout e recria a tela ativa', async () => {
    await criar();
    const campo = principal().querySelector('input') as HTMLInputElement;
    campo.value = 'preenchido';

    await page.viewport(760, 800);
    await expect.poll(() => todos('mat-sidenav-container').length).toBe(0);
    await estabilizar();
    expect(principal().querySelector('input')?.value).toBe('');
    expect(todos('main')).toHaveLength(1);
    expect(todos('app-menu-lateral')).toHaveLength(1);

    await page.viewport(761, 800);
    await expect.poll(() => todos('mat-sidenav-container').length).toBe(1);
    await estabilizar();
    expect(principal().querySelector('input')).not.toBeNull();
    expect(todos('app-barra-superior')).toHaveLength(1);
  });

  for (const [largura, recuo] of [
    [1280, '24px 28px 40px'],
    [760, '16px'],
  ] as const) {
    it(`Comportamento: o conteúdo tem recuo ${recuo} em ${largura}px`, async () => {
      await page.viewport(largura, 800);
      await criar();

      expect(getComputedStyle(principal()).padding).toBe(recuo);
    });
  }

  for (const nome of TEMAS) {
    for (const largura of [1280, 390]) {
      it(`COR: CA-09 fundo do conteúdo no tema ${nome} em ${largura}px`, async () => {
        definirTema(nome);
        await page.viewport(largura, 800);
        await criar();

        expect(corDe(principal(), 'background-color')).toBe(corDaPaleta('--cor-fundo', nome));
        expect(corDe(um('app-estrutura'), 'background-color')).toBe(
          corDaPaleta('--cor-fundo', nome),
        );
      });
    }

    it(`COR: Estados, área do menu e do conteúdo no tema ${nome}`, async () => {
      definirTema(nome);
      await criar();

      const gaveta = um('mat-sidenav');
      expect(corDe(gaveta, 'background-color')).toBe(corDaPaleta('--cor-primaria-escura', nome));
      expect(getComputedStyle(gaveta).borderRightWidth).toBe('0px');
      expect(getComputedStyle(gaveta).borderTopRightRadius).toBe('0px');
      const moldura = um('mat-sidenav-container');
      const conteudo = um('mat-sidenav-content');
      expect(corDe(moldura, 'background-color')).toBe(corDaPaleta('--cor-fundo', nome));
      expect(corDe(conteudo, 'color')).toBe(corDaPaleta('--cor-texto', nome));
    });

    it(`COR: CA-07 link de pular em foco no tema ${nome}`, async () => {
      definirTema(nome);
      await criar();

      await userEvent.tab();

      const link = linkPular();
      expect(document.activeElement).toBe(link);
      expect(corDe(link, 'background-color')).toBe(corDaPaleta('--cor-superficie', nome));
      expect(corDe(link, 'color')).toBe(corDaPaleta('--cor-primaria-texto', nome));
      expect(corDe(link, 'border-top-color')).toBe(corDaPaleta('--cor-borda', nome));
      expect(corDe(link, 'outline-color')).toBe(corDaPaleta('--cor-foco-sobre-escuro', nome));
      expect(getComputedStyle(link).outlineStyle).toBe('solid');
    });
  }
});
