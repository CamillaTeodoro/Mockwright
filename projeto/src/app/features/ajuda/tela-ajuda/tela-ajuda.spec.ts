import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatListHarness } from '@angular/material/list/testing';
import { By } from '@angular/platform-browser';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { AvisoService } from '../../../core/aviso/aviso.service';
import { AtividadesService } from '../../../core/dados';
import { Atividade } from '../../../core/modelos';
import { PlayerVideo } from '../../../shared/ui/player-video/player-video';
import { TelaAjuda } from './tela-ajuda';

const TEXTO_VIDEO = 'Passo a passo da separação, da impressão da lista até a conferência final.';

const ATIVIDADES: Atividade[] = [
  { id: '1', titulo: 'Pedido #10480 entregue', detalhe: 'há 2 horas', tom: 'sucesso' },
  { id: '2', titulo: 'Estoque baixo: leite', detalhe: 'há 3 horas', tom: 'alerta' },
];

const recentes = vi.fn<(limite: number) => Promise<Atividade[]>>();
const mostrar = vi.fn();

async function criar(tema: TemaDeTeste = 'claro') {
  definirTema(tema);
  TestBed.configureTestingModule({
    providers: [
      ...provedoresDeTeste(),
      { provide: AtividadesService, useValue: { recentes } },
      { provide: AvisoService, useValue: { mostrar } },
    ],
  });
  const fixture = TestBed.createComponent(TelaAjuda);
  await fixture.whenStable();
  return {
    fixture,
    raiz: fixture.nativeElement as HTMLElement,
    loader: TestbedHarnessEnvironment.loader(fixture),
  };
}

const elemento = (raiz: Element, seletor: string) => raiz.querySelector<HTMLElement>(seletor)!;
// Cada cartão da grade é localizado pelo título que o usuário lê.
const cartao = (titulo: string) =>
  page.getByRole('heading', { level: 2, name: titulo }).element().closest<HTMLElement>('mat-card')!;
const cartoes = () => [cartao('Como separar um pedido'), cartao('Atividade recente')];
const corpoAtividades = () => elemento(cartao('Atividade recente'), 'mat-card-content');
const titulos = (nivel: number) =>
  page
    .getByRole('heading', { level: nivel })
    .elements()
    .map((titulo) => titulo.textContent!.trim());

describe('TelaAjuda', () => {
  beforeEach(async () => {
    recentes.mockReset().mockResolvedValue(ATIVIDADES);
    mostrar.mockReset();
    await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
  });

  afterEach(async () => {
    await page.viewport(1280, 800);
    definirTema('claro');
  });

  it('CA-01: mostra título, subtítulo, faixa e os dois cartões', async () => {
    const { raiz, loader } = await criar();

    expect(titulos(1)).toEqual(['Ajuda e treinamento']);
    expect(titulos(2)).toEqual(['Como separar um pedido', 'Atividade recente']);
    expect(raiz.textContent).toContain('Vídeos e novidades da plataforma');
    expect(raiz.textContent).toContain('Novo: inventário por leitura de código de barras');
    expect(raiz.textContent).toContain('Conte o estoque pelo celular e sincronize em tempo real.');
    await loader.getHarness(MatButtonHarness.with({ text: 'Conhecer' }));
    const comTitulo = await loader.getAllHarnesses(
      MatCardHarness.with({ title: /Como separar um pedido|Atividade recente/ }),
    );
    expect(comTitulo).toHaveLength(2);
  });

  it('CA-01 / Comportamento: o cabeçalho não tem trilha nem ações', async () => {
    const { raiz } = await criar();
    const cabecalho = elemento(raiz, 'app-cabecalho-pagina');

    expect(cabecalho.querySelector('nav')).toBeNull();
    expect(cabecalho.querySelector('button, a')).toBeNull();
  });

  it('CA-02: "Conhecer" mostra o aviso "Funcionalidade em breve."', async () => {
    const { loader } = await criar();
    expect(mostrar).not.toHaveBeenCalled();

    await (await loader.getHarness(MatButtonHarness.with({ text: 'Conhecer' }))).click();

    expect(mostrar).toHaveBeenCalledExactlyOnceWith('Funcionalidade em breve.');
  });

  it('CA-03: o player recebe capa, duração e vídeo nulo, com o texto abaixo', async () => {
    const { fixture } = await criar();
    const player = fixture.debugElement.query(By.directive(PlayerVideo))
      .componentInstance as PlayerVideo;

    expect(player.urlVideo()).toBeNull();
    expect(player.urlCapa()).toBe('assets/ajuda/capa-separar-pedido.svg');
    expect(player.descricaoCapa()).toBe('Capa do vídeo: prateleiras de um depósito');
    expect(player.duracao()).toBe('4:32');
    expect(cartao('Como separar um pedido').textContent).toContain('4:32');

    const caixa = elemento(
      cartao('Como separar um pedido'),
      'app-player-video',
    ).getBoundingClientRect();
    const texto = page.getByText(TEXTO_VIDEO).element().getBoundingClientRect();
    expect(texto.top - caixa.bottom).toBeCloseTo(12, 0);

    const capa = page
      .getByRole('img', { name: 'Capa do vídeo: prateleiras de um depósito' })
      .element() as HTMLImageElement;
    await expect.poll(() => capa.naturalWidth).toBeGreaterThan(0);
  });

  it('CA-04: chama recentes com 10 e lista as atividades devolvidas', async () => {
    const { raiz, loader } = await criar();

    expect(recentes).toHaveBeenCalledExactlyOnceWith(10);
    const itens = await (await loader.getHarness(MatListHarness)).getItems();
    expect(itens).toHaveLength(2);
    expect(corpoAtividades().textContent).toContain('Pedido #10480 entregue');
    expect(corpoAtividades().textContent).toContain('Estoque baixo: leite');
    expect(corpoAtividades().getAttribute('aria-busy')).toBe('false');
    expect(raiz.querySelector('app-skeleton')).toBeNull();
  });

  it('Estados (vazio): lista vazia mostra "Nenhuma atividade recente"', async () => {
    recentes.mockResolvedValue([]);
    const { raiz } = await criar();

    expect(corpoAtividades().textContent).toContain('Nenhuma atividade recente');
    expect(corpoAtividades().getAttribute('aria-busy')).toBe('false');
    expect(raiz.querySelector('app-skeleton')).toBeNull();
  });

  it('CA-05: pendente mostra 4 linhas de skeleton com aria-busy; faixa e vídeo aparecem', async () => {
    recentes.mockReturnValue(new Promise<Atividade[]>(() => undefined));
    const { loader } = await criar();
    const corpo = corpoAtividades();
    const skeleton = elemento(corpo, 'app-skeleton');

    expect(corpo.getAttribute('aria-busy')).toBe('true');
    expect(skeleton.dataset['forma']).toBe('linha');
    expect(skeleton.children).toHaveLength(4);
    expect(corpo.querySelector('app-lista-atividades, app-mensagem-estado')).toBeNull();
    await loader.getHarness(MatButtonHarness.with({ text: 'Conhecer' }));
    await expect
      .element(page.getByRole('img', { name: 'Capa do vídeo: prateleiras de um depósito' }))
      .toBeInTheDocument();
  });

  it('CA-05: rejeitada mostra a mensagem e "Tentar de novo" chama recentes outra vez', async () => {
    recentes.mockRejectedValueOnce({ mensagem: 'detalhe interno' });
    const { loader } = await criar();
    const corpo = corpoAtividades();

    expect(page.getByRole('alert').element().textContent).toContain('Não foi possível carregar.');
    expect(corpo.textContent).not.toContain('detalhe interno');
    expect(corpo.getAttribute('aria-busy')).toBe('false');
    expect(corpo.querySelector('app-skeleton, app-lista-atividades')).toBeNull();

    let resolver!: (atividades: Atividade[]) => void;
    recentes.mockReturnValueOnce(new Promise<Atividade[]>((r) => (resolver = r)));
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Tentar de novo' }))).click();

    expect(recentes.mock.calls).toEqual([[10], [10]]);
    expect(corpo.getAttribute('aria-busy')).toBe('true');
    expect(corpo.querySelector('app-skeleton')).not.toBeNull();
    expect(corpo.querySelector('app-mensagem-estado')).toBeNull();

    resolver(ATIVIDADES);
    await expect.poll(() => corpo.textContent).toContain('Pedido #10480 entregue');
    expect(corpo.querySelector('app-mensagem-estado')).toBeNull();
  });

  it('Interação: por teclado, "Conhecer" é o único foco quando não há erro', async () => {
    await criar();
    const conhecer = page.getByRole('button', { name: 'Conhecer' }).element();

    await userEvent.tab();
    expect(document.activeElement).toBe(conhecer);
    await userEvent.keyboard('{Enter}');
    expect(mostrar).toHaveBeenCalledOnce();

    expect(page.getByRole('button').elements()).toEqual([conhecer]);
  });

  it('Interação: em erro, a ordem de foco é "Conhecer" e "Tentar de novo"', async () => {
    recentes.mockRejectedValueOnce(new Error('falha'));
    await criar();

    await userEvent.tab();
    expect(document.activeElement).toBe(page.getByRole('button', { name: 'Conhecer' }).element());
    await userEvent.tab();
    expect(document.activeElement).toBe(
      page.getByRole('button', { name: 'Tentar de novo' }).element(),
    );
    await userEvent.keyboard('{Enter}');
    expect(recentes).toHaveBeenCalledTimes(2);
  });

  it('Comportamento: 16px entre a faixa e a grade e entre as colunas', async () => {
    const { raiz } = await criar();
    const faixa = elemento(raiz, 'app-faixa-destaque').getBoundingClientRect();
    const [video, atividades] = cartoes().map((cartao) => cartao.getBoundingClientRect());

    expect(video.top - faixa.bottom).toBeCloseTo(16, 0);
    expect(atividades.left - video.right).toBeCloseTo(16, 0);
  });

  it('CA-06: acima de 1100px são 2 colunas iguais, mesmo com texto longo', async () => {
    recentes.mockResolvedValue([
      { id: '1', titulo: 'x'.repeat(300), detalhe: 'y'.repeat(300), tom: 'info' },
    ]);
    await page.viewport(1101, 800);
    await criar();
    const [video, atividades] = cartoes().map((cartao) => cartao.getBoundingClientRect());

    expect(atividades.top).toBe(video.top);
    expect(atividades.left).toBeGreaterThan(video.right);
    expect(atividades.height).toBeCloseTo(video.height, 0);
    expect(atividades.width).toBeCloseTo(video.width, 0);
  });

  it.each([1100, 390])('CA-06: em %ipx os cartões ficam em 1 coluna', async (largura) => {
    await page.viewport(largura, 800);
    const { raiz } = await criar();
    const [video, atividades] = cartoes().map((cartao) => cartao.getBoundingClientRect());

    expect(atividades.left).toBe(video.left);
    expect(atividades.width).toBeCloseTo(video.width, 0);
    expect(atividades.top - video.bottom).toBeCloseTo(16, 0);
    expect(video.width).toBeCloseTo(raiz.getBoundingClientRect().width, 0);
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('tema %s', (tema) => {
    it(`COR: CA-07 texto descritivo do vídeo (${tema})`, async () => {
      await criar(tema);

      expect(corDe(page.getByText(TEXTO_VIDEO).element(), 'color')).toBe(
        corDaPaleta('--cor-texto-suave', tema),
      );
    });

    it(`COR: CA-07 títulos dos cartões (${tema})`, async () => {
      await criar(tema);
      const h2 = page.getByRole('heading', { level: 2 }).elements();

      expect(h2).toHaveLength(2);
      for (const titulo of h2) {
        expect(corDe(titulo, 'color')).toBe(corDaPaleta('--cor-texto', tema));
      }
    });

    it(`COR: Base: fundo e borda dos cartões da grade (${tema})`, async () => {
      await criar(tema);
      const daGrade = cartoes();

      expect(new Set(daGrade).size).toBe(2);
      for (const cartao of daGrade) {
        expect(corDe(cartao, 'background-color')).toBe(corDaPaleta('--cor-superficie', tema));
        expect(corDe(cartao, 'border-top-color')).toBe(corDaPaleta('--cor-borda', tema));
      }
    });
  });
});
