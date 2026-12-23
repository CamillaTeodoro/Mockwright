import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatIconHarness } from '@angular/material/icon/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { Indicador } from './indicador';

const FATURAMENTO = {
  rotulo: 'Faturamento do mês',
  valor: 'R$ 184.320',
  icone: 'bar_chart',
  variacaoTexto: '12,4%',
  variacaoDirecao: 'sobe',
  variacaoAvaliacao: 'boa',
  variacaoComplemento: 'em relação a novembro',
};

async function criar(entradas: Partial<Record<keyof typeof FATURAMENTO | 'tom', string>> = {}) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(Indicador);
  for (const [nome, valor] of Object.entries({ ...FATURAMENTO, ...entradas })) {
    fixture.componentRef.setInput(nome, valor);
  }
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const definir = async (nome: string, valor: string) => {
    fixture.componentRef.setInput(nome, valor);
    await fixture.whenStable();
  };
  return { fixture, raiz, loader, definir };
}

/** Elemento que exibe o texto. */
const texto = (conteudo: string | RegExp) =>
  page.getByText(conteudo, { exact: true }).element() as HTMLElement;
const linhaVisivel = () => texto('em relação a novembro').parentElement as HTMLElement;
const caixa = (elemento: Element) => elemento.getBoundingClientRect();

describe('Indicador', () => {
  it('CA-01: mostra rótulo, valor, seta, variação e complemento', async () => {
    const { loader } = await criar();

    const cartao = await loader.getHarness(MatCardHarness);
    const conteudo = await cartao.getText();
    for (const trecho of ['Faturamento do mês', 'R$ 184.320', '▲', '12,4%']) {
      expect(conteudo).toContain(trecho);
    }
    await expect.element(texto('Faturamento do mês')).toBeVisible();
    await expect.element(texto('R$ 184.320')).toBeVisible();
    await expect.element(linhaVisivel()).toBeVisible();
    await expect.element(texto('em relação a novembro')).toBeVisible();
    expect(linhaVisivel().textContent?.replace(/\s+/g, ' ')).toBe('▲ 12,4% em relação a novembro');
  });

  it('CA-01: mostra o ícone recebido e acompanha a troca das entradas', async () => {
    const { loader, definir } = await criar();
    const icone = await loader.getHarness(MatIconHarness);
    expect(await icone.getName()).toBe('bar_chart');

    await definir('icone', 'warning');
    await definir('rotulo', 'Produtos em falta');
    await definir('valor', '17');
    await definir('variacaoTexto', '5 itens');
    await definir('variacaoComplemento', 'desde a semana passada');

    expect(await icone.getName()).toBe('warning');
    await expect.element(page.getByText('Produtos em falta')).toBeVisible();
    await expect.element(page.getByText('17', { exact: true })).toBeVisible();
    await expect
      .element(page.getByText('aumento de 5 itens desde a semana passada'))
      .toBeInTheDocument();
  });

  it('CA-02: a direção "desce" mostra a seta para baixo', async () => {
    await criar({ variacaoDirecao: 'desce' });

    expect(linhaVisivel().textContent).toContain('▼');
    expect(linhaVisivel().textContent).not.toContain('▲');
  });

  it('CA-03: subida avaliada como ruim mantém a seta para cima na cor de erro', async () => {
    await criar({ variacaoDirecao: 'sobe', variacaoAvaliacao: 'ruim' });

    expect(linhaVisivel().textContent).toContain('▲');
    expect(corDe(linhaVisivel(), 'color')).toBe(corDaPaleta('--cor-erro-texto', 'claro'));
  });

  it('CA-04: o leitor de tela ouve "aumento de" ou "queda de" no lugar da seta', async () => {
    const { definir } = await criar();
    const leitor = () => texto(/^(aumento|queda) de /);

    expect(leitor().textContent).toBe('aumento de 12,4% em relação a novembro');
    expect(leitor().closest('[aria-hidden="true"]')).toBeNull();
    // Texto só para leitor de tela: não ocupa espaço visível.
    expect(caixa(leitor()).width).toBeLessThanOrEqual(1);
    expect(caixa(leitor()).height).toBeLessThanOrEqual(1);
    expect(linhaVisivel().getAttribute('aria-hidden')).toBe('true');

    await definir('variacaoDirecao', 'desce');
    await definir('variacaoTexto', '3,8%');
    expect(leitor().textContent).toBe('queda de 3,8% em relação a novembro');
  });

  it('Interação: o ícone é oculto ao leitor de tela e o cartão não recebe foco', async () => {
    const { raiz } = await criar();
    const antes = document.createElement('button');
    document.body.prepend(antes);
    antes.focus();

    await userEvent.tab();
    expect(raiz.contains(document.activeElement)).toBe(false);
    expect(page.getByText('bar_chart').element().getAttribute('aria-hidden')).toBe('true');
    expect(page.getByRole('button').elements()).toEqual([antes]);
    antes.remove();
  });

  it('Estado padrão: cartão, linha do rótulo e quadrado do ícone', async () => {
    const { raiz } = await criar();
    const cartao = getComputedStyle(raiz.querySelector('mat-card') as HTMLElement);
    const icone = texto('bar_chart');
    const quadro = icone.parentElement as HTMLElement;
    const rotulo = texto('Faturamento do mês');

    expect(cartao.padding).toBe('16px 18px');
    expect(cartao.borderRadius).toBe('10px');
    expect(cartao.borderTopWidth).toBe('1px');
    expect(caixa(quadro).width).toBe(28);
    expect(caixa(quadro).height).toBe(28);
    expect(getComputedStyle(quadro).borderRadius).toBe('8px');
    // Canto recortado de fato: o ponto do canto não pertence ao quadrado.
    const { left, top, width } = caixa(quadro);
    expect(document.elementFromPoint(left + 1, top + 1)).not.toBe(quadro);
    expect(document.elementFromPoint(left + width / 2, top + 1)).toBe(quadro);
    expect(caixa(icone).width).toBe(14);
    expect(caixa(icone).height).toBe(14);
    expect(getComputedStyle(icone).fontSize).toBe('14px');
    expect(getComputedStyle(icone).fontFamily).toContain('Material Symbols Outlined');
    expect(getComputedStyle(rotulo).fontSize).toBe('12px');
    expect(caixa(rotulo).left - caixa(quadro).right).toBeCloseTo(8, 0);
  });

  it('Estado padrão: tipografia e margens do valor e da variação', async () => {
    await criar();
    const valor = getComputedStyle(texto('R$ 184.320'));
    const variacao = getComputedStyle(linhaVisivel());
    const complemento = getComputedStyle(texto('em relação a novembro'));

    expect(valor.fontSize).toBe('26px');
    expect(valor.fontWeight).toBe('700');
    expect(valor.margin).toBe('10px 0px 4px');
    expect(valor.letterSpacing).toBe('-0.5px');
    expect(variacao.fontSize).toBe('12px');
    expect(variacao.fontWeight).toBe('600');
    expect(complemento.fontWeight).toBe('400');
  });

  it('Responsividade: ocupa a célula da grade e quebra textos longos', async () => {
    const longo = 'Faturamentoacumuladodotrimestreconsolidado';
    const { raiz } = await criar({
      rotulo: longo,
      valor: 'R$ 999.999.999.999,99',
      variacaoComplemento: 'em relação ao mesmo período do ano anterior',
    });
    raiz.style.width = '140px';
    raiz.style.height = '600px';
    const cartao = raiz.querySelector('mat-card') as HTMLElement;

    expect(caixa(cartao).width).toBe(140);
    expect(caixa(cartao).height).toBe(600);
    expect(cartao.scrollWidth).toBeLessThanOrEqual(cartao.clientWidth);
    expect(caixa(texto(longo)).height).toBeGreaterThan(20);
    expect(caixa(texto('R$ 999.999.999.999,99')).height).toBeGreaterThan(40);
    expect(caixa(texto(longo).previousElementSibling as Element).width).toBe(28);
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    beforeEach(() => definirTema(tema));
    afterEach(() => definirTema('claro'));

    it('COR: CA-05 cartão, rótulo, valor e complemento', async () => {
      const { raiz } = await criar();
      const cartao = raiz.querySelector('mat-card') as HTMLElement;

      expect(corDe(cartao, 'background-color')).toBe(corDaPaleta('--cor-superficie', tema));
      for (const lado of ['top', 'right', 'bottom', 'left']) {
        expect(corDe(cartao, `border-${lado}-color`)).toBe(corDaPaleta('--cor-borda', tema));
      }
      expect(corDe(texto('Faturamento do mês'), 'color')).toBe(
        corDaPaleta('--cor-texto-suave', tema),
      );
      expect(corDe(texto('R$ 184.320'), 'color')).toBe(corDaPaleta('--cor-texto', tema));
      expect(corDe(texto('em relação a novembro'), 'color')).toBe(
        corDaPaleta('--cor-texto-suave', tema),
      );
    });

    it('COR: Estado padrão: sombra do cartão', async () => {
      const { raiz } = await criar();
      const sombra = getComputedStyle(raiz.querySelector('mat-card') as HTMLElement).boxShadow;
      const esperada =
        tema === 'claro'
          ? 'rgba(30, 42, 42, 0.06) 0px 1px 2px 0px, rgba(30, 42, 42, 0.05) 0px 4px 12px 0px'
          : 'rgba(0, 0, 0, 0.3) 0px 1px 2px 0px, rgba(0, 0, 0, 0.25) 0px 4px 12px 0px';

      expect(sombra).toBe(esperada);
    });

    it.each([
      ['padrão', undefined, '--cor-primaria-clara', '--cor-primaria-texto'],
      ['erro', 'erro', '--cor-erro-fundo', '--cor-erro-texto'],
    ] as const)('COR: CA-05 ícone %s', async (_, tom, fundo, cor) => {
      await criar(tom ? { tom } : {});
      const icone = texto('bar_chart');

      expect(corDe(icone, 'color')).toBe(corDaPaleta(cor, tema));
      expect(corDe(icone.parentElement as Element, 'background-color')).toBe(
        corDaPaleta(fundo, tema),
      );
    });

    it.each([
      ['boa', '--cor-sucesso-texto'],
      ['ruim', '--cor-erro-texto'],
    ] as const)('COR: CA-05 variação %s, nas duas direções', async (avaliacao, cor) => {
      const { definir } = await criar({ variacaoAvaliacao: avaliacao });

      for (const direcao of ['sobe', 'desce']) {
        await definir('variacaoDirecao', direcao);
        // A seta e o número são texto direto da linha: herdam a cor dela.
        expect(corDe(linhaVisivel(), 'color')).toBe(corDaPaleta(cor, tema));
      }
    });
  });
});
