import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ApplicationRef, ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatSnackBarHarness } from '@angular/material/snack-bar/testing';
import { page, userEvent } from 'vitest/browser';
import { provedoresDeTeste } from '../../../testing/provedores';
import { AvisoService } from './aviso.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<button type="button">Antes</button>`,
})
class Pagina {}

const CONFIRMADO = 'Pedido #10483 confirmado.';

async function preparar() {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(Pagina);
  await fixture.whenStable();
  const servico = TestBed.inject(AvisoService);
  const loader = TestbedHarnessEnvironment.documentRootLoader(fixture);
  return { fixture, servico, loader };
}

const avisos = () => Array.from(document.querySelectorAll('app-aviso-flutuante'));
const botaoAcao = () => page.getByRole('button', { name: 'Desfazer' });

/** Renderiza e escoa os temporizadores falsos pelo tempo informado. */
async function avancar(ms: number) {
  TestBed.inject(ApplicationRef).tick();
  await vi.advanceTimersByTimeAsync(ms);
}

describe('AvisoService', () => {
  afterEach(() => vi.useRealTimers());

  it('CA-01: mostra a mensagem na tela com o ícone de sucesso', async () => {
    const { servico } = await preparar();
    servico.mostrar(CONFIRMADO, { tipo: 'sucesso' });

    await expect.element(page.getByText(CONFIRMADO)).toBeVisible();
    const icone = document.querySelector('app-aviso-flutuante mat-icon') as HTMLElement;
    expect(icone.textContent?.trim()).toBe('check');
    expect(icone.getBoundingClientRect().width).toBe(16);
  });

  it('CA-02: o aviso permanece até 4 s e depois sai da tela', async () => {
    const { servico } = await preparar();
    vi.useFakeTimers();
    servico.mostrar(CONFIRMADO);
    await avancar(0);
    await avancar(3900);
    expect(avisos()).toHaveLength(1);

    await avancar(100);
    await avancar(100);
    expect(avisos()).toHaveLength(0);
    expect(document.body.textContent).not.toContain(CONFIRMADO);
  });

  it('CA-03: clicar em "Desfazer" chama aoAcionar uma vez e fecha o aviso', async () => {
    const { servico, loader } = await preparar();
    const aoAcionar = vi.fn();
    servico.mostrar(CONFIRMADO, { rotuloAcao: 'Desfazer', aoAcionar });

    await userEvent.click(botaoAcao());

    await expect.poll(() => avisos().length).toBe(0);
    expect(aoAcionar).toHaveBeenCalledTimes(1);
    expect(await loader.getAllHarnesses(MatSnackBarHarness)).toHaveLength(0);
  });

  it('CA-03: a ação é alcançável por Tab e acionável por Enter', async () => {
    const { servico } = await preparar();
    const aoAcionar = vi.fn();
    servico.mostrar(CONFIRMADO, { rotuloAcao: 'Desfazer', aoAcionar });
    await expect.element(botaoAcao()).toBeVisible();

    (page.getByRole('button', { name: 'Antes' }).element() as HTMLElement).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(botaoAcao().element());
    await userEvent.keyboard('{Enter}');

    await expect.poll(() => avisos().length).toBe(0);
    expect(aoAcionar).toHaveBeenCalledTimes(1);
  });

  it('CA-03: fechar pelo tempo não chama aoAcionar', async () => {
    const { servico } = await preparar();
    const aoAcionar = vi.fn();
    vi.useFakeTimers();
    servico.mostrar(CONFIRMADO, { rotuloAcao: 'Desfazer', aoAcionar });
    await avancar(0);
    await avancar(4000);
    await avancar(100);

    expect(avisos()).toHaveLength(0);
    expect(aoAcionar).not.toHaveBeenCalled();
  });

  it('Suposições: ação sem aoAcionar apenas fecha o aviso', async () => {
    const { servico } = await preparar();
    servico.mostrar(CONFIRMADO, { rotuloAcao: 'Desfazer' });

    await userEvent.click(botaoAcao());

    await expect.poll(() => avisos().length).toBe(0);
  });

  it('CA-04: sem rotuloAcao não há botão no aviso', async () => {
    const { servico, loader } = await preparar();
    servico.mostrar(CONFIRMADO, { aoAcionar: vi.fn() });
    const aviso = await loader.getHarness(MatSnackBarHarness);

    expect(await aviso.hasAction()).toBe(false);
    expect(avisos()[0].querySelector('button')).toBeNull();
  });

  it('Suposições: rotuloAcao vazio não mostra botão', async () => {
    const { servico, loader } = await preparar();
    servico.mostrar(CONFIRMADO, { rotuloAcao: '' });
    const aviso = await loader.getHarness(MatSnackBarHarness);

    expect(await aviso.hasAction()).toBe(false);
  });

  it('CA-05: duas chamadas seguidas deixam só a segunda mensagem', async () => {
    const { servico, loader } = await preparar();
    const aoAcionar = vi.fn();
    servico.mostrar('Primeira mensagem', { rotuloAcao: 'Desfazer', aoAcionar });
    servico.mostrar('Segunda mensagem');

    await expect.element(page.getByText('Segunda mensagem')).toBeVisible();
    await expect.poll(() => avisos().length).toBe(1);
    expect(document.body.textContent).not.toContain('Primeira mensagem');
    expect(await loader.getAllHarnesses(MatSnackBarHarness)).toHaveLength(1);
    expect(aoAcionar).not.toHaveBeenCalled();
  });

  it('CA-06: tipo neutro, que é o padrão, não tem ícone', async () => {
    const { servico } = await preparar();
    servico.mostrar('Aviso neutro', { tipo: 'neutro' });
    await expect.element(page.getByText('Aviso neutro')).toBeVisible();
    expect(avisos()[0].querySelector('mat-icon')).toBeNull();

    servico.mostrar('Sem tipo');
    await expect.element(page.getByText('Sem tipo')).toBeVisible();
    await expect.poll(() => avisos().length).toBe(1);
    expect(avisos()[0].querySelector('mat-icon')).toBeNull();
  });

  it('Estados (Erro): mostra o ícone error', async () => {
    const { servico } = await preparar();
    servico.mostrar('Falhou.', { tipo: 'erro' });

    await expect.element(page.getByText('Falhou.')).toBeVisible();
    expect(avisos()[0].querySelector('mat-icon')?.textContent?.trim()).toBe('error');
  });

  it.each([
    ['sucesso', 'polite'],
    ['neutro', 'polite'],
    ['erro', 'assertive'],
  ] as const)('Acessibilidade: tipo %s é anunciado como %s', async (tipo, politeness) => {
    const { servico, loader } = await preparar();
    servico.mostrar('Anúncio', { tipo });
    const aviso = await loader.getHarness(MatSnackBarHarness);

    expect(await aviso.getAriaLive()).toBe(politeness);
    await expect
      .poll(() => document.querySelector('mat-snack-bar-container [aria-live]')?.textContent)
      .toContain('Anúncio');
  });

  it('Acessibilidade: o ícone é oculto a leitores de tela e o foco não é roubado', async () => {
    const { servico } = await preparar();
    const antes = page.getByRole('button', { name: 'Antes' }).element() as HTMLElement;
    antes.focus();

    servico.mostrar(CONFIRMADO, { tipo: 'sucesso', rotuloAcao: 'Desfazer' });
    await expect
      .poll(() => document.querySelector('mat-snack-bar-container [aria-live] app-aviso-flutuante'))
      .toBeTruthy();

    expect(document.activeElement).toBe(antes);
    expect(avisos()[0].querySelector('mat-icon')?.getAttribute('aria-hidden')).toBe('true');
  });
});
