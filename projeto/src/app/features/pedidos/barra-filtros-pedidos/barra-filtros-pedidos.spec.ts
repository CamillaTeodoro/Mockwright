import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import {
  ColunaOpcionalPedido,
  FILTROS_PEDIDOS_PADRAO,
  FiltrosPedidos,
} from '../../../core/modelos';
import { BarraFiltrosPedidos } from './barra-filtros-pedidos';

const TODAS: ColunaOpcionalPedido[] = ['itens', 'pagamento', 'situacao'];

let fixture: ComponentFixture<BarraFiltrosPedidos>;
let raiz: HTMLElement;
let filtrosEmitidos: FiltrosPedidos[];
let colunasEmitidas: ColunaOpcionalPedido[][];

async function criar(
  filtros: FiltrosPedidos = FILTROS_PEDIDOS_PADRAO,
  colunas: ColunaOpcionalPedido[] = TODAS,
): Promise<void> {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  fixture = TestBed.createComponent(BarraFiltrosPedidos);
  fixture.componentRef.setInput('filtros', filtros);
  fixture.componentRef.setInput('colunasVisiveis', colunas);
  filtrosEmitidos = [];
  colunasEmitidas = [];
  fixture.componentInstance.filtrosAlterados.subscribe((v) => filtrosEmitidos.push(v));
  fixture.componentInstance.colunasAlteradas.subscribe((v) => colunasEmitidas.push(v));
  raiz = fixture.nativeElement as HTMLElement;
  await fixture.whenStable();
}

async function definirEntrada(nome: 'filtros' | 'colunasVisiveis', valor: unknown): Promise<void> {
  fixture.componentRef.setInput(nome, valor);
  await fixture.whenStable();
}

const carregador = () => TestbedHarnessEnvironment.loader(fixture);
const busca = () => carregador().getHarness(MatInputHarness);
const selecao = (nome: 'Situação' | 'Período') =>
  carregador().getHarness(MatSelectHarness.with({ selector: `[aria-label="${nome}"]` }));
const escolher = async (nome: 'Situação' | 'Período', opcao: string) =>
  (await selecao(nome)).clickOptions({ text: opcao });

const um = (seletor: string): HTMLElement => {
  const elemento =
    raiz.querySelector<HTMLElement>(seletor) ?? document.querySelector<HTMLElement>(seletor);
  expect(elemento, seletor).not.toBeNull();
  return elemento as HTMLElement;
};
const campoBusca = () => um('input') as HTMLInputElement;
const botao = (nome: string) =>
  page.getByRole('button', { name: nome, exact: true }).element() as HTMLElement;
const caixa = (nome: string) =>
  page.getByRole('checkbox', { name: nome, exact: true }).element() as HTMLInputElement;
const menuAberto = () => document.querySelector('.mat-mdc-menu-panel') !== null;

/** Digitação sem userEvent, para uso com temporizadores falsos. */
function digitar(texto: string): void {
  campoBusca().value = texto;
  campoBusca().dispatchEvent(new Event('input'));
}

function escolherSemEspera(nome: 'Situação' | 'Período', opcao: string): void {
  (page.getByRole('combobox', { name: nome }).element() as HTMLElement).click();
  fixture.detectChanges();
  const alvo = Array.from(document.querySelectorAll<HTMLElement>('mat-option')).find(
    (o) => o.textContent?.trim() === opcao,
  );
  alvo?.click();
  fixture.detectChanges();
}

const falsos = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });

async function abrirColunas(): Promise<void> {
  await userEvent.click(botao('Configurar colunas'));
  await fixture.whenStable();
}

afterEach(async () => {
  vi.useRealTimers();
  fixture.destroy();
  definirTema('claro');
  await userEvent.unhover(document.body);
});

describe('BarraFiltrosPedidos', () => {
  it('CA-01: com os filtros padrão, busca vazia, todas as situações e últimos 30 dias', async () => {
    await criar();
    expect(await (await busca()).getValue()).toBe('');
    expect(await (await selecao('Situação')).getValueText()).toBe('Todas as situações');
    expect(await (await selecao('Período')).getValueText()).toBe('Últimos 30 dias');
    expect(filtrosEmitidos).toEqual([]);
  });

  it('CA-02: a busca só é emitida 300 ms depois da última tecla, uma única vez', async () => {
    await criar();
    falsos();
    for (const parcial of ['b', 'be', 'bel', 'bela']) {
      digitar(parcial);
      vi.advanceTimersByTime(200);
    }
    vi.advanceTimersByTime(99);
    expect(filtrosEmitidos).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(filtrosEmitidos).toEqual([{ ...FILTROS_PEDIDOS_PADRAO, busca: 'bela' }]);
    vi.advanceTimersByTime(1000);
    expect(filtrosEmitidos.length).toBe(1);
  });

  it('Saídas: a busca é emitida sem espaços nas pontas e o campo mantém o que foi digitado', async () => {
    await criar();
    falsos();
    digitar('  bela ');
    vi.advanceTimersByTime(300);
    expect(filtrosEmitidos).toEqual([{ ...FILTROS_PEDIDOS_PADRAO, busca: 'bela' }]);
    fixture.componentRef.setInput('filtros', filtrosEmitidos[0]);
    fixture.detectChanges();
    expect(campoBusca().value).toBe('  bela ');
  });

  it('Saídas: a busca só é emitida se o texto mudou', async () => {
    await criar({ ...FILTROS_PEDIDOS_PADRAO, busca: 'bela' });
    falsos();
    digitar('bela ');
    vi.advanceTimersByTime(300);
    digitar('belas');
    digitar('bela');
    vi.advanceTimersByTime(300);
    expect(filtrosEmitidos).toEqual([]);
    digitar('');
    vi.advanceTimersByTime(300);
    expect(filtrosEmitidos).toEqual([FILTROS_PEDIDOS_PADRAO]);
    digitar('bela');
    vi.advanceTimersByTime(300);
    expect(filtrosEmitidos.length).toBe(2);
  });

  it('Interação: cada nome acessível identifica a seleção com as opções correspondentes', async () => {
    await criar({ busca: '', situacao: 'cancelado', periodo: 'este-ano' });
    await expect
      .element(page.getByRole('combobox', { name: 'Situação' }))
      .toHaveTextContent('Cancelado');
    await expect
      .element(page.getByRole('combobox', { name: 'Período' }))
      .toHaveTextContent('Este ano');
  });

  it('Saídas: busca recebida com espaços nas pontas não conta como mudança', async () => {
    await criar({ ...FILTROS_PEDIDOS_PADRAO, busca: ' bela ' });
    expect(campoBusca().value).toBe(' bela ');
    falsos();
    digitar(' bela  ');
    vi.advanceTimersByTime(300);
    expect(filtrosEmitidos).toEqual([]);
    digitar(' belas ');
    vi.advanceTimersByTime(300);
    expect(filtrosEmitidos).toEqual([{ ...FILTROS_PEDIDOS_PADRAO, busca: 'belas' }]);
  });

  it('CA-03: escolher "Entregue" emite imediatamente', async () => {
    await criar();
    falsos();
    escolherSemEspera('Situação', 'Entregue');
    expect(filtrosEmitidos).toEqual([{ ...FILTROS_PEDIDOS_PADRAO, situacao: 'entregue' }]);
  });

  it('CA-04: escolher "Últimos 7 dias" emite o período', async () => {
    await criar();
    await escolher('Período', 'Últimos 7 dias');
    expect(filtrosEmitidos).toEqual([{ ...FILTROS_PEDIDOS_PADRAO, periodo: '7-dias' }]);
  });

  it('Estados: as seleções oferecem as opções da spec e emitem cada valor', async () => {
    await criar();
    const situacao = await selecao('Situação');
    await situacao.open();
    expect(await Promise.all((await situacao.getOptions()).map((o) => o.getText()))).toEqual([
      'Todas as situações',
      'Em separação',
      'Em transporte',
      'Entregue',
      'Cancelado',
    ]);
    await situacao.close();
    const periodo = await selecao('Período');
    await periodo.open();
    expect(await Promise.all((await periodo.getOptions()).map((o) => o.getText()))).toEqual([
      'Últimos 30 dias',
      'Últimos 7 dias',
      'Este ano',
    ]);
    await periodo.close();

    await escolher('Situação', 'Em separação');
    await escolher('Situação', 'Em transporte');
    await escolher('Situação', 'Cancelado');
    await escolher('Situação', 'Todas as situações');
    await escolher('Período', 'Este ano');
    expect(filtrosEmitidos.map((f) => f.situacao)).toEqual([
      'em-separacao',
      'em-transporte',
      'cancelado',
      'todas',
      'todas',
    ]);
    expect(filtrosEmitidos.at(-1)?.periodo).toBe('este-ano');
  });

  it('Suposições: escolher a opção já selecionada não emite', async () => {
    await criar();
    await escolher('Situação', 'Todas as situações');
    await escolher('Período', 'Últimos 30 dias');
    expect(filtrosEmitidos).toEqual([]);
  });

  it('CA-05: "Limpar filtros" emite os valores padrão e restaura os campos', async () => {
    await criar({ busca: 'bela', situacao: 'entregue', periodo: '7-dias' });
    await (
      await carregador().getHarness(MatButtonHarness.with({ text: 'Limpar filtros' }))
    ).click();
    expect(filtrosEmitidos).toEqual([FILTROS_PEDIDOS_PADRAO]);
    expect(filtrosEmitidos[0]).not.toBe(FILTROS_PEDIDOS_PADRAO);
    expect(await (await busca()).getValue()).toBe('');
    expect(await (await selecao('Situação')).getValueText()).toBe('Todas as situações');
    expect(await (await selecao('Período')).getValueText()).toBe('Últimos 30 dias');
  });

  it('Estados: "Limpar filtros" fica habilitado e emite mesmo com os filtros padrão', async () => {
    await criar();
    const limpar = await carregador().getHarness(MatButtonHarness.with({ text: 'Limpar filtros' }));
    expect(await limpar.isDisabled()).toBe(false);
    await limpar.click();
    expect(filtrosEmitidos).toEqual([FILTROS_PEDIDOS_PADRAO]);
  });

  it('CA-09: escolher a situação antes de 300 ms gera uma única emissão com a busca', async () => {
    await criar();
    falsos();
    digitar('bela');
    vi.advanceTimersByTime(100);
    escolherSemEspera('Situação', 'Entregue');
    vi.advanceTimersByTime(1000);
    expect(filtrosEmitidos).toEqual([{ busca: 'bela', situacao: 'entregue', periodo: '30-dias' }]);
  });

  it('CA-09: escolher o período antes de 300 ms gera uma única emissão com a busca', async () => {
    await criar();
    falsos();
    digitar('bela');
    escolherSemEspera('Período', 'Este ano');
    vi.advanceTimersByTime(1000);
    expect(filtrosEmitidos).toEqual([{ busca: 'bela', situacao: 'todas', periodo: 'este-ano' }]);
  });

  it('CA-09: "Limpar filtros" antes de 300 ms gera uma única emissão padrão', async () => {
    await criar();
    falsos();
    digitar('bela');
    botao('Limpar filtros').click();
    vi.advanceTimersByTime(1000);
    expect(filtrosEmitidos).toEqual([FILTROS_PEDIDOS_PADRAO]);
    expect(campoBusca().value).toBe('');
  });

  it('CA-06: desmarcar "Pagamento" emite as demais colunas e o menu continua aberto', async () => {
    await criar();
    const menu = await carregador().getHarness(MatMenuHarness);
    await menu.open();
    const documento = TestbedHarnessEnvironment.documentRootLoader(fixture);
    const pagamento = await documento.getHarness(MatCheckboxHarness.with({ label: 'Pagamento' }));
    await pagamento.uncheck();
    expect(colunasEmitidas).toEqual([['itens', 'situacao']]);
    expect(await menu.isOpen()).toBe(true);
  });

  it('CA-06: clicar no rótulo da caixa também mantém o menu aberto', async () => {
    await criar();
    await abrirColunas();
    await userEvent.click(page.getByText('Pagamento', { exact: true }));
    await fixture.whenStable();
    expect(colunasEmitidas).toEqual([['itens', 'situacao']]);
    expect(menuAberto()).toBe(true);
  });

  it('Estados: o menu tem 3 caixas marcadas conforme colunasVisiveis', async () => {
    await criar(FILTROS_PEDIDOS_PADRAO, ['pagamento']);
    await abrirColunas();
    const documento = TestbedHarnessEnvironment.documentRootLoader(fixture);
    const caixas = await documento.getAllHarnesses(MatCheckboxHarness);
    expect(await Promise.all(caixas.map((c) => c.getLabelText()))).toEqual([
      'Itens',
      'Pagamento',
      'Situação',
    ]);
    expect(await Promise.all(caixas.map((c) => c.isChecked()))).toEqual([false, true, false]);
    await definirEntrada('colunasVisiveis', ['itens', 'situacao']);
    expect(await Promise.all(caixas.map((c) => c.isChecked()))).toEqual([true, false, true]);
    expect(colunasEmitidas).toEqual([]);
  });

  it('Suposições: colunas emitidas em ordem fixa, acumulando marcações e sem valores estranhos', async () => {
    await criar(FILTROS_PEDIDOS_PADRAO, ['situacao', 'outra' as ColunaOpcionalPedido]);
    await abrirColunas();
    await userEvent.click(caixa('Itens'));
    await userEvent.click(caixa('Pagamento'));
    await userEvent.click(caixa('Situação'));
    expect(colunasEmitidas).toEqual([['itens', 'situacao'], TODAS, ['itens', 'pagamento']]);
  });

  it('CA-07: nova entrada filtros atualiza os campos sem emitir', async () => {
    await criar();
    falsos();
    fixture.componentRef.setInput('filtros', {
      busca: '10482',
      situacao: 'cancelado',
      periodo: 'este-ano',
    });
    fixture.detectChanges();
    vi.advanceTimersByTime(1000);
    expect(campoBusca().value).toBe('10482');
    expect(raiz.textContent).toContain('Cancelado');
    expect(raiz.textContent).toContain('Este ano');
    expect(filtrosEmitidos).toEqual([]);
  });

  it('Suposições: entrada com outra busca substitui o texto pendente e cancela a espera', async () => {
    await criar();
    falsos();
    digitar('bela');
    fixture.componentRef.setInput('filtros', { ...FILTROS_PEDIDOS_PADRAO, busca: '10482' });
    fixture.detectChanges();
    vi.advanceTimersByTime(1000);
    expect(campoBusca().value).toBe('10482');
    expect(filtrosEmitidos).toEqual([]);
  });

  it('Suposições: a espera pendente é descartada ao destruir o componente', async () => {
    await criar();
    falsos();
    digitar('bela');
    fixture.destroy();
    vi.advanceTimersByTime(1000);
    expect(filtrosEmitidos).toEqual([]);
  });

  it('Interação: contêiner de busca e controles com nomes acessíveis', async () => {
    await criar();
    await expect
      .element(page.getByRole('search', { name: 'Filtros de pedidos' }))
      .toBeInTheDocument();
    await expect
      .element(page.getByRole('searchbox', { name: 'Buscar pedidos' }))
      .toHaveAttribute('placeholder', 'Buscar por número ou cliente');
    await expect.element(page.getByRole('combobox', { name: 'Situação' })).toBeInTheDocument();
    await expect.element(page.getByRole('combobox', { name: 'Período' })).toBeInTheDocument();
    expect(botao('Configurar colunas').textContent?.trim()).toBe('view_column');
  });

  it('Interação: a ordem de foco segue a ordem visual', async () => {
    await criar();
    const esperado = [
      campoBusca(),
      ...Array.from(raiz.querySelectorAll('mat-select')),
      botao('Limpar filtros'),
      botao('Configurar colunas'),
    ];
    for (const elemento of esperado) {
      await userEvent.tab();
      expect(document.activeElement).toBe(elemento);
    }
  });

  it('Interação: menu de colunas operável por teclado e fechado com Esc', async () => {
    await criar();
    botao('Configurar colunas').focus();
    await userEvent.keyboard('{Enter}');
    await fixture.whenStable();
    await expect.poll(() => document.activeElement).toBe(caixa('Itens'));
    await userEvent.tab();
    expect(document.activeElement).toBe(caixa('Pagamento'));
    await userEvent.keyboard(' ');
    expect(colunasEmitidas).toEqual([['itens', 'situacao']]);
    await userEvent.tab();
    expect(document.activeElement).toBe(caixa('Situação'));
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(caixa('Pagamento'));
    expect(menuAberto()).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect.poll(menuAberto).toBe(false);
    expect(document.activeElement).toBe(botao('Configurar colunas'));
  });

  it.each([
    ['depois da última', 'Situação', false],
    ['antes da primeira', 'Itens', true],
  ])('Suposições: Tab %s caixa fecha o menu sem perder o foco', async (_descricao, nome, shift) => {
    await criar();
    // Vizinho depois da barra, como o conteúdo seguinte da tela.
    const seguinte = document.body.appendChild(document.createElement('button'));
    try {
      await abrirColunas();
      await expect.poll(() => document.activeElement).toBe(caixa('Itens'));
      caixa(nome).focus();
      await userEvent.tab({ shift });
      await expect.poll(menuAberto).toBe(false);
      expect(document.activeElement).toBe(shift ? botao('Limpar filtros') : seguinte);
    } finally {
      seguinte.remove();
    }
  });

  it('Estados: faixa com espaçamentos, ordem, larguras e campo de busca sem pílula', async () => {
    await criar();
    const barra = getComputedStyle(um('.barra'));
    expect(barra.padding).toBe('14px 18px');
    expect(barra.columnGap).toBe('10px');
    expect(barra.rowGap).toBe('10px');
    expect(barra.flexWrap).toBe('wrap');
    expect(barra.borderBottomWidth).toBe('1px');

    const emOrdem = [
      campoBusca(),
      ...Array.from(raiz.querySelectorAll<HTMLElement>('mat-select')),
      botao('Limpar filtros'),
      um('.colunas-texto'),
      botao('Configurar colunas'),
    ].map((e) => e.getBoundingClientRect().left);
    expect(emOrdem).toEqual([...emOrdem].sort((a, b) => a - b));
    expect(botao('Configurar colunas').getBoundingClientRect().right).toBeCloseTo(
      um('.barra').getBoundingClientRect().right - 18,
      0,
    );

    const campo = um('mat-form-field.busca');
    expect(campo.getBoundingClientRect().width).toBe(240);
    expect(campo.getBoundingClientRect().height).toBe(36);
    expect(getComputedStyle(campo).borderRadius).toBe('6px');
    expect(getComputedStyle(um('.busca .mdc-notched-outline__leading')).borderTopLeftRadius).toBe(
      '6px',
    );
  });

  it('Estados: o texto das seleções cabe sem cortes', async () => {
    await criar();
    for (const [situacao, periodo] of [
      ['Todas as situações', 'Últimos 30 dias'],
      ['Em transporte', 'Últimos 7 dias'],
    ]) {
      await escolher('Situação', situacao);
      await escolher('Período', periodo);
      const textos = raiz.querySelectorAll<HTMLElement>('.mat-mdc-select-min-line');
      expect(textos.length).toBe(2);
      for (const texto of textos) {
        expect(texto.scrollWidth).toBeLessThanOrEqual(texto.clientWidth);
      }
    }
  });

  it.each([
    [760, true],
    [761, false],
  ])('Responsividade: com %i px, a busca ocupa a largura toda? %s', async (largura, inteira) => {
    await page.viewport(largura, 800);
    try {
      await criar();
      const util = um('.barra').getBoundingClientRect().width - 36;
      const medida = um('mat-form-field.busca').getBoundingClientRect().width;
      expect(medida).toBe(inteira ? util : 240);
    } finally {
      await page.viewport(1280, 800);
    }
  });

  it('Responsividade: os elementos quebram linha sem estourar a faixa', async () => {
    await page.viewport(375, 800);
    try {
      await criar();
      const barra = um('.barra').getBoundingClientRect();
      const topos = new Set<number>();
      for (const filho of um('.barra').children) {
        const caixaFilho = filho.getBoundingClientRect();
        topos.add(Math.round(caixaFilho.top));
        expect(caixaFilho.right).toBeLessThanOrEqual(barra.right);
      }
      expect(topos.size).toBeGreaterThan(1);
    } finally {
      await page.viewport(1280, 800);
    }
  });
});

describe.each<TemaDeTeste>(['claro', 'escuro'])('BarraFiltrosPedidos no tema %s', (tema) => {
  const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
  const semCor = 'rgba(0, 0, 0, 0)';
  const partesDaBorda = () =>
    Array.from(
      raiz.querySelectorAll('.mdc-notched-outline__leading, .mdc-notched-outline__trailing'),
    );
  const camada = (alvo: HTMLElement) =>
    getComputedStyle(alvo.querySelector('.mat-mdc-button-persistent-ripple')!, '::before').opacity;

  const textoDaOpcao = (alvo: Element) => alvo.querySelector('.mdc-list-item__primary-text')!;

  beforeEach(async () => {
    definirTema(tema);
    await criar();
  });

  it('COR: CA-08 borda dos campos, texto "Colunas" e botão "Limpar filtros"', () => {
    expect(partesDaBorda().length).toBe(6);
    for (const parte of partesDaBorda()) {
      expect(corDe(parte, 'border-top-color')).toBe(cor('--cor-borda'));
    }
    expect(corDe(um('.colunas-texto'), 'color')).toBe(cor('--cor-texto-suave'));
    expect(corDe(botao('Limpar filtros'), 'color')).toBe(cor('--cor-primaria-texto'));
    expect(corDe(botao('Limpar filtros'), 'background-color')).toBe(semCor);
  });

  it('COR: faixa, textos dos campos e botão de colunas em repouso', async () => {
    expect(corDe(um('.barra'), 'border-bottom-color')).toBe(cor('--cor-borda'));
    expect(corDe(campoBusca(), 'color')).toBe(cor('--cor-texto'));
    expect(corDe(campoBusca(), 'color', '::placeholder')).toBe(cor('--cor-texto-suave'));
    expect(corDe(um('mat-form-field.busca'), 'background-color')).toBe(semCor);
    expect(raiz.querySelectorAll('.mat-mdc-select-value-text').length).toBe(2);
    for (const texto of raiz.querySelectorAll('.mat-mdc-select-value-text')) {
      expect(corDe(texto, 'color')).toBe(cor('--cor-texto'));
    }
    expect(raiz.querySelectorAll('.mat-mdc-select-arrow').length).toBe(2);
    for (const seta of raiz.querySelectorAll('.mat-mdc-select-arrow')) {
      expect(corDe(seta, 'color')).toBe(cor('--cor-texto'));
    }
    expect(corDe(um('mat-icon'), 'color')).toBe(cor('--cor-texto'));
    expect(corDe(botao('Configurar colunas'), 'background-color')).toBe(semCor);
  });

  it('COR: hover dos botões, sem camada de estado', async () => {
    await userEvent.hover(botao('Limpar filtros'));
    expect(corDe(botao('Limpar filtros'), 'color')).toBe(cor('--cor-primaria-texto'));
    expect(corDe(botao('Limpar filtros'), 'background-color')).toBe(semCor);
    expect(camada(botao('Limpar filtros'))).toBe('0');

    const colunas = botao('Configurar colunas');
    await userEvent.hover(colunas);
    expect(corDe(colunas, 'background-color')).toBe(cor('--cor-fundo'));
    expect(corDe(colunas, 'border-top-color')).toBe(cor('--cor-borda'));
    expect(camada(colunas)).toBe('0');
  });

  it('COR: hover dos campos mantém a borda, e o das caixas não mostra camada de estado', async () => {
    for (const campo of raiz.querySelectorAll<HTMLElement>('mat-form-field')) {
      await userEvent.hover(campo);
      expect(corDe(campo.querySelector('.mdc-notched-outline__leading')!, 'border-top-color')).toBe(
        cor('--cor-borda'),
      );
    }

    await abrirColunas();
    await userEvent.hover(caixa('Itens'));
    const camadaCaixa = caixa('Itens').parentElement!.querySelector('.mdc-checkbox__ripple')!;
    expect(getComputedStyle(camadaCaixa).opacity).toBe('0');
  });

  it('COR: foco por teclado nos campos e nos botões', async () => {
    const campos = Array.from(raiz.querySelectorAll<HTMLElement>('mat-form-field'));
    for (const campo of campos) {
      await userEvent.tab();
      expect(corDe(campo, 'outline-color')).toBe(cor('--cor-primaria-clara'));
      expect(getComputedStyle(campo).outlineStyle).toBe('solid');
      expect(getComputedStyle(campo).outlineWidth).toBe('2px');
      expect(corDe(campo.querySelector('.mdc-notched-outline__leading')!, 'border-top-color')).toBe(
        cor('--cor-primaria-texto'),
      );
    }
    for (const nome of ['Limpar filtros', 'Configurar colunas']) {
      await userEvent.tab();
      expect(document.activeElement).toBe(botao(nome));
      expect(corDe(botao(nome), 'outline-color')).toBe(cor('--cor-foco'));
      expect(getComputedStyle(botao(nome)).outlineStyle).toBe('solid');
      expect(getComputedStyle(botao(nome)).outlineWidth).toBe('2px');
      expect(camada(botao(nome))).toBe('0');
    }
  });

  it('COR: painel da seleção em repouso', async () => {
    await (await selecao('Situação')).open();
    const marcada = um('mat-option[aria-selected="true"]');
    const livre = um('mat-option[aria-selected="false"]');
    expect(corDe(marcada, 'background-color')).toBe(cor('--cor-primaria'));
    expect(corDe(textoDaOpcao(marcada), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    expect(corDe(textoDaOpcao(livre), 'color')).toBe(cor('--cor-texto'));
    const sinal = marcada.querySelector('.mat-pseudo-checkbox')!;
    expect(corDe(sinal, 'border-bottom-color', '::after')).toBe(cor('--cor-texto-sobre-primaria'));
    const painel = um('.mat-mdc-select-panel');
    expect(corDe(painel, 'background-color')).toBe(cor('--cor-superficie'));
    expect(corDe(painel, 'border-top-color')).toBe(cor('--cor-borda'));
    expect(getComputedStyle(painel).borderTopStyle).toBe('solid');
    await (await selecao('Situação')).close();
  });

  it('COR: opções do painel em hover', async () => {
    await (await selecao('Situação')).open();
    const livre = um('mat-option[aria-selected="false"]');
    await userEvent.hover(livre);
    expect(corDe(livre, 'background-color')).toBe(cor('--cor-superficie-suave'));
    expect(corDe(textoDaOpcao(livre), 'color')).toBe(cor('--cor-texto'));

    const marcada = um('mat-option[aria-selected="true"]');
    await userEvent.hover(marcada);
    expect(corDe(marcada, 'background-color')).toBe(cor('--cor-primaria'));
    expect(corDe(textoDaOpcao(marcada), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    await (await selecao('Situação')).close();
  });

  it('COR: opções do painel ativas por teclado', async () => {
    (page.getByRole('combobox', { name: 'Situação' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    await fixture.whenStable();
    const marcada = um('mat-option[aria-selected="true"]');
    await expect.poll(() => marcada.classList.contains('mat-mdc-option-active')).toBe(true);
    expect(corDe(marcada, 'background-color')).toBe(cor('--cor-primaria'));
    expect(corDe(textoDaOpcao(marcada), 'color')).toBe(cor('--cor-texto-sobre-primaria'));

    await userEvent.keyboard('{ArrowDown}');
    await fixture.whenStable();
    const ativa = um('mat-option.mat-mdc-option-active');
    expect(ativa.textContent?.trim()).toBe('Em separação');
    expect(corDe(ativa, 'background-color')).toBe(cor('--cor-superficie-suave'));
    expect(corDe(textoDaOpcao(ativa), 'color')).toBe(cor('--cor-texto'));
    await userEvent.keyboard('{Escape}');
  });

  it('COR: menu de colunas e caixas', async () => {
    await definirEntrada('colunasVisiveis', ['itens']);
    await abrirColunas();
    const painel = um('.mat-mdc-menu-panel');
    expect(corDe(painel, 'background-color')).toBe(cor('--cor-superficie'));
    expect(corDe(painel, 'border-top-color')).toBe(cor('--cor-borda'));
    const [marcada, livre] = Array.from(document.querySelectorAll('.caixas mat-checkbox'));
    const marcado = cor(tema === 'claro' ? '--cor-primaria' : '--cor-primaria-texto');
    const fundo = (c: Element) => c.querySelector('.mdc-checkbox__background')!;
    expect(corDe(fundo(marcada), 'background-color')).toBe(marcado);
    expect(corDe(marcada.querySelector('.mdc-checkbox__checkmark')!, 'color')).toBe(
      cor(tema === 'claro' ? '--cor-texto-sobre-primaria' : '--cor-texto-sobre-destaque'),
    );
    expect(corDe(fundo(livre), 'border-top-color')).toBe(cor('--cor-borda'));
    expect(corDe(livre.querySelector('label')!, 'color')).toBe(cor('--cor-texto'));
    await expect.poll(() => document.activeElement).toBe(caixa('Itens'));
    await userEvent.tab();
    expect(corDe(livre, 'outline-color')).toBe(cor('--cor-foco'));
    expect(getComputedStyle(livre).outlineStyle).toBe('solid');
    expect(getComputedStyle(livre).outlineWidth).toBe('2px');
  });
});
