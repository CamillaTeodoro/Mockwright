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
import { GraficoRosca } from './grafico-rosca';
import { FatiaRosca } from './opcoes-grafico-rosca';

const FATIAS: FatiaRosca[] = [
  { rotulo: 'Entregue', percentual: 58, cor: 'sucesso' },
  { rotulo: 'Em transporte', percentual: 22, cor: 'info' },
  { rotulo: 'Em separação', percentual: 14, cor: 'destaque' },
  { rotulo: 'Cancelado', percentual: 6, cor: 'erro' },
];
const DESCRICAO = 'Gráfico de rosca: pedidos por situação';
const TOKENS = ['--cor-sucesso', '--cor-info', '--cor-destaque', '--cor-erro'] as const;

@Component({
  imports: [GraficoRosca],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-grafico-rosca
    [fatias]="fatias()"
    [total]="total()"
    [rotuloTotal]="rotuloTotal()"
    [descricao]="descricao()"
  />`,
})
class Hospedeiro {
  readonly fatias = signal(FATIAS);
  readonly total = signal('1.248');
  readonly rotuloTotal = signal('pedidos');
  readonly descricao = signal(DESCRICAO);
}

interface Montagem {
  fatias?: FatiaRosca[];
  tema?: TemaDeTeste;
  reduzirMovimento?: boolean;
  largura?: number;
}

describe('GraficoRosca', () => {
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
  const itens = () =>
    todos('ul li').map((li) =>
      Array.from(li.querySelectorAll('.rotulo, b')).map((n) => normalizarTexto(n.textContent)),
    );

  // Leitura do SVG desenhado: as fatias são os caminhos com arcos e preenchimento.
  const fatias = () =>
    todos('.grafico svg path').filter((p) => /A/.test(p.getAttribute('d') ?? ''));
  const texto = (conteudo: string) =>
    todos('.grafico svg text').find((t) => normalizarTexto(t.textContent) === conteudo)!;

  /** Ponto da área do gráfico: ângulo em % da volta (horário, a partir do topo) e raio em px. */
  function ponto(volta: number, raio: number): { x: number; y: number } {
    const angulo = (volta / 100) * 2 * Math.PI;
    return { x: 75 + raio * Math.sin(angulo), y: 75 - raio * Math.cos(angulo) };
  }

  /** O que está pintado no ponto (teste de acerto do navegador). */
  function emPonto(volta: number, raio: number): Element {
    grafico().scrollIntoView();
    const caixa = grafico().getBoundingClientRect();
    const { x, y } = ponto(volta, raio);
    return document.elementFromPoint(caixa.x + x, caixa.y + y)!;
  }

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

  async function esperarGrafico(): Promise<void> {
    const diretiva = fixture.debugElement.query(By.directive(NgxEchartsDirective));
    // A assinatura precede a criação do gráfico, que é agendada com setTimeout.
    await new Promise<void>((resolver) => {
      diretiva.injector.get(NgxEchartsDirective).chartFinished.subscribe(() => resolver());
    });
  }

  async function montar(opcoes: Montagem = {}): Promise<void> {
    simularMovimento(opcoes.reduzirMovimento ?? true);
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    localStorage.setItem('lume-tema', opcoes.tema ?? 'claro');
    definirTema(opcoes.tema ?? 'claro');
    fixture = TestBed.createComponent(Hospedeiro);
    fixture.componentInstance.fatias.set(opcoes.fatias ?? FATIAS);
    raiz = fixture.nativeElement;
    raiz.style.display = 'block';
    raiz.style.width = `${opcoes.largura ?? 480}px`;
    fixture.detectChanges();
    if (fixture.debugElement.query(By.directive(NgxEchartsDirective))) {
      await esperarGrafico();
    }
  }

  async function abrirDica(volta: number, rotulo: string): Promise<HTMLElement> {
    await userEvent.hover(grafico(), { position: ponto(volta, 57) });
    return vi.waitFor(() => {
      const dica = todos('.grafico > div').find(
        (d) => !d.querySelector('svg') && d.textContent!.includes(rotulo),
      );
      expect(dica).toBeTruthy();
      expect(getComputedStyle(dica!).visibility).toBe('visible');
      return dica!;
    });
  }

  beforeEach(async () => {
    localStorage.clear();
    // Ponteiro fora do gráfico, para um teste não herdar o hover do anterior.
    await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    definirTema('claro');
  });

  it('CA-01: renderiza 4 fatias em SVG, com papel img e nome igual à descrição', async () => {
    await montar();

    const imagens = todos('[role="img"]');
    expect(imagens).toHaveLength(1);
    expect(imagens[0].getAttribute('aria-label')).toBe(DESCRICAO);
    expect(imagens[0].querySelector('svg')).not.toBeNull();
    expect(imagens[0].querySelector('canvas')).toBeNull();
    expect(fatias()).toHaveLength(4);
  });

  it('CA-01: o nome acessível acompanha a entrada descricao', async () => {
    await montar();

    fixture.componentInstance.descricao.set('Outro nome');
    fixture.detectChanges();

    expect(grafico().getAttribute('aria-label')).toBe('Outro nome');
  });

  it('CA-02: a legenda é uma lista com 4 itens, na ordem das fatias, com rótulo e percentual', async () => {
    await montar();

    expect(todos('ul')).toHaveLength(1);
    expect(itens()).toEqual([
      ['Entregue', '58%'],
      ['Em transporte', '22%'],
      ['Em separação', '14%'],
      ['Cancelado', '6%'],
    ]);
  });

  it('CA-02: a legenda e o gráfico acompanham a entrada fatias', async () => {
    await montar();

    await redesenhar(() =>
      fixture.componentInstance.fatias.set([
        { rotulo: 'Cancelado', percentual: 12.5, cor: 'erro' },
        { rotulo: 'Entregue', percentual: 87.5, cor: 'sucesso' },
      ]),
    );

    expect(itens()).toEqual([
      ['Cancelado', '12,5%'],
      ['Entregue', '87,5%'],
    ]);
    expect(fatias()).toHaveLength(2);
    expect(corDe(emPonto(6, 57), 'fill')).toBe(corDaPaleta('--cor-erro', 'claro'));
  });

  it('CA-03: total e rotuloTotal aparecem no centro da rosca, um abaixo do outro', async () => {
    await montar();

    const svg = el('.grafico svg').getBoundingClientRect();
    const total = texto('1.248').getBoundingClientRect();
    const rotulo = texto('pedidos').getBoundingClientRect();
    for (const caixa of [total, rotulo]) {
      expect(caixa.x + caixa.width / 2 - svg.x).toBeCloseTo(75, 0);
      // Dentro do furo (raio interno de 48px).
      expect(caixa.top - svg.top).toBeGreaterThan(27);
      expect(caixa.bottom - svg.top).toBeLessThan(123);
    }
    expect(rotulo.top).toBeGreaterThanOrEqual(total.bottom - 2);
    expect(Math.abs((total.top + rotulo.bottom) / 2 - svg.top - 75)).toBeLessThanOrEqual(3);
  });

  it('CA-03: o centro acompanha as entradas total e rotuloTotal', async () => {
    await montar();

    await redesenhar(() => {
      fixture.componentInstance.total.set('37');
      fixture.componentInstance.rotuloTotal.set('entregas');
    });

    expect(todos('.grafico svg text').map((t) => t.textContent)).toEqual(['37', 'entregas']);
  });

  it('Estado Padrão: total em 22px peso 700 e rótulo do total em 11px', async () => {
    await montar();

    expect(getComputedStyle(texto('1.248')).fontSize).toBe('22px');
    expect(getComputedStyle(texto('1.248')).fontWeight).toBe('700');
    expect(getComputedStyle(texto('pedidos')).fontSize).toBe('11px');
    expect(getComputedStyle(texto('pedidos')).fontWeight).toBe('400');
  });

  it('Estado Padrão: rosca de 150px, raio interno 64% e externo 88%, sem rótulos nas fatias', async () => {
    await montar();

    const caixa = grafico().getBoundingClientRect();
    expect([caixa.width, caixa.height]).toEqual([150, 150]);
    // Só os dois textos centrais, e nenhum traço de chamada.
    expect(todos('.grafico svg text')).toHaveLength(2);
    expect(todos('.grafico svg path, .grafico svg polyline')).toHaveLength(4);
    // 64% e 88% de 75px: o anel vai de 48px a 66px.
    for (const volta of [10, 35, 65, 90]) {
      expect(fatias()).not.toContain(emPonto(volta, 46.5));
      expect(fatias()).toContain(emPonto(volta, 49.5));
      expect(fatias()).toContain(emPonto(volta, 64.5));
      expect(fatias()).not.toContain(emPonto(volta, 67.5));
    }
  });

  it('Estado Padrão: fatias em sentido horário a partir do topo, na ordem e proporção das entradas', async () => {
    await montar();

    // Início e fim de cada fatia, em % da volta, com folga de 1%.
    const limites = [
      [1, 57],
      [59, 79],
      [81, 93],
      [95, 99],
    ];
    limites.forEach(([inicio, fim], indice) => {
      const esperada = corDaPaleta(TOKENS[indice], 'claro');
      expect(corDe(emPonto(inicio, 57), 'fill'), `início ${indice}`).toBe(esperada);
      expect(corDe(emPonto(fim, 57), 'fill'), `fim ${indice}`).toBe(esperada);
    });
  });

  it('Estado Padrão: legenda à direita, a 20px, com quadrados de 10px e raio 4px', async () => {
    await montar();

    const rosca = grafico().getBoundingClientRect();
    const lista = el('ul').getBoundingClientRect();
    expect(lista.left - rosca.right).toBeCloseTo(20, 0);
    expect(raiz.getBoundingClientRect().right - lista.right).toBeCloseTo(0, 0);
    for (const quadrado of todos('.quadrado')) {
      const estilo = getComputedStyle(quadrado);
      expect([estilo.width, estilo.height, estilo.borderTopLeftRadius]).toEqual([
        '10px',
        '10px',
        '4px',
      ]);
    }
  });

  it('Estado Padrão: 10px entre linhas e percentual em negrito alinhado à direita', async () => {
    await montar();

    const linhas = todos('ul li').map((li) => li.getBoundingClientRect());
    linhas.slice(1).forEach((linha, i) => expect(linha.top - linhas[i].bottom).toBeCloseTo(10, 0));
    const direita = el('ul').getBoundingClientRect().right;
    for (const percentual of todos('ul b')) {
      expect(percentual.getBoundingClientRect().right).toBeCloseTo(direita, 0);
      expect(getComputedStyle(percentual).fontWeight).toBe('700');
    }
  });

  it('Suposição: legenda em texto de 14px, com 8px entre o quadrado e o rótulo', async () => {
    await montar();

    expect(getComputedStyle(el('ul')).fontSize).toBe('14px');
    for (const item of todos('ul li')) {
      const quadrado = item.querySelector('.quadrado')!.getBoundingClientRect();
      const rotulo = item.querySelector('.rotulo')!.getBoundingClientRect();
      expect(rotulo.left - quadrado.right).toBeCloseTo(8, 0);
    }
  });

  it('CA-04: com fatias vazias mostra "Sem dados para o período", sem rosca nem legenda', async () => {
    await montar({ fatias: [] });

    expect(el('app-mensagem-estado [role="status"] p').textContent!.trim()).toBe(
      'Sem dados para o período',
    );
    expect(el('app-mensagem-estado mat-icon').textContent!.trim()).toBe('inbox');
    expect(raiz.querySelector('svg, .grafico, ul')).toBeNull();
  });

  it('Estado Vazio: passar a ter fatias desenha a rosca e a legenda', async () => {
    await montar({ fatias: [] });

    fixture.componentInstance.fatias.set(FATIAS);
    fixture.detectChanges();

    await vi.waitFor(() => expect(fatias()).toHaveLength(4));
    expect(raiz.querySelector('app-mensagem-estado')).toBeNull();
    expect(itens()).toHaveLength(4);
  });

  it('Suposição: com todos os percentuais zerados não há fatias, e o centro e a legenda ficam', async () => {
    await montar({ fatias: FATIAS.map((f) => ({ ...f, percentual: 0 })) });

    // Nada pintado em ponto algum do anel.
    for (const volta of [0.5, 10, 25, 40, 50, 60, 75, 90, 99.5]) {
      const atingido = emPonto(volta, 57);
      expect(atingido.tagName === 'path' || atingido.tagName === 'circle', `${volta}%`).toBe(false);
    }
    expect(texto('1.248')).toBeTruthy();
    expect(itens().map((i) => i[1])).toEqual(['0%', '0%', '0%', '0%']);
    expect(raiz.querySelector('app-mensagem-estado')).toBeNull();
  });

  it('Suposição: percentuais que não somam 100 dividem a volta inteira em proporção', async () => {
    await montar({
      fatias: [
        { rotulo: 'Entregue', percentual: 30, cor: 'sucesso' },
        { rotulo: 'Cancelado', percentual: 10, cor: 'erro' },
      ],
    });

    expect(corDe(emPonto(74, 57), 'fill')).toBe(corDaPaleta('--cor-sucesso', 'claro'));
    expect(corDe(emPonto(76, 57), 'fill')).toBe(corDaPaleta('--cor-erro', 'claro'));
    expect(corDe(emPonto(99, 57), 'fill')).toBe(corDaPaleta('--cor-erro', 'claro'));
    expect(itens().map((i) => i[1])).toEqual(['30%', '10%']);
  });

  it('CA-05: quando o tema muda, o gráfico é refeito com as cores do novo tema', async () => {
    await montar();
    expect(corDe(texto('1.248'), 'fill')).toBe(corDaPaleta('--cor-texto', 'claro'));

    await redesenhar(() => TestBed.inject(TemaService).alternar());

    expect(corDe(texto('1.248'), 'fill')).toBe(corDaPaleta('--cor-texto', 'escuro'));
    expect(corDe(texto('pedidos'), 'fill')).toBe(corDaPaleta('--cor-texto-suave', 'escuro'));
    expect(fatias().map((f) => corDe(f, 'fill'))).toEqual(
      TOKENS.map((t) => corDaPaleta(t, 'escuro')),
    );
    const dica = await abrirDica(29, 'Entregue');
    expect(corDe(dica, 'background-color')).toBe(corDaPaleta('--cor-superficie', 'escuro'));
  });

  it.each([
    [29, 'Entregue', 'Entregue: 58%'],
    [97, 'Cancelado', 'Cancelado: 6%'],
  ])('Estado Dica: ponteiro em %s%% da volta mostra "%s"', async (volta, rotulo, esperado) => {
    await montar();

    const dica = await abrirDica(volta, rotulo);

    expect(normalizarTexto(dica.textContent)).toBe(esperado);
  });

  it('Suposição: o rótulo aparece na dica como texto, sem virar HTML', async () => {
    const rotulo = '<img src=x>';
    await montar({ fatias: [{ rotulo, percentual: 100, cor: 'info' }] });

    const dica = await abrirDica(25, rotulo);

    expect(dica.textContent).toBe(`${rotulo}: 100%`);
    expect(dica.querySelector('img')).toBeNull();
  });

  it('Interação: o ponteiro não amplia a fatia e o cursor continua o padrão', async () => {
    await montar();
    const desenho = () => fatias().map((f) => [f.getAttribute('d'), f.getAttribute('fill')]);
    const antes = desenho();
    const superficie = el('.grafico svg').parentElement!;

    await abrirDica(29, 'Entregue');

    expect(desenho()).toEqual(antes);
    expect(getComputedStyle(superficie).cursor).toBe('default');
  });

  it('Interação: clicar não destaca nem remove fatia, e a legenda não é clicável', async () => {
    await montar();
    const desenho = () => fatias().map((f) => [f.getAttribute('d'), f.getAttribute('fill')]);
    const antes = desenho();

    await userEvent.click(grafico(), { position: ponto(29, 57) });
    await userEvent.click(el('ul li'));

    expect(desenho()).toEqual(antes);
    expect(raiz.querySelector('button, a, input, [tabindex]')).toBeNull();
    expect((instancia().getOption() as Record<string, unknown>)['legend']).toBeUndefined();
  });

  it.each([
    [true, false],
    [false, true],
  ])(
    'Interação: com prefers-reduced-motion = %s a animação fica %s',
    async (reduzirMovimento, animacao) => {
      await montar({ reduzirMovimento });

      expect((instancia().getOption() as { animation: boolean }).animation).toBe(animacao);
    },
  );

  it('Responsividade: com 360px de contêiner a legenda fica ao lado da rosca', async () => {
    await montar({ largura: 360 });

    const rosca = grafico().getBoundingClientRect();
    const lista = el('ul').getBoundingClientRect();
    expect(lista.left - rosca.right).toBeCloseTo(20, 0);
    expect(lista.width).toBeCloseTo(360 - 150 - 20, 0);
  });

  it('Responsividade: abaixo de 360px a legenda vai para baixo da rosca, que segue com 150px', async () => {
    await montar({ largura: 359 });

    const rosca = grafico().getBoundingClientRect();
    const lista = el('ul').getBoundingClientRect();
    expect(lista.top - rosca.bottom).toBeCloseTo(20, 0);
    expect(lista.width).toBeCloseTo(359, 0);
    expect([rosca.width, rosca.height]).toEqual([150, 150]);
    const hospedeiro = raiz.getBoundingClientRect();
    expect(rosca.left - hospedeiro.left).toBeCloseTo(hospedeiro.right - rosca.right, 0);
  });

  it('Responsividade: rótulo longo quebra linha sem passar da largura', async () => {
    await montar({
      largura: 360,
      fatias: [{ rotulo: 'Situação'.repeat(10), percentual: 100, cor: 'info' }],
    });

    expect(el('ul').scrollWidth).toBeLessThanOrEqual(el('ul').clientWidth);
    expect(el('.rotulo').getBoundingClientRect().height).toBeGreaterThan(30);
    expect(el('ul b').getBoundingClientRect().right).toBeLessThanOrEqual(
      raiz.getBoundingClientRect().right,
    );
  });

  for (const tema of ['claro', 'escuro'] as const) {
    it(`COR: CA-06 fatias, quadrados, total e rótulos no tema ${tema}`, async () => {
      await montar({ tema });

      const esperadas = TOKENS.map((t) => corDaPaleta(t, tema));
      expect(fatias().map((f) => corDe(f, 'fill'))).toEqual(esperadas);
      expect(todos('.quadrado').map((q) => corDe(q, 'background-color'))).toEqual(esperadas);
      expect(corDe(texto('1.248'), 'fill')).toBe(corDaPaleta('--cor-texto', tema));
      expect(corDe(texto('pedidos'), 'fill')).toBe(corDaPaleta('--cor-texto-suave', tema));
      for (const no of todos('ul .rotulo, ul b')) {
        expect(corDe(no, 'color')).toBe(corDaPaleta('--cor-texto', tema));
      }
      for (const fatia of fatias()) {
        expect(fatia.getAttribute('stroke') ?? 'none').toBe('none');
      }
    });

    it(`COR: Estado Dica, fundo, borda e texto no tema ${tema}`, async () => {
      await montar({ tema });

      const dica = await abrirDica(29, 'Entregue');

      expect(corDe(dica, 'background-color')).toBe(corDaPaleta('--cor-superficie', tema));
      for (const lado of ['top', 'right', 'bottom', 'left']) {
        expect(corDe(dica, `border-${lado}-color`)).toBe(corDaPaleta('--cor-borda', tema));
      }
      expect(getComputedStyle(dica).boxShadow).toBe('none');
      const conteudo = dica.querySelector('span')!;
      expect(corDe(conteudo, 'color')).toBe(corDaPaleta('--cor-texto', tema));
      expect(getComputedStyle(conteudo).fontSize).toBe('11px');
    });
  }
});
