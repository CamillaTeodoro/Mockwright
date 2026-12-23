import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { normalizarTexto } from '../../../../testing/texto';
import { ItemPedido, Produto } from '../../../core/modelos';
import { abrirDialogoAdicionarItem } from './abrir-dialogo-adicionar-item';

const produto = (sku: string, nome: string, preco: number): Produto => ({
  sku,
  nome,
  preco,
  categoria: 'Grãos',
  estoque: 10,
  percentualEstoque: 50,
  situacao: 'em-estoque',
  podeRepor: false,
  imagemUrl: null,
});

const PRODUTOS = [
  produto('10231', 'Café torrado em grãos 1 kg', 58.9),
  produto('10455', 'Leite integral 1 L', 4.99),
  produto('10890', 'Detergente neutro 500 ml', 3214.9),
];

const ERRO_PRODUTO = 'Selecione um produto.';
const ERRO_QUANTIDADE = 'Informe um número inteiro maior que zero.';

@Component({
  selector: 'app-hospedeiro',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button type="button" (click)="abrir()">Abrir</button>`,
})
class Hospedeiro {
  private readonly dialog = inject(MatDialog);
  produtos = PRODUTOS;
  resultado?: Promise<ItemPedido | null>;

  abrir(): void {
    this.resultado = abrirDialogoAdicionarItem(this.dialog, this.produtos);
  }
}

describe('DialogoAdicionarItem', () => {
  let fixture: ComponentFixture<Hospedeiro>;

  const gatilho = () => (fixture.nativeElement as HTMLElement).querySelector('button')!;
  const raiz = () => TestbedHarnessEnvironment.documentRootLoader(fixture);
  const dialogo = () => raiz().getHarness(MatDialogHarness);
  const selecao = () => raiz().getHarness(MatSelectHarness);
  const quantidade = () => raiz().getHarness(MatInputHarness);
  const botao = (nome: string) => raiz().getHarness(MatButtonHarness.with({ text: nome }));
  const papel = (nome: string) =>
    page.getByRole('button', { name: nome, exact: true }).element() as HTMLElement;
  const elemento = <T extends Element = HTMLElement>(seletor: string): T => {
    const achado = document.querySelector<T>(seletor);
    expect(achado, seletor).not.toBeNull();
    return achado as T;
  };
  const combo = () => elemento('mat-select');
  const entrada = () => elemento<HTMLInputElement>('mat-dialog-container input');
  const abertos = () => TestBed.inject(MatDialog).openDialogs.length;
  const erros = async () => {
    const campos = await raiz().getAllHarnesses(MatFormFieldHarness);
    return (await Promise.all(campos.map((campo) => campo.getTextErrors()))).flat();
  };

  // O resultado vai dentro de um objeto: um Promise solto faria o await esperar o fechamento.
  async function abrir(produtos = PRODUTOS) {
    fixture.componentInstance.produtos = produtos;
    await userEvent.click(gatilho());
    await fixture.whenStable();
    return { resultado: fixture.componentInstance.resultado! };
  }

  async function escolher(nome: string): Promise<void> {
    await (await selecao()).clickOptions({ text: new RegExp(nome) });
  }

  async function adicionar(): Promise<void> {
    await (await botao('Adicionar')).click();
  }

  beforeEach(() => {
    definirTema('claro');
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    fixture = TestBed.createComponent(Hospedeiro);
    document.body.appendChild(fixture.nativeElement);
  });

  afterEach(async () => {
    TestBed.inject(MatDialog).closeAll();
    await fixture.whenStable();
    await userEvent.unhover(document.body);
    (fixture.nativeElement as HTMLElement).remove();
    definirTema('claro');
    await page.viewport(1280, 800);
  });

  it('CA-01: tem o nome "Adicionar item", os campos rotulados e a quantidade inicial 1', async () => {
    await abrir();

    expect(await (await dialogo()).getRole()).toBe('dialog');
    expect(
      page.getByRole('dialog', { name: 'Adicionar item', exact: true }).query(),
    ).not.toBeNull();
    expect(elemento('mat-dialog-container').getAttribute('aria-modal')).toBe('true');
    expect(page.getByRole('combobox', { name: 'Produto', exact: true }).query()).toBe(combo());
    expect(page.getByRole('spinbutton', { name: 'Quantidade', exact: true }).query()).toBe(
      entrada(),
    );
    expect(await (await selecao()).getValueText()).toBe('Selecione um produto');
    expect(await (await selecao()).isEmpty()).toBe(true);
    expect(await (await quantidade()).getValue()).toBe('1');
    expect(await (await quantidade()).getType()).toBe('number');
    expect(entrada().min).toBe('1');
    expect(entrada().step).toBe('1');
    expect(combo().getAttribute('aria-required')).toBe('true');
    expect(entrada().required).toBe(true);
    expect(await erros()).toEqual([]);
    const botoes = await (await dialogo()).getAllHarnesses(MatButtonHarness);
    expect(await Promise.all(botoes.map((b) => b.getText()))).toEqual(['Voltar', 'Adicionar']);
  });

  it('CA-01: a seleção lista os 3 produtos com nome e preço em moeda', async () => {
    await abrir();
    const select = await selecao();
    await select.open();

    const opcoes = await select.getOptions();
    const textos = await Promise.all(opcoes.map((o) => o.getText()));
    expect(textos.map(normalizarTexto)).toEqual([
      'Café torrado em grãos 1 kg — R$ 58,90',
      'Leite integral 1 L — R$ 4,99',
      'Detergente neutro 500 ml — R$ 3.214,90',
    ]);
  });

  it('CA-02: escolher um produto, informar 24 e adicionar fecha com o item', async () => {
    const { resultado } = await abrir();

    await escolher('Leite');
    await (await quantidade()).setValue('24');
    await adicionar();

    await expect(resultado).resolves.toStrictEqual({
      sku: '10455',
      nome: 'Leite integral 1 L',
      quantidade: 24,
      precoUnitario: 4.99,
    });
    expect(abertos()).toBe(0);
  });

  it('CA-02 (Entradas): a quantidade mínima 1 é aceita', async () => {
    const { resultado } = await abrir();

    await escolher('Café');
    await adicionar();

    await expect(resultado).resolves.toMatchObject({ sku: '10231', quantidade: 1 });
  });

  it('CA-02 (Interação): Enter no campo Quantidade equivale a Adicionar', async () => {
    const { resultado } = await abrir();

    await escolher('Detergente');
    await userEvent.fill(entrada(), '3');
    await userEvent.keyboard('{Enter}');

    await expect(resultado).resolves.toMatchObject({ sku: '10890', quantidade: 3 });
  });

  it('CA-04 (Interação): Enter com quantidade inválida mostra o erro e não fecha', async () => {
    await abrir();

    await escolher('Café');
    await userEvent.fill(entrada(), '0');
    await userEvent.keyboard('{Enter}');

    expect(await erros()).toEqual([ERRO_QUANTIDADE]);
    expect(abertos()).toBe(1);
  });

  it('CA-03: adicionar sem produto mostra o erro e mantém o diálogo aberto', async () => {
    await abrir();

    await adicionar();

    expect(await erros()).toEqual([ERRO_PRODUTO]);
    expect(abertos()).toBe(1);
  });

  it('CA-03 (Acessibilidade): campo em erro fica inválido e descrito pela mensagem', async () => {
    await abrir();
    expect(combo().getAttribute('aria-invalid')).toBe('false');
    expect(entrada().getAttribute('aria-invalid')).not.toBe('true');

    await userEvent.fill(entrada(), '0');
    await adicionar();

    expect(combo().getAttribute('aria-invalid')).toBe('true');
    expect(entrada().getAttribute('aria-invalid')).toBe('true');
    await expect.element(combo()).toHaveAccessibleDescription(ERRO_PRODUTO);
    await expect.element(entrada()).toHaveAccessibleDescription(ERRO_QUANTIDADE);
  });

  it.each(['0', '1.5', '', '-2'])(
    'CA-04: a quantidade "%s" mostra o erro e não fecha',
    async (valor) => {
      await abrir();
      await escolher('Café');

      await (await quantidade()).setValue(valor);
      await adicionar();

      expect(await erros()).toEqual([ERRO_QUANTIDADE]);
      expect(abertos()).toBe(1);
    },
  );

  it('CA-03 (Estados): clicar em Adicionar com tudo inválido marca os dois campos', async () => {
    await abrir();
    // O clique é disparado sem mover o foco: nenhum campo foi tocado antes.
    entrada().value = '';
    entrada().dispatchEvent(new Event('input'));

    papel('Adicionar').click();

    expect(await erros()).toEqual([ERRO_PRODUTO, ERRO_QUANTIDADE]);
  });

  it('CA-03 (Estados): o erro aparece quando o campo é tocado e some ao corrigir', async () => {
    await abrir();

    await userEvent.tab();
    expect(await erros()).toEqual([ERRO_PRODUTO]);
    await userEvent.fill(entrada(), '0');
    await userEvent.tab();
    expect(await erros()).toEqual([ERRO_PRODUTO, ERRO_QUANTIDADE]);

    await escolher('Café');
    await userEvent.fill(entrada(), '2');
    expect(await erros()).toEqual([]);
  });

  it('CA-03 (Estado vazio): sem produtos há só a opção desabilitada e não dá para adicionar', async () => {
    await abrir([]);
    const select = await selecao();
    await select.open();

    const opcoes = await select.getOptions();
    expect(opcoes.length).toBe(1);
    expect(await opcoes[0].getText()).toBe('Nenhum produto disponível');
    expect(await opcoes[0].isDisabled()).toBe(true);

    await userEvent.keyboard('{Escape}');
    await adicionar();
    expect(await erros()).toEqual([ERRO_PRODUTO]);
    expect(abertos()).toBe(1);
  });

  it('CA-05: Voltar resolve null', async () => {
    const { resultado } = await abrir();

    await (await botao('Voltar')).click();

    await expect(resultado).resolves.toBeNull();
    expect(abertos()).toBe(0);
  });

  it('CA-05 (Suposições): pressionar Voltar não tira o foco do campo nem mostra erro', async () => {
    await abrir();
    const voltar = papel('Voltar');
    let solto = false;
    voltar.addEventListener('mouseup', () => (solto = true), { once: true });
    const pressionado = new Promise((resolver) =>
      voltar.addEventListener('mousedown', resolver, { once: true }),
    );

    // O atraso mantém o botão do mouse pressionado enquanto o estado é verificado.
    // A ação só começa quando alguém a aguarda: o then() a dispara sem bloquear o teste.
    const clique = userEvent.click(voltar, { delay: 1000 }).then(() => abertos());
    await pressionado;
    await new Promise((resolver) => setTimeout(resolver, 100));

    expect(document.activeElement).toBe(combo());
    expect(document.querySelectorAll('mat-error').length).toBe(0);
    expect(solto).toBe(false);

    expect(await clique).toBe(0);
  });

  it('CA-05: Esc resolve null mesmo com os campos preenchidos', async () => {
    const { resultado } = await abrir();
    await escolher('Café');

    await userEvent.keyboard('{Escape}');

    await expect(resultado).resolves.toBeNull();
  });

  it('CA-05: clique fora resolve null', async () => {
    const { resultado } = await abrir();

    await userEvent.click(elemento('.cdk-overlay-backdrop'), { position: { x: 5, y: 5 } });

    await expect(resultado).resolves.toBeNull();
    expect(abertos()).toBe(0);
  });

  it('CA-05 (Saídas): fechamento por código resolve null', async () => {
    const { resultado } = await abrir();

    TestBed.inject(MatDialog).closeAll();

    await expect(resultado).resolves.toBeNull();
  });

  it('CA-06: ao abrir, o foco está no campo Produto', async () => {
    await abrir();

    expect(document.activeElement).toBe(combo());
    expect(await (await selecao()).isFocused()).toBe(true);
  });

  it('CA-06 (Acessibilidade): o foco fica preso no diálogo', async () => {
    await abrir();

    for (const proximo of [entrada(), papel('Voltar'), papel('Adicionar'), combo()]) {
      await userEvent.tab();
      expect(document.activeElement).toBe(proximo);
    }
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(papel('Adicionar'));
  });

  it('CA-06 (Suposições): clicar no rótulo Produto não foca nem abre o campo', async () => {
    await abrir();

    await userEvent.click(elemento('mat-dialog-content label'));

    expect(document.activeElement).not.toBe(combo());
    expect(await (await selecao()).isOpen()).toBe(false);
  });

  it.each(['Voltar', 'Escape', 'clique fora', 'Adicionar'])(
    'CA-05 (Acessibilidade): ao fechar com %s, o foco volta ao botão que abriu',
    async (modo) => {
      const { resultado } = await abrir();

      if (modo === 'Escape') {
        await userEvent.keyboard('{Escape}');
      } else if (modo === 'clique fora') {
        await userEvent.click(elemento('.cdk-overlay-backdrop'), { position: { x: 5, y: 5 } });
      } else {
        if (modo === 'Adicionar') await escolher('Café');
        await (await botao(modo)).click();
      }
      await resultado;
      await fixture.whenStable();

      expect(document.activeElement).toBe(gatilho());
    },
  );

  it.each([
    [1280, 440],
    [479, 440],
    [477, 477 * 0.92],
    [360, 360 * 0.92],
  ])('CA-01 (Responsividade): em uma janela de %ipx a largura é %spx', async (janela, largura) => {
    await page.viewport(janela, 800);
    await abrir();

    const superficie = elemento('.mat-mdc-dialog-surface');
    expect(superficie.getBoundingClientRect().width).toBeCloseTo(largura, 0);
    const corpo = elemento('mat-dialog-content');
    expect(corpo.scrollWidth).toBe(corpo.clientWidth);
  });

  it('CA-01 (Estados): título 16px/700, campos em coluna com rótulo acima e rodapé à direita', async () => {
    await abrir();
    const estilo = (e: Element) => getComputedStyle(e);
    const caixa = (e: Element) => e.getBoundingClientRect();
    const titulo = elemento('h2');
    const [rotuloProduto, rotuloQuantidade] = Array.from(document.querySelectorAll('label'));
    const [campoProduto, campoQuantidade] = Array.from(document.querySelectorAll('mat-form-field'));
    const rodape = elemento('mat-dialog-actions');

    expect(estilo(titulo).fontSize).toBe('16px');
    expect(estilo(titulo).fontWeight).toBe('700');
    expect(normalizarTexto(rotuloProduto.textContent).replace(/\s+/g, ' ')).toBe('Produto *');
    expect(normalizarTexto(rotuloQuantidade.textContent).replace(/\s+/g, ' ')).toBe('Quantidade *');
    expect(estilo(rotuloProduto).fontSize).toBe('13px');
    expect(estilo(rotuloProduto).fontWeight).toBe('600');
    expect(caixa(campoProduto).top - caixa(rotuloProduto).bottom).toBeCloseTo(6, 0);
    expect(caixa(rotuloQuantidade).top - caixa(campoProduto).bottom).toBeCloseTo(16, 0);
    expect(caixa(campoQuantidade).top).toBeGreaterThan(caixa(rotuloQuantidade).bottom);
    expect(caixa(campoQuantidade).width).toBe(caixa(campoProduto).width);
    expect(estilo(rodape).borderTopWidth).toBe('1px');
    expect(estilo(rodape).borderTopStyle).toBe('solid');
    expect(estilo(titulo).paddingLeft).toBe('22px');
    expect(estilo(elemento('mat-dialog-content')).padding).toBe('0px 22px 22px');
    expect(estilo(rodape).padding).toBe('14px 22px');
    const voltar = caixa(papel('Voltar'));
    const principal = caixa(papel('Adicionar'));
    expect(principal.left - voltar.right).toBe(8);
    expect(caixa(rodape).right - principal.right).toBeCloseTo(22, 0);
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('cores no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const opacidadeDaCamada = (botaoElemento: Element) =>
      getComputedStyle(
        botaoElemento.querySelector('.mat-mdc-button-persistent-ripple')!,
        '::before',
      ).opacity;
    const bordas = () =>
      Array.from(document.querySelectorAll('mat-form-field .mdc-notched-outline__leading'));

    const texto = (opcao: Element) => opcao.querySelector('.mdc-list-item__primary-text')!;

    beforeEach(async () => {
      definirTema(tema);
      await abrir();
    });

    it('COR: CA-07 superfície, sombra, sobreposição, título, rótulos e borda do rodapé', () => {
      expect(corDe(elemento('.mat-mdc-dialog-surface'), 'background-color')).toBe(
        cor('--cor-superficie'),
      );
      const alfa = tema === 'claro' ? '0.25' : '0.5';
      expect(getComputedStyle(elemento('.mat-mdc-dialog-surface')).boxShadow).toBe(
        `rgba(0, 0, 0, ${alfa}) 0px 20px 60px 0px`,
      );
      expect(corDe(elemento('.cdk-overlay-backdrop'), 'background-color')).toBe(
        cor('--cor-sobreposicao'),
      );
      expect(corDe(elemento('h2'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(elemento('mat-dialog-content label'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(elemento('.obrigatorio'), 'color')).toBe(cor('--cor-erro-texto'));
      expect(corDe(elemento('mat-dialog-actions'), 'border-top-color')).toBe(cor('--cor-borda'));
    });

    it('COR: CA-07 campos em repouso e em foco, placeholder e texto digitado', async () => {
      const [produtoBorda, quantidadeBorda] = bordas();
      const [campoProduto] = Array.from(document.querySelectorAll('mat-form-field'));

      expect(corDe(produtoBorda, 'border-top-color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(campoProduto, 'outline-color')).toBe(cor('--cor-primaria-clara'));
      expect(corDe(quantidadeBorda, 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(elemento('.mat-mdc-select-placeholder'), 'color')).toBe(
        cor('--cor-texto-suave'),
      );
      expect(corDe(entrada(), 'color')).toBe(cor('--cor-texto'));
    });

    it('COR: CA-07 opções da seleção e valor escolhido', async () => {
      const select = await selecao();
      await select.open();
      const opcao = elemento('mat-option');
      expect(corDe(elemento('.superficie-sobreposta > *'), 'background-color')).toBe(
        cor('--cor-superficie'),
      );
      expect(corDe(opcao.querySelector('.mdc-list-item__primary-text')!, 'color')).toBe(
        cor('--cor-texto'),
      );

      await escolher('Café');
      expect(corDe(elemento('.mat-mdc-select-value-text'), 'color')).toBe(cor('--cor-texto'));
    });

    it('COR: CA-07 seta e borda do painel da seleção', async () => {
      const seta = () => elemento('.mat-mdc-select-arrow svg');
      expect(corDe(seta(), 'fill')).toBe(cor('--cor-texto'));

      await (await selecao()).open();

      const painel = elemento('.superficie-sobreposta > *');
      expect(corDe(painel, 'border-top-color')).toBe(cor('--cor-borda'));
      expect(getComputedStyle(painel).borderTopWidth).toBe('1px');
      expect(corDe(seta(), 'fill')).toBe(cor('--cor-texto'));
    });

    it('COR: CA-07 opção em hover', async () => {
      await (await selecao()).open();
      const opcao = document.querySelectorAll('mat-option')[1];

      await userEvent.hover(opcao);

      expect(corDe(opcao, 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(texto(opcao), 'color')).toBe(cor('--cor-texto'));
    });

    it('COR: CA-07 opção ativa por teclado', async () => {
      await (await selecao()).open();
      const [primeira, segunda] = Array.from(document.querySelectorAll('mat-option'));

      await userEvent.keyboard('{ArrowDown}');

      expect(combo().getAttribute('aria-activedescendant')).toBe(segunda.id);
      expect(corDe(segunda, 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(texto(segunda), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(primeira, 'background-color')).toBe('rgba(0, 0, 0, 0)');
    });

    it('COR: CA-07 opção selecionada, em repouso e em hover', async () => {
      await escolher('Café');
      await (await selecao()).open();
      const marcada = elemento('mat-option[aria-selected="true"]');
      const conferir = () => {
        expect(corDe(marcada, 'background-color')).toBe(cor('--cor-primaria'));
        expect(corDe(texto(marcada), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      };

      conferir();
      await userEvent.hover(marcada);
      conferir();
    });

    it('COR: CA-07 (Estado vazio) texto da opção desabilitada', async () => {
      TestBed.inject(MatDialog).closeAll();
      await fixture.whenStable();
      await abrir([]);
      await (await selecao()).open();

      expect(corDe(texto(elemento('mat-option')), 'color')).toBe(cor('--cor-texto'));
    });

    it('COR: CA-07 mensagens de erro e borda dos campos inválidos', async () => {
      await userEvent.fill(entrada(), '0');
      await adicionar();

      const mensagens = Array.from(document.querySelectorAll('mat-error'));
      expect(mensagens.length).toBe(2);
      for (const mensagem of mensagens) {
        expect(corDe(mensagem, 'color')).toBe(cor('--cor-erro-texto'));
      }
      for (const borda of bordas()) {
        expect(corDe(borda, 'border-top-color')).toBe(cor('--cor-erro'));
      }
    });

    it('COR: CA-07 botões em repouso e em hover, sem camada de estado', async () => {
      const voltar = papel('Voltar');
      const principal = papel('Adicionar');
      expect(corDe(voltar, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(voltar, 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(voltar, 'color')).toBe(cor('--cor-texto'));
      expect(corDe(principal, 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(principal, 'color')).toBe(cor('--cor-texto-sobre-primaria'));

      await userEvent.hover(voltar);
      expect(corDe(voltar, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(voltar, 'border-top-color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(voltar, 'color')).toBe(cor('--cor-primaria-texto'));
      expect(opacidadeDaCamada(voltar)).toBe('0');

      await userEvent.hover(principal);
      expect(corDe(principal, 'background-color')).toBe(cor('--cor-primaria-escura'));
      expect(corDe(principal, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(opacidadeDaCamada(principal)).toBe('0');
    });

    it('COR: CA-07 foco por teclado nos botões, sem camada de estado', async () => {
      await userEvent.tab();
      for (const nome of ['Voltar', 'Adicionar']) {
        await userEvent.tab();
        const focado = papel(nome);
        expect(document.activeElement).toBe(focado);
        expect(getComputedStyle(focado).outlineStyle).toBe('solid');
        expect(getComputedStyle(focado).outlineWidth).toBe('2px');
        expect(corDe(focado, 'outline-color')).toBe(cor('--cor-foco'));
        expect(opacidadeDaCamada(focado)).toBe('0');
      }
    });
  });
});
