import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import * as echarts from 'echarts/core';
import { NgxEchartsDirective } from 'ngx-echarts';
import { userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { normalizarTexto } from '../../../../testing/texto';
import { TemaService } from '../../../core/tema/tema.service';
import { GraficoBarras } from './grafico-barras';
import { ValorCategoria } from './opcoes-grafico-barras';

const CATEGORIAS = ['Grãos', 'Laticínios', 'Limpeza', 'Bebidas', 'Outros'];
const comValores = (...valores: number[]): ValorCategoria[] =>
  valores.map((valor, i) => ({ categoria: CATEGORIAS[i], valor }));
const DADOS = comValores(42000, 31000, 24000, 48000, 11000);
const DESCRICAO = 'Vendas por categoria';

@Component({
  imports: [GraficoBarras],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-grafico-barras [dados]="dados()" [descricao]="descricao()" />`,
})
class Hospedeiro {
  readonly dados = signal(DADOS);
  readonly descricao = signal(DESCRICAO);
}

interface Montagem {
  dados?: ValorCategoria[];
  tema?: TemaDeTeste;
  reduzirMovimento?: boolean;
}

describe('GraficoBarras', () => {
  let fixture: ComponentFixture<Hospedeiro>;
  let raiz: HTMLElement;

  function simularMovimento(reduzir: boolean): void {
    const original = window.matchMedia.bind(window);
    vi.spyOn(window, 'matchMedia').mockImplementation((consulta) =>
      consulta.includes('prefers-reduced-motion')
        ? ({ matches: reduzir, media: consulta } as MediaQueryList)
        : original(consulta),
    );
  }

  const el = <T extends Element = HTMLElement>(seletor: string) => raiz.querySelector<T>(seletor)!;
  const todos = <T extends Element = HTMLElement>(seletor: string) =>
    Array.from(raiz.querySelectorAll<T>(seletor));
  const grafico = () => el('.grafico');
  const instancia = () => echarts.getInstanceByDom(grafico())!;

  /** Espera o `finished` do ECharts provocado pela ação. */
  async function redesenhar(acao: () => void): Promise<void> {
    const chart = instancia();
    const fim = new Promise<void>((resolver) => {
      const aoTerminar = () => {
        chart.off('finished', aoTerminar);
        resolver();
      };
      chart.on('finished', aoTerminar);
    });
    acao();
    fixture.detectChanges();
    await fim;
  }

  async function montar(opcoes: Montagem = {}): Promise<void> {
    simularMovimento(opcoes.reduzirMovimento ?? true);
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    localStorage.setItem('lume-tema', opcoes.tema ?? 'claro');
    definirTema(opcoes.tema ?? 'claro');
    fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.dados.set(opcoes.dados ?? DADOS);
    raiz = fixture.nativeElement;
    raiz.style.display = 'block';
    raiz.style.width = '400px';
    fixture.detectChanges();

    const diretiva = fixture.debugElement.query(By.directive(NgxEchartsDirective));
    if (diretiva) {
      // A assinatura precede a criação do gráfico, que é agendada com setTimeout.
      await new Promise<void>((resolver) => {
        diretiva.injector.get(NgxEchartsDirective).chartFinished.subscribe(() => resolver());
      });
    }
  }

  // Leitura do SVG desenhado.
  const caminhos = () => todos<SVGPathElement>('.grafico svg path');
  // As barras são os únicos caminhos com cantos em arco.
  const barras = () =>
    caminhos()
      .filter((p) => p.getAttribute('d')?.includes('A'))
      .sort((a, b) => a.getBBox().x - b.getBBox().x);
  // Linhas retas sem preenchimento e com a espessura padrão do SVG (1px).
  const grades = () =>
    caminhos().filter((p) => p.getAttribute('fill') === 'none' && !p.hasAttribute('stroke-width'));
  const textos = () => todos<SVGTextElement>('.grafico svg text');
  const texto = (conteudo: string) =>
    textos().find((t) => normalizarTexto(t.textContent) === conteudo)!;
  const rotulosDeValor = () =>
    textos().filter((t) => !CATEGORIAS.includes(normalizarTexto(t.textContent)));
  const linhasDaTabela = () =>
    todos('tbody tr').map((tr) =>
      Array.from(tr.children).map((c) => normalizarTexto(c.textContent)),
    );

  /** Centro da barra, em coordenadas do gráfico. */
  function centro(indice: number): { x: number; y: number } {
    const caixa = barras()[indice].getBoundingClientRect();
    const area = grafico().getBoundingClientRect();
    return {
      x: caixa.x + caixa.width / 2 - area.x,
      y: caixa.y + caixa.height / 2 - area.y,
    };
  }

  const dicaVisivel = () =>
    todos('.grafico > div').find(
      (d) =>
        !d.querySelector('svg') && !!d.textContent && getComputedStyle(d).visibility === 'visible',
    );

  async function abrirDica(indice: number): Promise<HTMLElement> {
    await userEvent.hover(grafico(), { position: centro(indice) });
    return vi.waitFor(() => {
      const dica = dicaVisivel();
      expect(dica?.textContent).toContain(CATEGORIAS[indice]);
      return dica!;
    });
  }

  beforeEach(async () => {
    // O ponteiro pode ter ficado sobre o gráfico de um teste anterior.
    await userEvent.unhover(document.body);
    localStorage.clear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    definirTema('claro');
  });

  it('CA-01: renderiza em SVG 5 barras, com papel img e nome igual à descrição', async () => {
    await montar();

    const imagens = todos('[role="img"]');
    expect(imagens).toHaveLength(1);
    expect(imagens[0].getAttribute('aria-label')).toBe(DESCRICAO);
    expect(imagens[0].querySelector('svg')).not.toBeNull();
    expect(imagens[0].querySelector('canvas')).toBeNull();
    expect(barras()).toHaveLength(5);
  });

  it('CA-01: o nome acessível e a legenda da tabela acompanham a entrada descricao', async () => {
    await montar();

    fixture.componentInstance.descricao.set('Outro nome');
    fixture.detectChanges();

    expect(grafico().getAttribute('aria-label')).toBe('Outro nome');
    expect(el('caption').textContent!.trim()).toBe('Outro nome');
  });

  it('CA-02: a tabela alternativa tem 5 linhas com categoria e valor, só para leitor de tela', async () => {
    await montar();

    expect(linhasDaTabela()).toEqual([
      ['Grãos', 'R$ 42.000'],
      ['Laticínios', 'R$ 31.000'],
      ['Limpeza', 'R$ 24.000'],
      ['Bebidas', 'R$ 48.000'],
      ['Outros', 'R$ 11.000'],
    ]);
    expect(todos('thead th').map((th) => th.textContent!.trim())).toEqual(['Categoria', 'Valor']);
    expect(el('caption').textContent!.trim()).toBe(DESCRICAO);

    const oculto = el('.cdk-visually-hidden');
    expect(oculto.querySelector('table')).not.toBeNull();
    expect(oculto.getBoundingClientRect().width).toBe(1);
    expect(oculto.getBoundingClientRect().height).toBe(1);
  });

  it('CA-02: valor com centavos aparece na tabela sem eles', async () => {
    await montar({ dados: comValores(1234.56) });

    expect(linhasDaTabela()).toEqual([['Grãos', 'R$ 1.235']]);
  });

  const coresDasBarras = () => barras().map((b) => corDe(b, 'fill'));
  const esperadas = (destaque: number) =>
    CATEGORIAS.map((_, i) =>
      corDaPaleta(i === destaque ? '--cor-destaque' : '--cor-primaria', 'claro'),
    );

  it('CA-03: só a quarta barra, a de maior valor, usa a cor de destaque', async () => {
    await montar();

    expect(coresDasBarras()).toEqual(esperadas(3));
  });

  it('CA-03: o destaque acompanha a maior barra quando os dados mudam', async () => {
    await montar();

    await redesenhar(() =>
      fixture.componentInstance.dados.set(comValores(1000, 2000, 3000, 4000, 9000)),
    );

    expect(coresDasBarras()).toEqual(esperadas(4));
  });

  it('CA-04: com empate no maior valor, só a primeira das empatadas usa a cor de destaque', async () => {
    await montar({ dados: comValores(10000, 48000, 20000, 48000, 48000) });

    expect(coresDasBarras()).toEqual(esperadas(1));
  });

  it('CA-05: os rótulos de valor são "42 mil", "31 mil" etc., cada um acima da sua barra', async () => {
    await montar();

    const rotulos = ['42 mil', '31 mil', '24 mil', '48 mil', '11 mil'];
    expect(rotulosDeValor()).toHaveLength(5);
    rotulos.forEach((rotulo, i) => {
      const caixa = texto(rotulo).getBoundingClientRect();
      const barra = barras()[i].getBoundingClientRect();
      // A largura medida do texto não é simétrica ao pixel: tolerância de 1,5px.
      expect(
        Math.abs(caixa.x + caixa.width / 2 - barra.x - barra.width / 2),
        rotulo,
      ).toBeLessThanOrEqual(1.5);
      expect(caixa.bottom, rotulo).toBeLessThanOrEqual(barra.top);
    });
  });

  it('CA-05: arredonda o mil e mostra o número inteiro abaixo de 1.000', async () => {
    await montar({ dados: comValores(41500, 1000, 999, 850.4, 1248000) });

    expect(rotulosDeValor().map((t) => normalizarTexto(t.textContent))).toEqual([
      '42 mil',
      '1 mil',
      '999',
      '850',
      '1.248 mil',
    ]);
  });

  it('CA-06: dados vazios mostram "Sem dados para o período", sem gráfico nem tabela', async () => {
    await montar({ dados: [] });

    expect(el('app-mensagem-estado [role="status"] p').textContent!.trim()).toBe(
      'Sem dados para o período',
    );
    expect(el('app-mensagem-estado mat-icon').textContent!.trim()).toBe('inbox');
    expect(raiz.querySelector('svg, .grafico, table')).toBeNull();
  });

  it('CA-06: passar a ter dados volta a desenhar o gráfico', async () => {
    await montar({ dados: [] });

    fixture.componentInstance.dados.set(DADOS);
    fixture.detectChanges();

    await vi.waitFor(() => expect(barras()).toHaveLength(5));
    expect(raiz.querySelector('app-mensagem-estado')).toBeNull();
  });

  it('CA-07: quando o tema muda, o gráfico é refeito com as cores do novo tema', async () => {
    await montar();
    expect(corDe(grades()[0], 'stroke')).toBe(corDaPaleta('--cor-borda', 'claro'));

    await redesenhar(() => TestBed.inject(TemaService).alternar());

    expect(corDe(grades()[0], 'stroke')).toBe(corDaPaleta('--cor-borda', 'escuro'));
    expect(corDe(texto('42 mil'), 'fill')).toBe(corDaPaleta('--cor-texto', 'escuro'));
    expect(corDe(texto('Grãos'), 'fill')).toBe(corDaPaleta('--cor-texto-suave', 'escuro'));
    expect(corDe(barras()[0], 'fill')).toBe(corDaPaleta('--cor-primaria', 'escuro'));
    expect(corDe(barras()[3], 'fill')).toBe(corDaPaleta('--cor-destaque', 'escuro'));
  });

  it('Estado Padrão: 210px de altura, texto de 11px, valor em negrito e categoria abaixo da barra', async () => {
    await montar();

    expect(grafico().getBoundingClientRect().height).toBe(210);
    expect(el('.grafico svg').getAttribute('height')).toBe('210');
    for (const t of textos()) {
      expect(getComputedStyle(t).fontSize).toBe('11px');
    }
    for (const t of rotulosDeValor()) {
      expect(getComputedStyle(t).fontWeight).toBe('700');
    }
    CATEGORIAS.forEach((categoria, i) => {
      const caixa = texto(categoria).getBoundingClientRect();
      const barra = barras()[i].getBoundingClientRect();
      expect(getComputedStyle(texto(categoria)).fontWeight).toBe('400');
      expect(caixa.top, categoria).toBeGreaterThanOrEqual(barra.bottom);
      expect(
        Math.abs(caixa.x + caixa.width / 2 - barra.x - barra.width / 2),
        categoria,
      ).toBeLessThanOrEqual(1.5);
    });
  });

  it('Estado Padrão: os quatro cantos das barras são arredondados em 4px', async () => {
    await montar();

    for (const barra of barras()) {
      const { x, y, width, height } = barra.getBBox();
      const pintado = (px: number, py: number) => barra.isPointInFill(new DOMPoint(px, py));
      for (const [cx, dx] of [
        [x, 1],
        [x + width, -1],
      ]) {
        for (const [cy, dy] of [
          [y, 1],
          [y + height, -1],
        ]) {
          // Num raio de 4px, o ponto a 0,8px das bordas fica fora e o a 1,6px fica dentro.
          expect(pintado(cx + dx * 0.8, cy + dy * 0.8)).toBe(false);
          expect(pintado(cx + dx * 1.6, cy + dy * 1.6)).toBe(true);
        }
      }
    }
  });

  it('Estado Padrão: barras com altura proporcional ao valor, a partir de 0', async () => {
    await montar();

    const caixas = barras().map((b) => b.getBBox());
    const base = caixas[0].y + caixas[0].height;
    for (const [i, caixa] of caixas.entries()) {
      expect(caixa.y + caixa.height).toBeCloseTo(base, 0);
      expect(caixa.height / caixas[3].height).toBeCloseTo(DADOS[i].valor / 48000, 2);
    }
    // A base das barras coincide com a linha de grade mais baixa (o zero).
    const zero = Math.max(...grades().map((g) => g.getBBox().y));
    expect(Math.abs(base - zero)).toBeLessThanOrEqual(1);
  });

  it('Estado Padrão: grade só horizontal, sem rótulos no eixo Y', async () => {
    await montar();

    expect(grades().length).toBeGreaterThanOrEqual(3);
    for (const grade of grades()) {
      expect(grade.getBoundingClientRect().width).toBeGreaterThan(300);
      expect(grade.getBoundingClientRect().height).toBeLessThanOrEqual(1);
    }
    // Só os 5 valores e as 5 categorias.
    expect(textos()).toHaveLength(10);
  });

  it('Suposição: margens de 30, 10, 20 e 30px e barras com 65% do espaço da categoria', async () => {
    await montar();

    const svg = el('.grafico svg').getBoundingClientRect();
    const caixas = grades().map((g) => g.getBoundingClientRect());
    // A linha de 1px é desenhada no meio do pixel: tolerância de 1px.
    expect(caixas[0].left - svg.left).toBeCloseTo(30, 0);
    expect(svg.right - caixas[0].right).toBeCloseTo(10, 0);
    expect(Math.abs(Math.min(...caixas.map((c) => c.top)) - svg.top - 20)).toBeLessThanOrEqual(1);
    expect(
      Math.abs(svg.bottom - Math.max(...caixas.map((c) => c.bottom)) - 30),
    ).toBeLessThanOrEqual(1);
    const espaco = (400 - 30 - 10) / 5;
    expect(barras()[0].getBBox().width / espaco).toBeCloseTo(0.65, 2);
  });

  it('Suposição: o rótulo de uma barra que chega ao topo cabe no gráfico', async () => {
    await montar({ dados: comValores(50000, 25000) });

    const rotulo = texto('50 mil').getBoundingClientRect();
    expect(rotulo.top).toBeGreaterThanOrEqual(el('.grafico svg').getBoundingClientRect().top);
  });

  it('Suposição: todas as categorias aparecem mesmo num contêiner estreito', async () => {
    const nome = 'Categoria de nome bem comprido';
    await montar({
      dados: Array.from({ length: 8 }, (_, i) => ({ categoria: `${nome} ${i}`, valor: 1000 })),
    });

    for (let i = 0; i < 8; i++) {
      expect(texto(`${nome} ${i}`)).toBeDefined();
    }
  });

  it('Estado Dica: mostra a categoria e o valor em moeda sem centavos, sem realçar a barra', async () => {
    await montar();
    const antes = barras().map((b) => b.getAttribute('d'));
    const cores = coresDasBarras();
    const desenhados = caminhos().filter((p) => p.getAttribute('d')).length;

    const dica = await abrirDica(0);
    const conteudo = normalizarTexto(dica.textContent).replace(/\u00a0/g, ' ');

    expect(conteudo).toMatch(/Grãos\s*R\$ 42\.000/);
    expect(conteudo).not.toContain('series');
    expect(barras().map((b) => b.getAttribute('d'))).toEqual(antes);
    expect(coresDasBarras()).toEqual(cores);
    expect(caminhos().filter((p) => p.getAttribute('d'))).toHaveLength(desenhados);
  });

  it('Estado Dica: não aparece com o ponteiro fora das barras', async () => {
    await montar();

    // Acima da barra mais baixa, na faixa da categoria dela.
    await userEvent.hover(grafico(), { position: { x: centro(4).x, y: 40 } });
    await new Promise((resolver) => requestAnimationFrame(() => requestAnimationFrame(resolver)));
    expect(dicaVisivel()).toBeUndefined();

    await abrirDica(4);
  });

  it('Suposição: sem clique, o cursor continua o padrão sobre a barra e o rótulo', async () => {
    await montar();
    // O ECharts define o cursor no elemento que envolve o SVG.
    const superficie = el('.grafico svg').parentElement!;
    const area = grafico().getBoundingClientRect();
    const rotulo = texto('42 mil').getBoundingClientRect();
    const alvos = {
      barra: centro(0),
      rotulo: {
        x: rotulo.x + rotulo.width / 2 - area.x,
        y: rotulo.y + rotulo.height / 2 - area.y,
      },
    };

    for (const [alvo, position] of Object.entries(alvos)) {
      await userEvent.hover(grafico(), { position });
      expect(getComputedStyle(superficie).cursor, alvo).toBe('default');
    }
  });

  it('Interação: com prefers-reduced-motion a animação do ECharts é desligada', async () => {
    await montar({ reduzirMovimento: true });

    expect((instancia().getOption() as { animation: boolean }).animation).toBe(false);
  });

  it('Interação: sem a preferência por menos movimento, há animação', async () => {
    await montar({ reduzirMovimento: false });

    expect((instancia().getOption() as { animation: boolean }).animation).toBe(true);
  });

  it('Interação: só há a dica, sem legenda, botão nem zoom', async () => {
    await montar();

    expect(raiz.querySelector('button, a, input, [tabindex]')).toBeNull();
    const opcoes = instancia().getOption() as Record<string, unknown>;
    expect(opcoes['legend']).toBeUndefined();
    expect(opcoes['dataZoom']).toBeUndefined();
  });

  it('Responsividade: ocupa a largura do contêiner e se redimensiona com ele', async () => {
    await montar();
    expect(el('.grafico svg').getAttribute('width')).toBe('400');

    // A diretiva ignora o primeiro aviso do ResizeObserver. Um observador criado depois do dela
    // só é avisado quando o aviso inicial dela já foi entregue.
    await new Promise<void>((resolver) => {
      const observador = new ResizeObserver(() => {
        observador.disconnect();
        resolver();
      });
      observador.observe(grafico());
    });
    raiz.style.width = '320px';

    await vi.waitFor(() => expect(el('.grafico svg').getAttribute('width')).toBe('320'));
    expect(grafico().getBoundingClientRect().width).toBe(320);
  });

  for (const tema of ['claro', 'escuro'] as const) {
    it(`COR: CA-08 barras, grade e rótulos no tema ${tema}`, async () => {
      await montar({ tema });

      expect(barras()).toHaveLength(5);
      expect(barras().map((b) => corDe(b, 'fill'))).toEqual(
        CATEGORIAS.map((_, i) => corDaPaleta(i === 3 ? '--cor-destaque' : '--cor-primaria', tema)),
      );
      expect(grades().length).toBeGreaterThanOrEqual(3);
      for (const grade of grades()) {
        expect(corDe(grade, 'stroke')).toBe(corDaPaleta('--cor-borda', tema));
      }
      expect(rotulosDeValor()).toHaveLength(5);
      for (const rotulo of rotulosDeValor()) {
        expect(corDe(rotulo, 'fill')).toBe(corDaPaleta('--cor-texto', tema));
        expect(getComputedStyle(rotulo).stroke).toBe('none');
      }
      for (const categoria of CATEGORIAS) {
        expect(corDe(texto(categoria), 'fill')).toBe(corDaPaleta('--cor-texto-suave', tema));
      }
    });

    it(`COR: Estado Dica, fundo, borda, texto e marcador no tema ${tema}`, async () => {
      await montar({ tema });

      for (const [indice, token] of [
        [0, '--cor-primaria'],
        [3, '--cor-destaque'],
      ] as const) {
        const dica = await abrirDica(indice);

        expect(corDe(dica, 'background-color')).toBe(corDaPaleta('--cor-superficie', tema));
        expect(corDe(dica, 'border-top-color')).toBe(corDaPaleta('--cor-borda', tema));
        expect(getComputedStyle(dica).boxShadow).toBe('none');
        const comTexto = Array.from(dica.querySelectorAll<HTMLElement>('*')).filter((no) =>
          Array.from(no.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent),
        );
        expect(comTexto.length).toBeGreaterThanOrEqual(2);
        for (const no of comTexto) {
          expect(corDe(no, 'color'), no.textContent!).toBe(corDaPaleta('--cor-texto', tema));
          expect(getComputedStyle(no).fontSize).toBe('11px');
        }
        const marcadores = Array.from(dica.querySelectorAll<HTMLElement>('span')).filter(
          (no) => !no.textContent && no.getBoundingClientRect().width > 0,
        );
        expect(marcadores.map((m) => corDe(m, 'background-color'))).toEqual([
          corDaPaleta(token, tema),
        ]);
      }
    });
  }
});
