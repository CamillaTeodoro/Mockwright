import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatIconHarness } from '@angular/material/icon/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { abrirModalConfirmacao } from './abrir-modal-confirmacao';
import { DadosModalConfirmacao } from './dados-modal-confirmacao';

const DADOS: DadosModalConfirmacao = {
  titulo: 'Cancelar 2 pedidos?',
  mensagem: 'Os clientes serão avisados por e-mail. Esta ação não pode ser desfeita.',
  rotuloConfirmar: 'Cancelar pedidos',
};

@Component({
  selector: 'app-hospedeiro',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button type="button" (click)="abrir()">Abrir</button>`,
})
class Hospedeiro {
  private readonly dialog = inject(MatDialog);
  dados = DADOS;
  resultado?: Promise<boolean>;

  abrir(): void {
    this.resultado = abrirModalConfirmacao(this.dialog, this.dados);
  }
}

describe('ModalConfirmacao', () => {
  let fixture: ComponentFixture<Hospedeiro>;

  const gatilho = () => (fixture.nativeElement as HTMLElement).querySelector('button')!;
  const raiz = () => TestbedHarnessEnvironment.documentRootLoader(fixture);
  const dialogo = () => raiz().getHarness(MatDialogHarness);
  const botao = async (nome: string) =>
    (await dialogo()).getHarness(MatButtonHarness.with({ text: nome }));
  const elemento = <T extends Element = HTMLElement>(seletor: string): T => {
    const achado = document.querySelector<T>(seletor);
    expect(achado, seletor).not.toBeNull();
    return achado as T;
  };
  const papel = (nome: string) =>
    page.getByRole('button', { name: nome, exact: true }).element() as HTMLElement;
  const abertos = () => TestBed.inject(MatDialog).openDialogs.length;

  // Devolve a promessa do resultado dentro de um objeto: solta, o `await abrir()`
  // só terminaria quando o diálogo fechasse.
  async function abrir(dados: DadosModalConfirmacao = DADOS) {
    fixture.componentInstance.dados = dados;
    await userEvent.click(gatilho());
    await fixture.whenStable();
    return { resultado: fixture.componentInstance.resultado! };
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

  it('CA-01: tem papel alertdialog, nome igual ao título, mensagem e os dois botões', async () => {
    await abrir();

    const harness = await dialogo();
    expect(await harness.getRole()).toBe('alertdialog');
    expect(
      page.getByRole('alertdialog', { name: DADOS.titulo, exact: true }).query(),
    ).not.toBeNull();
    const container = elemento('mat-dialog-container');
    expect(container.getAttribute('aria-modal')).toBe('true');
    const descricao = document.getElementById(container.getAttribute('aria-describedby')!);
    expect(descricao?.textContent?.trim()).toBe(DADOS.mensagem);
    const botoes = await harness.getAllHarnesses(MatButtonHarness);
    expect(await Promise.all(botoes.map((b) => b.getText()))).toEqual([
      'Voltar',
      'Cancelar pedidos',
    ]);
  });

  it('CA-01 (Acessibilidade): o ícone warning fica oculto para leitores de tela', async () => {
    await abrir();

    const icone = await (await dialogo()).getHarness(MatIconHarness);
    expect(await icone.getName()).toBe('warning');
    expect(await (await icone.host()).getAttribute('aria-hidden')).toBe('true');
  });

  it('CA-02: confirmar resolve true e fecha o diálogo', async () => {
    const { resultado } = await abrir();

    await (await botao('Cancelar pedidos')).click();

    await expect(resultado).resolves.toBe(true);
    expect(abertos()).toBe(0);
  });

  it('CA-03: Voltar resolve false e fecha o diálogo', async () => {
    const { resultado } = await abrir();

    await (await botao('Voltar')).click();

    await expect(resultado).resolves.toBe(false);
    expect(abertos()).toBe(0);
  });

  it('CA-04: Esc resolve false', async () => {
    const { resultado } = await abrir();

    await userEvent.keyboard('{Escape}');

    await expect(resultado).resolves.toBe(false);
    expect(abertos()).toBe(0);
  });

  it('CA-04: clique fora resolve false', async () => {
    const { resultado } = await abrir();

    await userEvent.click(elemento('.cdk-overlay-backdrop'), { position: { x: 5, y: 5 } });

    await expect(resultado).resolves.toBe(false);
    expect(abertos()).toBe(0);
  });

  it('CA-04 (Propósito): fechamento por código, sem resposta, resolve false', async () => {
    const { resultado } = await abrir();

    TestBed.inject(MatDialog).closeAll();

    await expect(resultado).resolves.toBe(false);
  });

  it('CA-05: ao abrir, o foco está no botão Voltar', async () => {
    await abrir();

    expect(await (await botao('Voltar')).isFocused()).toBe(true);
  });

  it('CA-05 (Acessibilidade): o foco fica preso no diálogo', async () => {
    await abrir();
    const voltar = papel('Voltar');
    const confirmar = papel('Cancelar pedidos');

    await userEvent.tab();
    expect(document.activeElement).toBe(confirmar);
    await userEvent.tab();
    expect(document.activeElement).toBe(voltar);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(confirmar);
  });

  it.each(['Voltar', 'Cancelar pedidos'])(
    'CA-02 (Acessibilidade): ao fechar com %s, o foco volta ao elemento que abriu',
    async (nome) => {
      const { resultado } = await abrir();

      await (await botao(nome)).click();
      await resultado;
      await fixture.whenStable();

      expect(document.activeElement).toBe(gatilho());
    },
  );

  it('CA-02 (Acessibilidade): Enter no botão de confirmar resolve true', async () => {
    const { resultado } = await abrir();

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');

    await expect(resultado).resolves.toBe(true);
  });

  it('CA-06: sem rotuloVoltar mostra "Voltar"; com ele, mostra o texto recebido', async () => {
    await abrir();
    expect(papel('Voltar').textContent?.trim()).toBe('Voltar');
    TestBed.inject(MatDialog).closeAll();
    await fixture.whenStable();

    await abrir({ ...DADOS, rotuloVoltar: 'Manter pedidos' });
    expect(papel('Manter pedidos').textContent?.trim()).toBe('Manter pedidos');
    expect(page.getByRole('button', { name: 'Voltar', exact: true }).query()).toBeNull();
  });

  it('CA-06 (Suposições): rotuloVoltar vazio usa "Voltar"', async () => {
    await abrir({ ...DADOS, rotuloVoltar: '' });

    expect(papel('Voltar').textContent?.trim()).toBe('Voltar');
  });

  it.each([
    [1280, 440],
    [479, 440],
    [477, 477 * 0.92],
    [360, 360 * 0.92],
  ])(
    'CA-01 (Estados e Responsividade): em uma janela de %ipx a largura é %spx',
    async (janela, largura) => {
      await page.viewport(janela, 800);
      await abrir();

      const superficie = elemento('.mat-mdc-dialog-surface');
      expect(superficie.getBoundingClientRect().width).toBeCloseTo(largura, 0);
    },
  );

  it('CA-01 (Estados): medidas do corpo, do círculo, dos textos e do rodapé', async () => {
    await abrir();
    const corpo = elemento('mat-dialog-content');
    const circulo = elemento('.circulo');
    const icone = elemento('.circulo mat-icon');
    const titulo = elemento('h2');
    const mensagem = elemento('mat-dialog-content p');
    const rodape = elemento('mat-dialog-actions');
    const estilo = (e: Element) => getComputedStyle(e);
    const caixa = (e: Element) => e.getBoundingClientRect();

    expect(estilo(corpo).padding).toBe('22px');
    expect(caixa(titulo).left - caixa(circulo).right).toBe(14);
    expect(caixa(circulo).width).toBe(40);
    expect(caixa(circulo).height).toBe(40);
    expect(caixa(icone).width).toBe(20);
    expect(estilo(icone).fontSize).toBe('20px');
    expect(estilo(titulo).fontSize).toBe('16px');
    expect(estilo(titulo).fontWeight).toBe('700');
    expect(caixa(mensagem).top - caixa(titulo).bottom).toBe(6);
    expect(estilo(rodape).padding).toBe('14px 22px');
    expect(estilo(rodape).borderTopWidth).toBe('1px');

    const voltar = caixa(papel('Voltar'));
    const confirmar = caixa(papel('Cancelar pedidos'));
    expect(confirmar.left - voltar.right).toBe(8);
    expect(caixa(rodape).right - confirmar.right).toBe(22);
  });

  it('CA-01 (Estados): o círculo é pintado redondo e a superfície tem raio 10px', async () => {
    await abrir();
    const circulo = elemento('.circulo');
    const { left, top, width } = circulo.getBoundingClientRect();

    expect(document.elementFromPoint(left + 2, top + 2)).not.toBe(circulo);
    expect(document.elementFromPoint(left + width / 2, top + 2)).toBe(circulo);
    expect(getComputedStyle(elemento('.mat-mdc-dialog-surface')).borderRadius).toBe('10px');
  });

  it('CA-01 (Responsividade): textos longos quebram linha sem rolagem horizontal', async () => {
    await page.viewport(360, 800);
    await abrir({ ...DADOS, titulo: 'T'.repeat(120), mensagem: 'm'.repeat(200) });

    const corpo = elemento('mat-dialog-content');
    expect(corpo.scrollWidth).toBe(corpo.clientWidth);
    expect(elemento('h2').getBoundingClientRect().height).toBeGreaterThan(30);
    expect(elemento('.circulo').getBoundingClientRect().width).toBe(40);
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('cores no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const opacidadeDaCamada = (botaoElemento: Element) =>
      getComputedStyle(
        botaoElemento.querySelector('.mat-mdc-button-persistent-ripple')!,
        '::before',
      ).opacity;

    beforeEach(async () => {
      definirTema(tema);
      await abrir();
    });

    it('COR: CA-07 superfície, sobreposição e sombra', () => {
      const superficie = elemento('.mat-mdc-dialog-surface');
      expect(corDe(superficie, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(elemento('.cdk-overlay-backdrop'), 'background-color')).toBe(
        cor('--cor-sobreposicao'),
      );
      const alfa = tema === 'claro' ? '0.25' : '0.5';
      expect(getComputedStyle(superficie).boxShadow).toBe(
        `rgba(0, 0, 0, ${alfa}) 0px 20px 60px 0px`,
      );
    });

    it('COR: CA-07 círculo, ícone, título, mensagem e borda do rodapé', () => {
      expect(corDe(elemento('.circulo'), 'background-color')).toBe(cor('--cor-erro-fundo'));
      expect(corDe(elemento('.circulo mat-icon'), 'color')).toBe(cor('--cor-erro-texto'));
      expect(corDe(elemento('h2'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(elemento('mat-dialog-content p'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(elemento('mat-dialog-actions'), 'border-top-color')).toBe(cor('--cor-borda'));
    });

    it('COR: CA-07 botões em repouso', () => {
      const voltar = papel('Voltar');
      const confirmar = papel('Cancelar pedidos');

      expect(corDe(voltar, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(voltar, 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(voltar, 'color')).toBe(cor('--cor-texto'));
      expect(corDe(confirmar, 'background-color')).toBe(cor('--cor-erro'));
      expect(corDe(confirmar, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    });

    it('COR: CA-07 hover dos botões, sem camada de estado', async () => {
      const voltar = papel('Voltar');
      await userEvent.hover(voltar);
      expect(corDe(voltar, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(voltar, 'border-top-color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(voltar, 'color')).toBe(cor('--cor-primaria-texto'));
      expect(opacidadeDaCamada(voltar)).toBe('0');

      const confirmar = papel('Cancelar pedidos');
      await userEvent.hover(confirmar);
      expect(corDe(confirmar, 'background-color')).toBe(cor('--cor-erro'));
      expect(corDe(confirmar, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(opacidadeDaCamada(confirmar)).toBe('0');
    });

    it('COR: CA-07 foco por teclado nos dois botões, sem camada de estado', async () => {
      await userEvent.tab();
      await userEvent.tab();
      for (const nome of ['Voltar', 'Cancelar pedidos']) {
        const focado = papel(nome);
        expect(document.activeElement).toBe(focado);
        expect(getComputedStyle(focado).outlineStyle).toBe('solid');
        expect(getComputedStyle(focado).outlineWidth).toBe('2px');
        expect(corDe(focado, 'outline-color')).toBe(cor('--cor-foco'));
        expect(opacidadeDaCamada(focado)).toBe('0');
        await userEvent.tab();
      }
    });
  });
});
