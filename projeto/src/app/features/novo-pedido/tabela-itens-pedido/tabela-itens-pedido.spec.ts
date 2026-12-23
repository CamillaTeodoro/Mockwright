import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatTableHarness } from '@angular/material/table/testing';
import { MatTooltipHarness } from '@angular/material/tooltip/testing';
import { page, userEvent } from 'vitest/browser';
import { ItemPedido } from '../../../core/modelos';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { normalizarTexto } from '../../../../testing/texto';
import { TabelaItensPedido } from './tabela-itens-pedido';

const CAFE: ItemPedido = {
  sku: '10231',
  nome: 'Café torrado em grãos 1 kg',
  quantidade: 24,
  precoUnitario: 58.9,
};
const DETERGENTE: ItemPedido = {
  sku: '40017',
  nome: 'Detergente neutro 500 ml',
  quantidade: 120,
  precoUnitario: 3.79,
};
const ITENS = [CAFE, DETERGENTE];
const MENSAGEM_ERRO = 'Informe um inteiro maior que zero.';

let fixture: ComponentFixture<TabelaItensPedido>;
let raiz: HTMLElement;
let loader: HarnessLoader;
let alteracoes: { sku: string; quantidade: number }[];
let removidos: ItemPedido[];

async function definir(nome: string, valor: unknown): Promise<void> {
  fixture.componentRef.setInput(nome, valor);
  await fixture.whenStable();
}

async function renderizar(itens: ItemPedido[] = ITENS, desconto = 5, bloqueado?: boolean) {
  fixture = TestBed.createComponent(TabelaItensPedido);
  raiz = fixture.nativeElement as HTMLElement;
  loader = TestbedHarnessEnvironment.loader(fixture);
  alteracoes = [];
  removidos = [];
  fixture.componentInstance.quantidadeAlterada.subscribe((v) => alteracoes.push(v));
  fixture.componentInstance.remover.subscribe((v) => removidos.push(v));
  fixture.componentRef.setInput('itens', itens);
  fixture.componentRef.setInput('desconto', desconto);
  if (bloqueado !== undefined) {
    fixture.componentRef.setInput('bloqueado', bloqueado);
  }
  await fixture.whenStable();
}

const um = (seletor: string): HTMLElement => {
  const elemento = raiz.querySelector<HTMLElement>(seletor);
  expect(elemento, seletor).not.toBeNull();
  return elemento as HTMLElement;
};
const todos = (seletor: string) => Array.from(raiz.querySelectorAll<HTMLElement>(seletor));

const campo = (nome = CAFE.nome) =>
  page
    .getByRole('spinbutton', { name: `Quantidade de ${nome}`, exact: true })
    .element() as HTMLInputElement;
const botaoRemover = (nome = CAFE.nome) =>
  page.getByRole('button', { name: `Remover ${nome}`, exact: true }).element() as HTMLButtonElement;
const moldura = (nome = CAFE.nome) => campo(nome).closest('mat-form-field') as HTMLElement;

/** Substitui o conteúdo do campo digitando pelo teclado, sem sair dele. */
async function digitar(texto: string, nome = CAFE.nome): Promise<void> {
  await userEvent.click(campo(nome));
  await userEvent.keyboard('{Control>}a{/Control}{Backspace}');
  if (texto) {
    await userEvent.keyboard(texto);
  }
  await fixture.whenStable();
}

async function teclar(teclas: string): Promise<void> {
  await userEvent.keyboard(teclas);
  await fixture.whenStable();
}

async function sair(): Promise<void> {
  (document.activeElement as HTMLElement).blur();
  await fixture.whenStable();
}

const erros = () => todos('mat-error').map((e) => e.textContent?.trim());
const totalExibido = () => normalizarTexto(um('td[mat-footer-cell] [aria-live]').textContent);

async function linhas(): Promise<string[][]> {
  const tabela = await loader.getHarness(MatTableHarness);
  const corpo = await tabela.getRows();
  return Promise.all(
    corpo.map(async (linha) => {
      const celulas = await linha.getCells();
      return Promise.all(celulas.map(async (c) => normalizarTexto(await c.getText())));
    }),
  );
}

const subtotais = async () => (await linhas()).map((linha) => linha[3]);

beforeEach(async () => {
  // O ponteiro fica onde o teste anterior o deixou: volta a um ponto neutro.
  await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
});

describe('TabelaItensPedido', () => {
  it('CA-01: mostra os subtotais e o total com 5% de desconto', async () => {
    await renderizar();

    expect(await subtotais()).toEqual(['R$ 1.413,60', 'R$ 454,80']);
    expect(totalExibido()).toBe('R$ 1.774,98');
  });

  it('CA-02: sem desconto, o total é a soma dos subtotais', async () => {
    await renderizar(ITENS, 0);

    expect(totalExibido()).toBe('R$ 1.868,40');
  });

  it.each([
    [30, 'R$ 1.307,88'],
    [12.5, 'R$ 1.634,85'],
    [50, 'R$ 934,20'],
  ])('Estados: desconto %s é aplicado como recebido', async (desconto, total) => {
    await renderizar(ITENS, desconto);

    expect(totalExibido()).toBe(total);
  });

  it('Estados: o total é arredondado a 2 casas, com meio centavo para cima', async () => {
    await renderizar([{ ...CAFE, quantidade: 1, precoUnitario: 2.01 }], 50);

    expect(totalExibido()).toBe('R$ 1,01');
  });

  it('CA-03: alterar a quantidade para 30 emite sku e quantidade, só ao confirmar', async () => {
    await renderizar();

    await digitar('30');
    expect(alteracoes).toEqual([]);
    await teclar('{Enter}');

    expect(alteracoes).toEqual([{ sku: '10231', quantidade: 30 }]);
  });

  it('CA-03: sair do campo confirma a quantidade, uma única vez', async () => {
    await renderizar();

    await digitar('30', DETERGENTE.nome);
    await teclar('{Tab}');

    expect(alteracoes).toEqual([{ sku: '40017', quantidade: 30 }]);
    expect(campo(DETERGENTE.nome).value).toBe('30');
  });

  it.each([
    ['{ArrowUp}', 25],
    ['{ArrowDown}', 23],
  ])('Saídas: a seta %s confirma a nova quantidade', async (tecla, quantidade) => {
    await renderizar();

    await userEvent.click(campo());
    await teclar(tecla);

    expect(alteracoes).toEqual([{ sku: '10231', quantidade }]);
  });

  it('Saídas: 1 é o menor valor aceito', async () => {
    await renderizar();

    await digitar('1');
    await teclar('{Enter}');

    expect(alteracoes).toEqual([{ sku: '10231', quantidade: 1 }]);
    expect(erros()).toEqual([]);
  });

  it('Saídas: não emite quando a quantidade confirmada é igual à atual', async () => {
    await renderizar();

    await digitar('24');
    await teclar('{Enter}');
    await sair();

    expect(alteracoes).toEqual([]);
  });

  it.each(['0', '1.5', '1,5', '24,', '2.0', '-3', ''])(
    'CA-04: valor %j mostra o erro, não emite e é desfeito ao sair',
    async (texto) => {
      await renderizar();

      await digitar(texto);

      expect(document.activeElement).toBe(campo());
      expect(campo().getAttribute('aria-invalid')).toBe('true');
      expect(erros()).toEqual([MENSAGEM_ERRO]);
      expect(campo().getAttribute('aria-describedby')).toBe(um('mat-error').id);
      expect(campo(DETERGENTE.nome).getAttribute('aria-invalid')).toBe('false');
      expect(await subtotais()).toEqual(['R$ 1.413,60', 'R$ 454,80']);
      expect(totalExibido()).toBe('R$ 1.774,98');

      await teclar('{Enter}');
      expect(alteracoes).toEqual([]);
      expect(erros()).toEqual([MENSAGEM_ERRO]);

      await sair();

      expect(campo().value).toBe('24');
      expect(campo().getAttribute('aria-invalid')).toBe('false');
      expect(erros()).toEqual([]);
      expect(alteracoes).toEqual([]);
    },
  );

  it.each(['{Backspace}', '{ArrowUp}'])(
    'CA-04: depois de "1,5", %s no próprio campo volta a aceitar o valor',
    async (tecla) => {
      await renderizar();
      await digitar('1,5');

      await teclar(tecla);

      expect(erros()).toEqual([]);
      expect(campo().getAttribute('aria-invalid')).toBe('false');
    },
  );

  it.each(['1,5', '2,0', '1.5'])(
    'CA-04: colar %j mostra o erro, não emite e é desfeito ao sair',
    async (texto) => {
      await renderizar();
      const origem = document.createElement('input');
      origem.value = texto;
      document.body.appendChild(origem);
      try {
        origem.select();
        await userEvent.copy();
      } finally {
        origem.remove();
      }
      await userEvent.click(campo());
      await userEvent.keyboard('{Control>}a{/Control}');
      const colagens: string[] = [];
      campo().addEventListener('paste', (e) =>
        colagens.push(e.clipboardData?.getData('text') ?? ''),
      );

      await userEvent.paste();
      await fixture.whenStable();

      expect(colagens).toEqual([texto]);
      expect(campo().getAttribute('aria-invalid')).toBe('true');
      expect(erros()).toEqual([MENSAGEM_ERRO]);
      await teclar('{Enter}');
      expect(alteracoes).toEqual([]);
      expect(totalExibido()).toBe('R$ 1.774,98');

      await sair();

      expect(campo().value).toBe('24');
      expect(erros()).toEqual([]);
      expect(alteracoes).toEqual([]);
    },
  );

  it('CA-04: o separador de uma linha não afeta a outra', async () => {
    await renderizar();

    await digitar('1,5');
    await digitar('7', DETERGENTE.nome);
    await teclar('{Enter}');

    expect(alteracoes).toEqual([{ sku: '40017', quantidade: 7 }]);
    expect(campo().value).toBe('24');
    expect(erros()).toEqual([]);
  });

  it('CA-04: corrigir o valor ainda no campo remove o erro e permite emitir', async () => {
    await renderizar();

    await digitar('0');
    await digitar('7');

    expect(erros()).toEqual([]);
    await teclar('{Enter}');
    expect(alteracoes).toEqual([{ sku: '10231', quantidade: 7 }]);
  });

  it('CA-05: "Remover <nome>" emite o item correspondente', async () => {
    await renderizar();
    const botao = await loader.getHarness(
      MatButtonHarness.with({ selector: `[aria-label="Remover ${DETERGENTE.nome}"]` }),
    );

    await botao.click();

    expect(removidos).toEqual([DETERGENTE]);
    expect(await botao.getVariant()).toBe('icon');
    expect(normalizarTexto(botaoRemover().textContent)).toBe('close');
    expect(botaoRemover().querySelector('mat-icon')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('CA-06: lista vazia mostra a mensagem, sem tabela, cabeçalho nem total', async () => {
    await renderizar([]);

    await expect
      .element(page.getByRole('status').getByText('Nenhum item adicionado'))
      .toBeVisible();
    expect(um('app-mensagem-estado mat-icon').textContent?.trim()).toBe('inbox');
    expect(page.getByRole('table').elements()).toHaveLength(0);
    expect(page.getByRole('columnheader').elements()).toHaveLength(0);
    expect(raiz.textContent).not.toContain('Total com desconto');
  });

  it('CA-07: bloqueado desabilita campos e botões, e desbloquear reabilita', async () => {
    await renderizar(ITENS, 5, true);
    const campos = await loader.getAllHarnesses(MatInputHarness);
    const botoes = await loader.getAllHarnesses(MatButtonHarness);
    const desabilitados = async () => [
      ...(await Promise.all(campos.map((c) => c.isDisabled()))),
      ...(await Promise.all(botoes.map((b) => b.isDisabled()))),
    ];

    expect(await desabilitados()).toEqual([true, true, true, true]);
    expect(getComputedStyle(moldura()).opacity).toBe('0.45');
    expect(getComputedStyle(botaoRemover()).opacity).toBe('0.45');
    expect(erros()).toEqual([]);
    botaoRemover().click();
    expect(removidos).toEqual([]);

    await definir('bloqueado', false);

    expect(await desabilitados()).toEqual([false, false, false, false]);
    expect(getComputedStyle(moldura()).opacity).toBe('1');
    expect(campo().value).toBe('24');
  });

  it('Entradas: o padrão de bloqueado é falso', async () => {
    await renderizar();

    expect(campo().disabled).toBe(false);
    expect(botaoRemover().disabled).toBe(false);
  });

  it('Entradas: a lista atualizada muda valores e totais sem perder o foco', async () => {
    await renderizar();
    fixture.componentInstance.quantidadeAlterada.subscribe(({ quantidade }) =>
      fixture.componentRef.setInput('itens', [{ ...CAFE, quantidade }, DETERGENTE]),
    );
    await userEvent.click(campo());
    const antes = campo();

    await teclar('{ArrowUp}');

    expect(campo()).toBe(antes);
    expect(document.activeElement).toBe(antes);
    expect(await subtotais()).toEqual(['R$ 1.472,50', 'R$ 454,80']);
    expect(totalExibido()).toBe('R$ 1.830,94');

    await teclar('{ArrowUp}');
    expect(alteracoes.map((a) => a.quantidade)).toEqual([25, 26]);

    await digitar('0');
    await sair();
    expect(campo().value).toBe('26');
  });

  it('Entradas: acompanha a troca de itens e de desconto', async () => {
    await renderizar();

    await definir('itens', [DETERGENTE]);
    expect((await linhas()).map((l) => l[0])).toEqual([DETERGENTE.nome]);
    expect(totalExibido()).toBe('R$ 432,06');

    await definir('desconto', 0);
    expect(totalExibido()).toBe('R$ 454,80');

    await definir('itens', []);
    expect(page.getByRole('table').elements()).toHaveLength(0);
  });

  it('Estados: colunas, linhas, campo numérico e rodapé', async () => {
    await renderizar();
    const tabela = await loader.getHarness(MatTableHarness);
    const [cabecalho] = await tabela.getHeaderRows();
    const titulos = await Promise.all((await cabecalho.getCells()).map((c) => c.getText()));
    const [rodape] = await tabela.getFooterRows();
    const celulasRodape = await rodape.getCells();
    const textosRodape = await Promise.all(celulasRodape.map((c) => c.getText()));

    expect(titulos).toEqual(['Produto', 'Quantidade', 'Preço unitário', 'Subtotal', '']);
    expect((await linhas()).map((l) => [l[0], l[2]])).toEqual([
      [CAFE.nome, 'R$ 58,90'],
      [DETERGENTE.nome, 'R$ 3,79'],
    ]);
    expect(textosRodape.map(normalizarTexto)).toEqual(['Total com desconto', 'R$ 1.774,98', '']);
    expect(campo().type).toBe('number');
    expect(campo().min).toBe('1');
    expect(campo().step).toBe('1');
    expect(campo().value).toBe('24');
    expect(campo(DETERGENTE.nome).value).toBe('120');
  });

  it('Estados: campo de 70px à direita, com espaço para os dígitos', async () => {
    await renderizar();
    const moldado = moldura().getBoundingClientRect();
    const entrada = campo().getBoundingClientRect();
    const celula = moldura().parentElement as HTMLElement;

    expect(moldado.width).toBe(70);
    expect(entrada.left - moldado.left).toBeCloseTo(8, 0);
    expect(moldado.right - entrada.right).toBeCloseTo(8, 0);
    expect(getComputedStyle(campo()).textAlign).toBe('right');
    expect(celula.getBoundingClientRect().right - moldado.right).toBeCloseTo(18, 0);
  });

  it('Estados: colunas numéricas à direita, inclusive os títulos', async () => {
    await renderizar();
    const titulos = todos('th');
    const celulas = todos('tbody tr:first-child td');

    for (const i of [1, 2, 3]) {
      expect(getComputedStyle(titulos[i]).textAlign).toBe('right');
      expect(getComputedStyle(celulas[i]).textAlign).toBe('right');
    }
    expect(getComputedStyle(titulos[0]).textAlign).toBe('left');
  });

  it('Estados: rodapé em negrito, à direita, sobre as 3 primeiras colunas', async () => {
    await renderizar();
    const [rotulo, total] = todos('tfoot td, tr[mat-footer-row] td');
    const titulos = todos('th').map((t) => t.getBoundingClientRect());
    const caixaRotulo = rotulo.getBoundingClientRect();
    const caixaTotal = total.getBoundingClientRect();

    expect(getComputedStyle(rotulo).fontWeight).toBe('700');
    expect(getComputedStyle(total).fontWeight).toBe('700');
    expect(getComputedStyle(rotulo).textAlign).toBe('right');
    expect(getComputedStyle(total).textAlign).toBe('right');
    expect(caixaRotulo.left).toBeCloseTo(titulos[0].left, 0);
    expect(caixaRotulo.right).toBeCloseTo(titulos[2].right, 0);
    expect(caixaTotal.left).toBeCloseTo(titulos[3].left, 0);
    expect(caixaTotal.right).toBeCloseTo(titulos[3].right, 0);
    expect(getComputedStyle(total).borderBottomWidth).toBe('0px');
  });

  it('Estados: a mensagem de erro fica abaixo do campo, em 12px e sem ser cortada', async () => {
    await renderizar();

    await digitar('0');
    const erro = um('mat-error');
    const caixa = erro.getBoundingClientRect();
    const moldado = moldura().getBoundingClientRect();

    expect(getComputedStyle(erro).fontSize).toBe('12px');
    expect(caixa.top).toBeGreaterThanOrEqual(campo().getBoundingClientRect().bottom);
    expect(caixa.left).toBeCloseTo(moldado.left, 0);
    expect(caixa.width).toBeCloseTo(70, 0);
    expect(erro.scrollWidth).toBeLessThanOrEqual(erro.clientWidth);
    expect(caixa.bottom).toBeLessThanOrEqual(
      (erro.closest('td') as HTMLElement).getBoundingClientRect().bottom,
    );
  });

  it('Conteúdo longo: o nome do produto trunca e aparece completo na dica', async () => {
    const nome = 'Café torrado em grãos especiais da serra, embalagem econômica de 1 kg';
    await renderizar([{ ...CAFE, nome }]);
    const texto = um('.produto');
    const dica = await loader.getHarness(MatTooltipHarness);

    expect(texto.scrollWidth).toBeGreaterThan(texto.clientWidth);
    expect(getComputedStyle(texto).textOverflow).toBe('ellipsis');
    await dica.show();
    expect(await dica.getTooltipText()).toBe(nome);
  });

  it('Interação e acessibilidade: tabela nomeada e total anunciado', async () => {
    await renderizar();

    await expect.element(page.getByRole('table', { name: 'Itens do pedido' })).toBeVisible();
    expect(um('td[mat-footer-cell] [aria-live]').getAttribute('aria-live')).toBe('polite');
  });

  it('Interação e acessibilidade: foco segue quantidade e remover, linha a linha', async () => {
    await renderizar();
    const ordem = [campo(), botaoRemover(), campo(DETERGENTE.nome), botaoRemover(DETERGENTE.nome)];

    for (const elemento of ordem) {
      await userEvent.tab();
      expect(document.activeElement).toBe(elemento);
    }
    await teclar('{Enter}');
    expect(removidos).toEqual([DETERGENTE]);
  });

  it.each([760, 375])('Responsividade: em %ipx a tabela rola no contêiner', async (largura) => {
    await page.viewport(largura, 800);
    try {
      await renderizar();
      raiz.style.width = '320px';
      const rolagem = um('.rolagem');

      expect(getComputedStyle(rolagem).overflowX).toBe('auto');
      expect(rolagem.scrollWidth).toBeGreaterThan(rolagem.clientWidth);
      expect(rolagem.getBoundingClientRect().width).toBe(320);
      expect(moldura().getBoundingClientRect().width).toBe(70);
    } finally {
      await page.viewport(1280, 800);
    }
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const SEM_COR = 'rgba(0, 0, 0, 0)';
    const bordas = () =>
      ['leading', 'trailing'].map((parte) =>
        corDe(
          moldura().querySelector(`.mdc-notched-outline__${parte}`) as Element,
          'border-top-color',
        ),
      );

    beforeEach(() => definirTema(tema));
    afterEach(async () => {
      await userEvent.unhover(document.body);
      definirTema('claro');
    });

    it('COR: CA-08 cabeçalho com fundo superfície suave e texto suave', async () => {
      await renderizar();

      for (const titulo of todos('th')) {
        expect(corDe(titulo, 'background-color')).toBe(cor('--cor-superficie-suave'));
        expect(corDe(titulo, 'color')).toBe(cor('--cor-texto-suave'));
      }
    });

    it('COR: CA-08 células, total, campo, ícone e linhas divisórias', async () => {
      await renderizar();

      for (const celula of todos('td')) {
        expect(corDe(celula, 'color')).toBe(cor('--cor-texto'));
      }
      expect(corDe(um('td[mat-footer-cell] [aria-live]'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(campo(), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(campo(), 'background-color')).toBe(SEM_COR);
      expect(corDe(um('mat-icon'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(um('table'), 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(um('td'), 'border-bottom-color')).toBe(cor('--cor-borda'));
    });

    it('COR: CA-08 borda do campo em repouso e em foco', async () => {
      await renderizar();

      expect(bordas()).toEqual([cor('--cor-borda'), cor('--cor-borda')]);

      await userEvent.click(campo());
      expect(bordas()).toEqual([cor('--cor-primaria-texto'), cor('--cor-primaria-texto')]);
      expect(corDe(moldura(), 'outline-color')).toBe(cor('--cor-primaria-clara'));
    });

    it('COR: CA-08 campo em erro com borda de erro e mensagem em erro-texto', async () => {
      await renderizar();

      await digitar('0');

      expect(bordas()).toEqual([cor('--cor-erro'), cor('--cor-erro')]);
      expect(corDe(um('mat-error'), 'color')).toBe(cor('--cor-erro-texto'));
      expect(corDe(campo(), 'color')).toBe(cor('--cor-texto'));
    });

    it('COR: Estados hover da linha e do botão de remover, e foco do botão', async () => {
      await renderizar();
      const camada = () =>
        botaoRemover().querySelector('.mat-mdc-button-persistent-ripple') as HTMLElement;

      expect(corDe(botaoRemover(), 'background-color')).toBe(SEM_COR);
      // Sem borda visível: ou não há borda, ou ela é transparente.
      const borda = getComputedStyle(botaoRemover());
      expect(borda.borderTopStyle === 'none' || borda.borderTopColor === SEM_COR).toBe(true);

      await userEvent.hover(botaoRemover());
      expect(corDe(um('tbody tr'), 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(botaoRemover(), 'background-color')).toBe(cor('--cor-fundo'));
      expect(corDe(botaoRemover(), 'border-top-color')).toBe(cor('--cor-borda'));
      expect(getComputedStyle(camada(), '::before').opacity).toBe('0');

      await userEvent.unhover(botaoRemover());
      await userEvent.click(campo());
      await userEvent.tab();
      expect(document.activeElement).toBe(botaoRemover());
      expect(corDe(botaoRemover(), 'outline-color')).toBe(cor('--cor-foco'));
      expect(getComputedStyle(botaoRemover()).outlineStyle).toBe('solid');
    });

    it('COR: Estados linha de total sem destaque no hover', async () => {
      await renderizar();
      const rodape = um('tr[mat-footer-row]');
      const fundos = () =>
        [rodape, ...todos('td[mat-footer-cell]')].map((e) => corDe(e, 'background-color'));
      const emRepouso = fundos();

      await userEvent.hover(um('td[mat-footer-cell]'));

      expect(rodape.matches(':hover')).toBe(true);
      expect(fundos()).toEqual(emRepouso);
      expect(fundos()).not.toContain(cor('--cor-superficie-suave'));
    });

    it('COR: Conteúdo longo, dica com fundo inverso e texto sobre primária', async () => {
      await renderizar();
      const dica = await loader.getHarness(MatTooltipHarness);

      await dica.show();

      const superficie = document.querySelector('.mat-mdc-tooltip-surface') as HTMLElement;
      expect(superficie.textContent?.trim()).toBe(CAFE.nome);
      expect(corDe(superficie, 'background-color')).toBe(cor('--cor-inversa-fundo'));
      expect(corDe(superficie, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    });

    it('COR: CA-07 desabilitado mantém as cores', async () => {
      await renderizar(ITENS, 5, true);

      expect(bordas()).toEqual([cor('--cor-borda'), cor('--cor-borda')]);
      expect(corDe(campo(), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(botaoRemover().querySelector('mat-icon') as Element, 'color')).toBe(
        cor('--cor-texto'),
      );
    });
  });
});
