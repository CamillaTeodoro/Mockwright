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
import { GraficoLinhas } from './grafico-linhas';
import { SerieMensal } from './opcoes-grafico-linhas';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const ATUAL: SerieMensal = {
  nome: '2026',
  valores: [60, 70, 82, 76, 98, 106, 114, 102, 128, 140, 152, 184.32].map((v) => v * 1000),
};
const ANTERIOR: SerieMensal = {
  nome: '2025',
  valores: [42, 50, 54, 60, 66, 78, 72, 84, 92, 106, 114, 126].map((v) => v * 1000),
};
const DESCRICAO = 'Faturamento mensal de 2026 comparado a 2025';

@Component({
  imports: [GraficoLinhas],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-grafico-linhas
    [categorias]="categorias()"
    [serieAtual]="atual()"
    [serieAnterior]="anterior()"
    [descricao]="descricao()"
  />`,
})
class Hospedeiro {
  readonly categorias = signal(MESES);
  readonly atual = signal(ATUAL);
  readonly anterior = signal(ANTERIOR);
  readonly descricao = signal(DESCRICAO);
}

interface Montagem {
  categorias?: string[];
  atual?: SerieMensal;
  anterior?: SerieMensal;
  tema?: TemaDeTeste;
  reduzirMovimento?: boolean;
}

describe('GraficoLinhas', () => {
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
  const todos = (seletor: string) => Array.from(raiz.querySelectorAll<HTMLElement>(seletor));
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
    const tela = fixture.componentInstance;
    tela.categorias.set(opcoes.categorias ?? MESES);
    tela.atual.set(opcoes.atual ?? ATUAL);
    tela.anterior.set(opcoes.anterior ?? ANTERIOR);
    raiz = fixture.nativeElement;
    raiz.style.display = 'block';
    raiz.style.width = '640px';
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
  const caminhos = () => todos('.grafico svg path');
  const linhaAtual = () => caminhos().find((p) => p.getAttribute('stroke-width') === '2.5')!;
  const linhaAnterior = () => caminhos().find((p) => p.getAttribute('stroke-dasharray'))!;
  const area = () => caminhos().find((p) => p.hasAttribute('fill-opacity'))!;
  // Linhas retas sem preenchimento e com a espessura padrão do SVG (1px).
  const grades = () =>
    caminhos().filter((p) => p.getAttribute('fill') === 'none' && !p.hasAttribute('stroke-width'));
  const pontos = () =>
    caminhos().filter((p) => p.getAttribute('stroke') && p.getAttribute('transform'));
  const textos = () => todos('.grafico svg text');
  const textoDoEixo = (texto: string) =>
    textos().find((t) => normalizarTexto(t.textContent) === texto);
  const vertices = (caminho: Element) => caminho.getAttribute('d')!.match(/[ML]/g)!.length;
  const linhasDaTabela = () =>
    todos('tbody tr').map((tr) =>
      Array.from(tr.children).map((c) => normalizarTexto(c.textContent)),
    );

  async function abrirDica(mes: string): Promise<HTMLElement> {
    const x = instancia().convertToPixel({ xAxisIndex: 0 }, mes);
    await userEvent.hover(grafico(), { position: { x, y: 120 } });
    return vi.waitFor(() => {
      const dica = todos('.grafico > div').find(
        (d) => !d.querySelector('svg') && d.textContent!.includes(mes),
      );
      expect(dica).toBeTruthy();
      expect(getComputedStyle(dica!).visibility).toBe('visible');
      return dica!;
    });
  }

  beforeEach(() => localStorage.clear());
  afterEach(async () => {
    await userEvent.unhover(document.body);
    vi.restoreAllMocks();
    localStorage.clear();
    definirTema('claro');
  });

  it('CA-01: renderiza em SVG, com papel img e nome igual à descrição', async () => {
    await montar();

    const imagens = todos('[role="img"]');
    expect(imagens).toHaveLength(1);
    expect(imagens[0].getAttribute('aria-label')).toBe(DESCRICAO);
    expect(imagens[0].querySelector('svg')).not.toBeNull();
    expect(imagens[0].querySelector('canvas')).toBeNull();
    expect(vertices(linhaAtual())).toBe(12);
    expect(vertices(linhaAnterior())).toBe(12);
  });

  it('CA-01: o nome acessível acompanha a entrada descricao', async () => {
    await montar();

    fixture.componentInstance.descricao.set('Outro nome');
    fixture.detectChanges();

    expect(grafico().getAttribute('aria-label')).toBe('Outro nome');
    expect(el('caption').textContent!.trim()).toBe('Outro nome');
  });

  it('CA-02: a legenda mostra os nomes na ordem atual, anterior', async () => {
    await montar();

    expect(todos('.legenda .item').map((i) => i.textContent!.trim())).toEqual(['2026', '2025']);
  });

  it('Estado Padrão: legenda com quadrados de 10px, raio 4px e texto de 12px acima do gráfico', async () => {
    await montar();

    for (const quadrado of todos('.quadrado')) {
      const estilo = getComputedStyle(quadrado);
      expect([estilo.width, estilo.height, estilo.borderTopLeftRadius]).toEqual([
        '10px',
        '10px',
        '4px',
      ]);
    }
    expect(getComputedStyle(el('.legenda')).fontSize).toBe('12px');
    expect(el('.legenda').getBoundingClientRect().bottom).toBeLessThanOrEqual(
      grafico().getBoundingClientRect().top,
    );
  });

  it('CA-03: a tabela alternativa tem 12 linhas com os valores em moeda, só para leitor de tela', async () => {
    await montar();

    const linhas = linhasDaTabela();
    expect(linhas).toHaveLength(12);
    expect(linhas[0]).toEqual(['jan', 'R$ 60.000', 'R$ 42.000']);
    expect(linhas[11]).toEqual(['dez', 'R$ 184.320', 'R$ 126.000']);
    expect(todos('thead th').map((th) => th.textContent!.trim())).toEqual(['Mês', '2026', '2025']);
    expect(el('caption').textContent!.trim()).toBe(DESCRICAO);

    const oculto = el('.cdk-visually-hidden');
    expect(oculto.querySelector('table')).not.toBeNull();
    expect(oculto.getBoundingClientRect().width).toBe(1);
    expect(oculto.getBoundingClientRect().height).toBe(1);
  });

  it('Suposição: valor que falta em uma série deixa a célula vazia e o ponto fica no último existente', async () => {
    await montar({
      categorias: ['jan', 'fev', 'mar'],
      atual: { nome: '2026', valores: [10000, 20000] },
      anterior: { nome: '2025', valores: [] },
    });

    expect(linhasDaTabela()[2]).toEqual(['mar', '', '']);
    expect(linhasDaTabela()[0]).toEqual(['jan', 'R$ 10.000', '']);
    expect(pontos()).toHaveLength(1);
    const fim = linhaAtual().getAttribute('d')!.split('L').at(-1)!.trim().split(/[ ,]+/);
    const centro = pontos()[0].getBoundingClientRect();
    const svg = el('.grafico svg').getBoundingClientRect();
    expect(centro.x + centro.width / 2 - svg.x).toBeCloseTo(Number(fim[0]), 0);
  });

  it('Suposição: só com a série atual vazia, o gráfico é exibido sem ponto e sem área', async () => {
    await montar({ atual: { nome: '2026', valores: [] } });

    expect(raiz.querySelector('app-mensagem-estado')).toBeNull();
    expect(vertices(linhaAnterior())).toBe(12);
    expect(pontos()).toHaveLength(0);
    expect(caminhos().filter((p) => p.hasAttribute('fill-opacity') && p.getAttribute('d'))).toEqual(
      [],
    );
    expect(linhasDaTabela()[0]).toEqual(['jan', '', 'R$ 42.000']);
  });

  it('Suposição: margens de 48, 10, 16 e 24px na área de desenho', async () => {
    await montar();

    const svg = el('.grafico svg').getBoundingClientRect();
    const caixas = grades().map((g) => g.getBoundingClientRect());
    // A linha de 1px é desenhada no meio do pixel: tolerância de 1px.
    expect(caixas[0].left - svg.left).toBeCloseTo(48, 0);
    expect(svg.right - caixas[0].right).toBeCloseTo(10, 0);
    expect(Math.abs(Math.min(...caixas.map((c) => c.top)) - svg.top - 16)).toBeLessThanOrEqual(1);
    expect(
      Math.abs(svg.bottom - Math.max(...caixas.map((c) => c.bottom)) - 24),
    ).toBeLessThanOrEqual(1);
  });

  it('Suposição: legenda com 16px entre itens, 6px até o nome e 10px até o gráfico', async () => {
    await montar();

    const [primeiro, segundo] = todos('.legenda .item').map((i) => i.getBoundingClientRect());
    expect(segundo.left - primeiro.right).toBeCloseTo(16, 0);
    for (const item of todos('.legenda .item')) {
      const nome = document.createRange();
      nome.selectNodeContents(item.lastChild!);
      const quadrado = item.querySelector('.quadrado')!.getBoundingClientRect();
      expect(nome.getBoundingClientRect().left - quadrado.right).toBeCloseTo(6, 0);
    }
    expect(
      grafico().getBoundingClientRect().top - el('.legenda').getBoundingClientRect().bottom,
    ).toBeCloseTo(10, 0);
  });

  it('Suposição: sem clique, o cursor continua o padrão sobre o ponto, as linhas e a área', async () => {
    await montar();
    const svg = el('.grafico svg').getBoundingClientRect();
    // O ECharts define o cursor no elemento que envolve o SVG.
    const superficie = el('.grafico svg').parentElement!;
    const ponto = pontos()[0].getBoundingClientRect();
    const [, xMarco, yMarco] = /L([\d.]+)[ ,]([\d.]+)/.exec(linhaAtual().getAttribute('d')!)!;
    const alvos = {
      ponto: { x: ponto.x + ponto.width / 2 - svg.x, y: ponto.y + ponto.height / 2 - svg.y },
      linha: { x: Number(xMarco), y: Number(yMarco) },
      area: { x: Number(xMarco), y: 205 },
    };

    for (const [alvo, position] of Object.entries(alvos)) {
      await userEvent.hover(grafico(), { position });
      expect(getComputedStyle(superficie).cursor, alvo).toBe('default');
    }
  });

  it('Suposição: valores além das categorias são ignorados e o ponto fica na última categoria', async () => {
    await montar({ categorias: ['jan', 'fev'] });

    expect(linhasDaTabela()).toHaveLength(2);
    expect(vertices(linhaAtual())).toBe(2);
    expect(pontos()).toHaveLength(1);
  });

  it.each([
    ['categorias vazias', { categorias: [] }],
    [
      'as duas séries sem valores',
      { atual: { nome: '2026', valores: [] }, anterior: { nome: '2025', valores: [] } },
    ],
  ])(
    'CA-04: com %s mostra "Sem dados para o período", sem gráfico nem legenda',
    async (_, dados) => {
      await montar(dados);

      expect(el('app-mensagem-estado [role="status"] p').textContent!.trim()).toBe(
        'Sem dados para o período',
      );
      expect(el('app-mensagem-estado mat-icon').textContent!.trim()).toBe('inbox');
      expect(raiz.querySelector('svg, .grafico, .legenda, table')).toBeNull();
    },
  );

  it('Estado Vazio: passar a ter dados volta a desenhar o gráfico', async () => {
    await montar({ categorias: [] });

    fixture.componentInstance.categorias.set(MESES);
    fixture.detectChanges();

    await vi.waitFor(() => expect(linhaAtual()).toBeTruthy());
    expect(raiz.querySelector('app-mensagem-estado')).toBeNull();
    expect(todos('.legenda .item')).toHaveLength(2);
  });

  it('CA-05: de 12 para 6 categorias, a tabela e o gráfico passam a ter 6 pontos', async () => {
    await montar();

    await redesenhar(() => {
      fixture.componentInstance.categorias.set(MESES.slice(6));
      fixture.componentInstance.atual.set({ nome: '2026', valores: ATUAL.valores.slice(6) });
      fixture.componentInstance.anterior.set({ nome: '2025', valores: ANTERIOR.valores.slice(6) });
    });

    expect(linhasDaTabela().map((l) => l[0])).toEqual(MESES.slice(6));
    expect(vertices(linhaAtual())).toBe(6);
    expect(vertices(linhaAnterior())).toBe(6);
    expect(textoDoEixo('jan')).toBeUndefined();
    expect(textoDoEixo('jul')).toBeDefined();
  });

  it('CA-06: quando o tema muda, o gráfico é refeito com as cores do novo tema', async () => {
    await montar();
    expect(corDe(linhaAtual(), 'stroke')).toBe(corDaPaleta('--cor-primaria-texto', 'claro'));

    await redesenhar(() => TestBed.inject(TemaService).alternar());

    expect(corDe(linhaAtual(), 'stroke')).toBe(corDaPaleta('--cor-primaria-texto', 'escuro'));
    expect(corDe(grades()[0], 'stroke')).toBe(corDaPaleta('--cor-borda', 'escuro'));
    expect(corDe(textoDoEixo('jan')!, 'fill')).toBe(corDaPaleta('--cor-texto-suave', 'escuro'));
  });

  it('Estado Padrão: 240px de altura, espessuras, tracejado 5 4, sem suavização e um só ponto', async () => {
    await montar();

    expect(grafico().getBoundingClientRect().height).toBe(240);
    expect(el('.grafico svg').getAttribute('height')).toBe('240');
    expect(linhaAtual().getAttribute('stroke-width')).toBe('2.5');
    expect(linhaAtual().getAttribute('stroke-dasharray')).toBeNull();
    expect(linhaAnterior().getAttribute('stroke-width')).toBe('2');
    expect(linhaAnterior().getAttribute('stroke-dasharray')!.split(/[ ,]+/)).toEqual(['5', '4']);
    expect(linhaAtual().getAttribute('d')).not.toContain('C');
    expect(linhaAnterior().getAttribute('d')).not.toContain('C');
    // Só a série atual tem área.
    expect(caminhos().filter((p) => p.hasAttribute('fill-opacity'))).toHaveLength(1);

    const [ponto, ...outros] = pontos();
    expect(outros).toHaveLength(0);
    const escala = Number(/matrix\(([\d.]+)/.exec(ponto.getAttribute('transform')!)![1]);
    // Caminho unitário (raio 1) escalado pelo raio do ponto.
    expect(escala).toBe(4.5);
    expect(parseFloat(ponto.getAttribute('stroke-width')!) * escala).toBeCloseTo(2, 1);
    const centro = ponto.getBoundingClientRect();
    const svg = el('.grafico svg').getBoundingClientRect();
    const fim = linhaAtual().getAttribute('d')!.split('L').at(-1)!.trim().split(/[ ,]+/);
    expect(centro.x + centro.width / 2 - svg.x).toBeCloseTo(Number(fim[0]), 0);
    expect(centro.y + centro.height / 2 - svg.y).toBeCloseTo(Number(fim[1]), 0);
  });

  it('Estado Padrão: grade só horizontal e rótulos de 11px, com o eixo Y em "mil" a partir de "0"', async () => {
    await montar();

    for (const grade of grades()) {
      const caixa = grade.getBoundingClientRect();
      expect(caixa.width).toBeGreaterThan(500);
      expect(caixa.height).toBeLessThanOrEqual(1);
    }
    expect(grades().length).toBeGreaterThanOrEqual(3);
    for (const texto of ['0', '150 mil', 'jan', 'dez']) {
      expect(textoDoEixo(texto), texto).toBeDefined();
    }
    const eixoY = textos()
      .map((t) => normalizarTexto(t.textContent))
      .filter((t) => !MESES.includes(t));
    expect(eixoY[0]).toBe('0');
    for (const marca of eixoY.slice(1)) {
      expect(marca).toMatch(/^\d+ mil$/);
    }
    for (const texto of textos()) {
      expect(getComputedStyle(texto).fontSize).toBe('11px');
    }
  });

  it('Suposição: marcas do eixo Y abaixo de mil são escritas como fração de mil', async () => {
    await montar({
      atual: { nome: '2026', valores: MESES.map(() => 800) },
      anterior: { nome: '2025', valores: MESES.map(() => 400) },
    });

    expect(textoDoEixo('0,2 mil')).toBeDefined();
    expect(textoDoEixo('0')).toBeDefined();
  });

  it('Estado Dica: mostra a categoria e o valor de cada série em moeda, sem realce nas linhas', async () => {
    await montar();

    const desenhados = () => caminhos().filter((p) => p.getAttribute('d'));
    const tracos = desenhados().length;

    const dica = await abrirDica('dez');
    const texto = normalizarTexto(dica.textContent);

    expect(texto).toContain('dez');
    const semEspacoFixo = texto.replace(/\u00a0/g, ' ');
    expect(semEspacoFixo).toMatch(/2026\s*R\$ 184\.320/);
    expect(semEspacoFixo).toMatch(/2025\s*R\$ 126\.000/);
    expect(linhaAtual().getAttribute('stroke-width')).toBe('2.5');
    // O ponteiro não acrescenta ponto, realce nem linha-guia.
    expect(desenhados()).toHaveLength(tracos);
    expect(pontos()[0].getAttribute('transform')).toContain('matrix(4.5,');
  });

  it('Suposição: a série sem valor naquele mês não aparece na dica', async () => {
    await montar({ atual: { nome: '2026', valores: [10000, 20000] } });

    const dica = await abrirDica('dez');
    const texto = normalizarTexto(dica.textContent).replace(/\u00a0/g, ' ');

    expect(texto).toMatch(/2025\s*R\$ 126\.000/);
    expect(texto).not.toContain('2026');
    expect(texto).not.toMatch(/NaN|undefined/);
  });

  it('Interação: com prefers-reduced-motion a animação do ECharts é desligada', async () => {
    await montar({ reduzirMovimento: true });

    expect((instancia().getOption() as { animation: boolean }).animation).toBe(false);
  });

  it('Interação: sem a preferência por menos movimento, há animação', async () => {
    await montar({ reduzirMovimento: false });

    expect((instancia().getOption() as { animation: boolean }).animation).toBe(true);
  });

  it('Interação: não há legenda clicável, botão nem zoom', async () => {
    await montar();

    expect(raiz.querySelector('button, a, input, [tabindex]')).toBeNull();
    const opcoes = instancia().getOption() as Record<string, unknown>;
    expect(opcoes['legend']).toBeUndefined();
    expect(opcoes['dataZoom']).toBeUndefined();
  });

  it('Responsividade: ocupa a largura do contêiner e se redimensiona com ele', async () => {
    await montar();
    expect(el('.grafico svg').getAttribute('width')).toBe('640');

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
    await vi.waitFor(() => expect(pontos()).toHaveLength(1));
  });

  for (const tema of ['claro', 'escuro'] as const) {
    it(`COR: CA-07 traços, grade, rótulos e legenda no tema ${tema}`, async () => {
      await montar({ tema });

      expect(corDe(linhaAtual(), 'stroke')).toBe(corDaPaleta('--cor-primaria-texto', tema));
      expect(corDe(linhaAnterior(), 'stroke')).toBe(corDaPaleta('--cor-destaque', tema));
      expect(grades().length).toBeGreaterThanOrEqual(3);
      for (const grade of grades()) {
        expect(corDe(grade, 'stroke')).toBe(corDaPaleta('--cor-borda', tema));
      }
      // Doze meses e ao menos o "0" e mais uma marca no eixo Y.
      expect(textos().length).toBeGreaterThanOrEqual(14);
      for (const texto of textos()) {
        expect(corDe(texto, 'fill')).toBe(corDaPaleta('--cor-texto-suave', tema));
      }
      expect(corDe(el('.quadrado.atual'), 'background-color')).toBe(
        corDaPaleta('--cor-primaria-texto', tema),
      );
      expect(corDe(el('.quadrado.anterior'), 'background-color')).toBe(
        corDaPaleta('--cor-destaque', tema),
      );
      expect(corDe(el('.legenda .item'), 'color')).toBe(corDaPaleta('--cor-texto-suave', tema));
    });

    it(`COR: Estado Padrão, área e ponto da série atual no tema ${tema}`, async () => {
      await montar({ tema });

      // O SVG separa a cor da área em preenchimento e opacidade.
      const [r, g, b, a] = corDaPaleta('--cor-grafico-area', tema).match(/[\d.]+/g)!;
      expect(corDe(area(), 'fill')).toBe(`rgb(${r}, ${g}, ${b})`);
      expect(Number(getComputedStyle(area()).fillOpacity)).toBeCloseTo(Number(a), 2);

      const [ponto] = pontos();
      expect(corDe(ponto, 'fill')).toBe(corDaPaleta('--cor-primaria-texto', tema));
      expect(corDe(ponto, 'stroke')).toBe(corDaPaleta('--cor-superficie', tema));
    });

    it(`COR: Estado Dica, fundo, borda e texto no tema ${tema}`, async () => {
      await montar({ tema });

      const dica = await abrirDica('dez');

      expect(corDe(dica, 'background-color')).toBe(corDaPaleta('--cor-superficie', tema));
      expect(corDe(dica, 'border-top-color')).toBe(corDaPaleta('--cor-borda', tema));
      expect(getComputedStyle(dica).boxShadow).toBe('none');
      const comTexto = Array.from(dica.querySelectorAll<HTMLElement>('*')).filter((no) =>
        Array.from(no.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent),
      );
      expect(comTexto.length).toBeGreaterThanOrEqual(5);
      for (const no of comTexto) {
        expect(corDe(no, 'color'), no.textContent!).toBe(corDaPaleta('--cor-texto', tema));
        expect(getComputedStyle(no).fontSize).toBe('11px');
      }
      // Marcadores das séries.
      const marcadores = Array.from(dica.querySelectorAll<HTMLElement>('span')).filter(
        (no) => !no.textContent && no.getBoundingClientRect().width > 0,
      );
      expect(marcadores.map((m) => corDe(m, 'background-color'))).toEqual([
        corDaPaleta('--cor-primaria-texto', tema),
        corDaPaleta('--cor-destaque', tema),
      ]);
    });
  }
});
