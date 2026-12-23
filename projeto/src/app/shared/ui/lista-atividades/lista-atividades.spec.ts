import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatListHarness } from '@angular/material/list/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { TokenCor } from '../../../../testing/paleta';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { Atividade, Tom } from '../../../core/modelos';
import { ListaAtividades } from './lista-atividades';

const ATIVIDADES: Atividade[] = [
  {
    id: '1',
    titulo: 'Pedido #10480 entregue',
    detalhe: 'Empório Serra Azul · há 2 horas',
    tom: 'sucesso',
  },
  {
    id: '2',
    titulo: 'Estoque baixo: leite integral 1 L',
    detalhe: '36 unidades restantes · há 3 horas',
    tom: 'alerta',
  },
  {
    id: '3',
    titulo: 'Carlos Meireles atualizou 14 preços',
    detalhe: 'Categoria Bebidas · ontem',
    tom: 'info',
  },
  {
    id: '4',
    titulo: 'Pedido #10479 cancelado',
    detalhe: 'Restaurante Quintal · ontem',
    tom: 'erro',
  },
];

const COR_DO_PONTO: [Tom, TokenCor][] = [
  ['sucesso', '--cor-sucesso'],
  ['alerta', '--cor-destaque'],
  ['erro', '--cor-erro'],
  ['info', '--cor-info'],
];

async function criar(atividades: Atividade[] = ATIVIDADES) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(ListaAtividades);
  fixture.componentRef.setInput('atividades', atividades);
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const itens = () => Array.from(raiz.querySelectorAll<HTMLElement>('[role="listitem"]'));
  // O ponto é decorativo (sem papel nem texto): só é alcançável por seletor.
  const pontos = () => Array.from(raiz.querySelectorAll<HTMLElement>('[aria-hidden="true"]'));
  return { fixture, raiz, loader, itens, pontos };
}

/** Retângulo da primeira linha pintada do texto de um elemento. */
function primeiraLinha(elemento: Element): DOMRect {
  const intervalo = document.createRange();
  intervalo.selectNodeContents(elemento);
  return intervalo.getClientRects()[0];
}

describe('ListaAtividades', () => {
  it('CA-01: mostra 4 itens de lista, na ordem, com título e detalhe', async () => {
    const { loader } = await criar();
    const lista = await loader.getHarness(MatListHarness);
    const itens = await lista.getItems();
    const textos = await Promise.all(itens.map((item) => item.getFullText()));

    expect(textos).toHaveLength(4);
    ATIVIDADES.forEach((atividade, i) => {
      expect(textos[i]).toContain(atividade.titulo);
      expect(textos[i]).toContain(atividade.detalhe);
      expect(page.getByText(atividade.titulo).element()).toBeVisible();
      expect(page.getByText(atividade.detalhe).element()).toBeVisible();
    });
  });

  it('CA-01: expõe lista e itens de lista a leitores de tela', async () => {
    await criar();

    expect(page.getByRole('list').elements()).toHaveLength(1);
    expect(page.getByRole('listitem').elements()).toHaveLength(4);
  });

  it('CA-01: mostra todos os itens recebidos, sem paginação, e acompanha a troca', async () => {
    const muitas = Array.from({ length: 30 }, (_, i) => ({
      ...ATIVIDADES[0],
      id: String(i),
      titulo: `Atividade ${i + 1}`,
    }));
    const { fixture, itens } = await criar(muitas);
    expect(itens()).toHaveLength(30);
    expect(itens()[29].textContent).toContain('Atividade 30');
    expect(page.getByRole('button').elements()).toHaveLength(0);

    fixture.componentRef.setInput('atividades', [ATIVIDADES[3], ATIVIDADES[0]]);
    await fixture.whenStable();
    expect(itens()).toHaveLength(2);
    expect(itens()[0].textContent).toContain('Pedido #10479 cancelado');
    expect(itens()[1].textContent).toContain('Pedido #10480 entregue');
  });

  it('CA-02: lista vazia mostra "Nenhuma atividade recente" e nenhum item', async () => {
    const { loader, raiz, itens } = await criar([]);

    await expect.element(page.getByText('Nenhuma atividade recente')).toBeVisible();
    expect(page.getByRole('status').element().textContent).toContain('Nenhuma atividade recente');
    expect(raiz.querySelector('app-mensagem-estado')).not.toBeNull();
    expect(itens()).toHaveLength(0);
    expect(await loader.getAllHarnesses(MatListHarness)).toHaveLength(0);
    expect(page.getByRole('button').elements()).toHaveLength(0);
  });

  it('CA-02: troca entre a mensagem de vazio e os itens', async () => {
    const { fixture, itens } = await criar([]);
    fixture.componentRef.setInput('atividades', ATIVIDADES);
    await fixture.whenStable();
    expect(itens()).toHaveLength(4);
    expect(page.getByText('Nenhuma atividade recente').elements()).toHaveLength(0);

    fixture.componentRef.setInput('atividades', []);
    await fixture.whenStable();
    expect(itens()).toHaveLength(0);
    await expect.element(page.getByText('Nenhuma atividade recente')).toBeVisible();
  });

  it('CA-03: o ponto de cada item tem aria-hidden e não entra no texto do item', async () => {
    const { itens, pontos } = await criar();

    expect(pontos()).toHaveLength(4);
    pontos().forEach((ponto, i) => {
      expect(itens()[i].contains(ponto)).toBe(true);
      expect(ponto.getBoundingClientRect().width).toBe(10);
      expect(ponto.textContent).toBe('');
      expect(ponto.hasAttribute('aria-label')).toBe(false);
      expect(ponto.hasAttribute('title')).toBe(false);
      expect(ponto.hasAttribute('role')).toBe(false);
    });
  });

  it('Interação: não é interativa (sem foco por Tab, sem cursor de clique)', async () => {
    const { raiz, itens } = await criar();

    await userEvent.tab();
    expect(raiz.contains(document.activeElement)).toBe(false);
    expect(raiz.querySelector('a, button, input, [tabindex]')).toBeNull();
    for (const item of itens()) {
      expect(getComputedStyle(item).cursor).not.toBe('pointer');
    }
  });

  it('Estados: ponto redondo de 10px, a 12px do texto e centrado na primeira linha', async () => {
    const { pontos } = await criar();
    const ponto = pontos()[0];
    const caixa = ponto.getBoundingClientRect();
    const titulo = page.getByText('Pedido #10480 entregue').element();
    const linha = primeiraLinha(titulo);

    expect(caixa.width).toBe(10);
    expect(caixa.height).toBe(10);
    expect(titulo.getBoundingClientRect().left - caixa.right).toBeCloseTo(12, 1);
    expect(Math.abs(caixa.top + 5 - (linha.top + linha.height / 2))).toBeLessThanOrEqual(1);

    // O teste de acerto respeita o recorte arredondado: o canto fica de fora.
    ponto.style.pointerEvents = 'auto';
    expect(document.elementFromPoint(caixa.left + 5, caixa.top + 5)).toBe(ponto);
    expect(document.elementFromPoint(caixa.left + 0.5, caixa.top + 0.5)).not.toBe(ponto);
  });

  it('Estados: 14px entre os itens, sem recuo nas bordas da lista', async () => {
    const { raiz, itens } = await criar();
    const caixas = itens().map((item) => item.getBoundingClientRect());
    const lista = raiz.getBoundingClientRect();

    for (let i = 1; i < caixas.length; i++) {
      expect(caixas[i].top - caixas[i - 1].bottom).toBeCloseTo(14, 1);
    }
    expect(caixas[0].top).toBe(lista.top);
    expect(caixas[3].bottom).toBeCloseTo(lista.bottom, 1);
    expect(itens()[0].querySelector('[aria-hidden]')!.getBoundingClientRect().left).toBe(
      lista.left,
    );
  });

  it('Estados: título em negrito e detalhe na linha de baixo', async () => {
    await criar();
    const titulo = page.getByText('Pedido #10480 entregue').element();
    const detalhe = page.getByText('Empório Serra Azul · há 2 horas').element();

    expect(getComputedStyle(titulo).fontWeight).toBe('700');
    expect(getComputedStyle(titulo).fontSize).toBe('14px');
    expect(getComputedStyle(detalhe).fontWeight).toBe('400');
    expect(getComputedStyle(detalhe).fontSize).toBe('12px');
    expect(detalhe.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      titulo.getBoundingClientRect().bottom,
    );
    expect(detalhe.getBoundingClientRect().left).toBe(titulo.getBoundingClientRect().left);
  });

  it('Interação: título e detalhe longos quebram linha, sem corte', async () => {
    const titulo =
      'Cooperativa Agroindustrial dos Produtores do Vale do Rio Grande atualizou preços';
    const detalhe = 'Referência-sem-espaços-'.repeat(8);
    const { raiz, itens, pontos } = await criar([{ id: '1', titulo, detalhe, tom: 'info' }]);
    raiz.style.width = '180px';
    const item = itens()[0];

    for (const texto of [titulo, detalhe]) {
      const elemento = page.getByText(texto).element() as HTMLElement;
      const caixa = elemento.getBoundingClientRect();
      expect(caixa.height).toBeGreaterThan(primeiraLinha(elemento).height * 2);
      expect(elemento.scrollWidth).toBeLessThanOrEqual(elemento.clientWidth);
      expect(caixa.right).toBeLessThanOrEqual(item.getBoundingClientRect().right);
      expect(caixa.bottom).toBeLessThanOrEqual(item.getBoundingClientRect().bottom + 0.5);
    }
    const linha = primeiraLinha(page.getByText(titulo).element());
    const ponto = pontos()[0].getBoundingClientRect();
    expect(ponto.width).toBe(10);
    expect(Math.abs(ponto.top + 5 - (linha.top + linha.height / 2))).toBeLessThanOrEqual(1);
  });

  describe('Responsividade', () => {
    afterEach(() => page.viewport(1280, 800));

    it.each([1280, 900, 375])('Responsividade: mesmas medidas em %ipx', async (largura) => {
      await page.viewport(largura, 800);
      const { itens, pontos } = await criar();
      const [primeiro, segundo] = itens().map((item) => item.getBoundingClientRect());

      expect(pontos()[0].getBoundingClientRect().width).toBe(10);
      expect(segundo.top - primeiro.bottom).toBeCloseTo(14, 1);
      expect(getComputedStyle(page.getByText('Pedido #10480 entregue').element()).fontSize).toBe(
        '14px',
      );
    });
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    beforeEach(() => definirTema(tema));
    afterEach(() => definirTema('claro'));

    it.each(COR_DO_PONTO)('COR: CA-04 ponto do tom %s', async (tom, token) => {
      const { pontos } = await criar([{ ...ATIVIDADES[0], tom }]);

      expect(corDe(pontos()[0], 'background-color')).toBe(corDaPaleta(token, tema));
    });

    it('COR: CA-04 título e detalhe, também com o ponteiro sobre o item', async () => {
      const { itens } = await criar();
      const titulo = page.getByText('Pedido #10480 entregue').element();
      const detalhe = page.getByText('Empório Serra Azul · há 2 horas').element();
      const conferir = () => {
        expect(corDe(titulo, 'color')).toBe(corDaPaleta('--cor-texto', tema));
        expect(corDe(detalhe, 'color')).toBe(corDaPaleta('--cor-texto-suave', tema));
        expect(corDe(itens()[0], 'background-color')).toBe('rgba(0, 0, 0, 0)');
      };

      conferir();
      await userEvent.hover(itens()[0]);
      expect(itens()[0].matches(':hover')).toBe(true);
      conferir();
      // Camada de estado do Material sem cor.
      expect(getComputedStyle(itens()[0], '::before').content).toBe('none');
      await userEvent.unhover(itens()[0]);
    });

    it('COR: Vazio, mensagem em texto suave', async () => {
      await criar([]);

      expect(corDe(page.getByText('Nenhuma atividade recente').element(), 'color')).toBe(
        corDaPaleta('--cor-texto-suave', tema),
      );
    });
  });

  it('Suposições: tom fora do tipo mantém o item, com o ponto sem cor', async () => {
    const { itens, pontos } = await criar([{ ...ATIVIDADES[0], tom: 'outro' as Tom }]);

    expect(itens()).toHaveLength(1);
    expect(corDe(pontos()[0], 'background-color')).toBe('rgba(0, 0, 0, 0)');
  });
});
