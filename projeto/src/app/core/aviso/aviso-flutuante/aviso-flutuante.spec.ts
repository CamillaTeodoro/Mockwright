import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { AvisoService, OpcoesAviso } from '../aviso.service';

const MENSAGEM = 'Pedido #10483 confirmado.';

async function abrir(opcoes: OpcoesAviso = {}, mensagem = MENSAGEM) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  TestBed.inject(AvisoService).mostrar(mensagem, opcoes);
  TestBed.inject(ApplicationRef).tick();
  await expect.element(page.getByText(mensagem)).toBeVisible();
  const um = (seletor: string) => document.querySelector(seletor) as HTMLElement;
  const conteudo = um('app-aviso-flutuante');
  return {
    conteudo,
    container: um('mat-snack-bar-container'),
    // O elemento que pinta o fundo é a superfície que envolve o conteúdo.
    superficie: um('mat-snack-bar-container > div'),
    icone: () => um('app-aviso-flutuante mat-icon'),
    texto: um('app-aviso-flutuante span'),
    acao: () => um('app-aviso-flutuante button'),
  };
}

const COM_ACAO: OpcoesAviso = { tipo: 'sucesso', rotuloAcao: 'Desfazer' };

describe('AvisoFlutuante', () => {
  afterEach(async () => {
    await page.viewport(1280, 800);
  });

  it('Estados (Padrão): canto inferior direito, a 24px das bordas', async () => {
    const { superficie } = await abrir();
    const caixa = superficie.getBoundingClientRect();

    expect(document.documentElement.clientWidth - caixa.right).toBe(24);
    expect(window.innerHeight - caixa.bottom).toBe(24);
    expect(caixa.width).toBeLessThan(344);
  });

  it('Estados (Padrão): padding 12px 16px, raio 6px, 10px entre os elementos e sem sombra', async () => {
    const { conteudo, superficie, icone, texto, acao } = await abrir(COM_ACAO);
    const caixa = superficie.getBoundingClientRect();

    expect(getComputedStyle(conteudo).padding).toBe('12px 16px');
    expect(getComputedStyle(superficie).padding).toBe('0px');
    expect(getComputedStyle(superficie).borderRadius).toBe('6px');
    expect(getComputedStyle(superficie).boxShadow).toBe('none');
    expect(icone().getBoundingClientRect().left - caixa.left).toBe(16);
    expect(texto.getBoundingClientRect().left - icone().getBoundingClientRect().right).toBe(10);
    expect(acao().getBoundingClientRect().left - texto.getBoundingClientRect().right).toBeCloseTo(
      10,
      0,
    );
    expect(caixa.right - acao().getBoundingClientRect().right).toBeCloseTo(16, 0);
    expect(acao().getBoundingClientRect().top - caixa.top).toBe(12);
    expect(getComputedStyle(texto).fontSize).toBe('14px');
    expect(getComputedStyle(texto).fontFamily).toContain('Segoe UI');
  });

  it('Responsividade: até 760px ocupa a largura com 16px de margem, na parte inferior', async () => {
    await page.viewport(760, 700);
    const { superficie } = await abrir(COM_ACAO);
    const caixa = superficie.getBoundingClientRect();

    expect(caixa.left).toBe(16);
    expect(document.documentElement.clientWidth - caixa.right).toBe(16);
    expect(window.innerHeight - caixa.bottom).toBe(16);
  });

  it('Responsividade: em 360px a mensagem longa quebra sem transbordar', async () => {
    await page.viewport(360, 700);
    const { superficie, conteudo, acao } = await abrir(COM_ACAO, 'a'.repeat(200));
    const caixa = superficie.getBoundingClientRect();

    expect(caixa.left).toBe(16);
    expect(caixa.width).toBe(document.documentElement.clientWidth - 32);
    expect(conteudo.scrollWidth).toBeLessThanOrEqual(conteudo.clientWidth);
    expect(acao().getBoundingClientRect().right).toBeLessThanOrEqual(caixa.right);
  });

  it('Responsividade: acima de 760px não ocupa a largura da tela', async () => {
    await page.viewport(761, 700);
    const { superficie } = await abrir();
    const caixa = superficie.getBoundingClientRect();

    expect(document.documentElement.clientWidth - caixa.right).toBe(24);
    expect(caixa.width).toBeLessThan(344);
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    beforeEach(() => definirTema(tema));
    afterEach(async () => {
      await userEvent.unhover(document.body);
      definirTema('claro');
    });

    it('COR: CA-07 fundo, texto, ícone de sucesso e ação', async () => {
      const { superficie, texto, icone, acao } = await abrir(COM_ACAO);

      expect(corDe(superficie, 'background-color')).toBe(cor('--cor-inversa-fundo'));
      expect(corDe(texto, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(corDe(icone(), 'color')).toBe(cor('--cor-sucesso-clara'));
      expect(corDe(acao(), 'color')).toBe(cor('--cor-destaque'));
      expect(corDe(acao(), 'background-color')).toBe('rgba(0, 0, 0, 0)');
    });

    it('COR: Estados (Erro) ícone em destaque sobre o fundo inverso', async () => {
      const { superficie, texto, icone } = await abrir({ tipo: 'erro' });

      expect(corDe(icone(), 'color')).toBe(cor('--cor-destaque'));
      expect(corDe(superficie, 'background-color')).toBe(cor('--cor-inversa-fundo'));
      expect(corDe(texto, 'color')).toBe(cor('--cor-texto-sobre-primaria'));
    });

    it('COR: CA-07 ação com mouse em cima mantém as cores e não pinta camada de estado', async () => {
      const { acao } = await abrir(COM_ACAO);
      await userEvent.hover(acao());
      const camada = acao().querySelector('.mat-mdc-button-persistent-ripple') as HTMLElement;

      expect(corDe(acao(), 'color')).toBe(cor('--cor-destaque'));
      expect(corDe(acao(), 'background-color')).toBe('rgba(0, 0, 0, 0)');
      expect(getComputedStyle(camada, '::before').opacity).toBe('0');
    });

    it('COR: Acessibilidade ação com foco de teclado tem contorno para fundo escuro', async () => {
      const { acao } = await abrir(COM_ACAO);
      await userEvent.tab();
      const camada = acao().querySelector('.mat-mdc-button-persistent-ripple') as HTMLElement;

      expect(document.activeElement).toBe(acao());
      expect(getComputedStyle(acao()).outlineStyle).toBe('solid');
      expect(getComputedStyle(acao()).outlineWidth).toBe('2px');
      expect(corDe(acao(), 'outline-color')).toBe(cor('--cor-foco-sobre-escuro'));
      expect(corDe(acao(), 'color')).toBe(cor('--cor-destaque'));
      expect(getComputedStyle(camada, '::before').opacity).toBe('0');
    });
  });
});
