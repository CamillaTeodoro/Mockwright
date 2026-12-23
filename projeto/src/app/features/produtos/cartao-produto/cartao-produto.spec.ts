import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { TokenCor } from '../../../../testing/paleta';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { normalizarTexto } from '../../../../testing/texto';
import { Produto, SituacaoEstoque } from '../../../core/modelos';
import { CartaoProduto } from './cartao-produto';

const IMAGEM =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"%3E%3Crect width="4" height="3" fill="%23EADFCB"/%3E%3C/svg%3E';

const CAFE: Produto = {
  sku: '10231',
  nome: 'Café torrado em grãos 1 kg',
  categoria: 'Grãos',
  preco: 58.9,
  estoque: 412,
  percentualEstoque: 82,
  situacao: 'em-estoque',
  podeRepor: true,
  imagemUrl: IMAGEM,
};

async function criar(dados: Partial<Produto> = {}) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(CartaoProduto);
  const produto = { ...CAFE, ...dados };
  fixture.componentRef.setInput('produto', produto);
  const editados: Produto[] = [];
  const repostos: Produto[] = [];
  fixture.componentInstance.editar.subscribe((p) => editados.push(p));
  fixture.componentInstance.repor.subscribe((p) => repostos.push(p));
  await fixture.whenStable();

  const raiz = fixture.nativeElement as HTMLElement;
  raiz.style.display = 'block';
  raiz.style.width = '260px';
  const elemento = (seletor: string) => raiz.querySelector(seletor) as HTMLElement;
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const botao = (text: string) => loader.getHarness(MatButtonHarness.with({ text }));
  const editar = () => elemento('button[mat-stroked-button]') as HTMLButtonElement;
  const repor = () => elemento('button[mat-flat-button]') as HTMLButtonElement;
  return { fixture, raiz, elemento, loader, botao, editar, repor, produto, editados, repostos };
}

@Component({
  imports: [CartaoProduto],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: grid; grid-template-columns: 260px 260px; gap: 16px">
      <app-cartao-produto [produto]="curto" />
      <app-cartao-produto [produto]="longo" />
    </div>
  `,
})
class Grade {
  readonly curto: Produto = { ...CAFE, nome: 'Café' };
  readonly longo: Produto = {
    ...CAFE,
    sku: '2',
    nome: 'Café torrado em grãos especiais de origem única da serra, embalagem econômica de 1 kg',
  };
}

const TRANSPARENTE = 'rgba(0, 0, 0, 0)';
const caixa = (elemento: Element) => elemento.getBoundingClientRect();

describe('CartaoProduto', () => {
  it('CA-01: mostra categoria, SKU, nome, estoque, preço e etiqueta', async () => {
    const { raiz, elemento, loader } = await criar();

    await loader.getHarness(MatCardHarness);
    expect(elemento('mat-card').classList).toContain('mat-mdc-card-outlined');
    await expect.element(page.getByText('Grãos · SKU 10231')).toBeVisible();
    await expect.element(page.getByRole('heading', { level: 3, name: CAFE.nome })).toBeVisible();
    await expect.element(page.getByText('412 un.')).toBeVisible();
    expect(normalizarTexto(elemento('.preco').textContent)).toBe('R$ 58,90');
    await expect.element(page.getByText('Em estoque')).toBeVisible();
    await expect
      .element(page.getByRole('img', { name: `Foto do produto: ${CAFE.nome}` }))
      .toBeVisible();
    expect(raiz.querySelector('img')?.getAttribute('src')).toBe(IMAGEM);
    const barra = elemento('mat-progress-bar');
    expect(barra.getAttribute('aria-valuenow')).toBe('82');
  });

  it('CA-01: sem imagem, mantém a descrição da foto no espaço reservado', async () => {
    const { raiz } = await criar({ imagemUrl: null });

    expect(raiz.querySelector('img')).toBeNull();
    await expect
      .element(page.getByRole('img', { name: `Foto do produto: ${CAFE.nome}` }))
      .toBeVisible();
  });

  it('CA-01: acompanha a troca do produto', async () => {
    const { fixture, elemento, editar, editados } = await criar();
    const leite = { ...CAFE, nome: 'Leite', sku: '20417', categoria: 'Laticínios', preco: 3214.9 };
    fixture.componentRef.setInput('produto', leite);
    await fixture.whenStable();

    expect(elemento('.origem').textContent?.trim()).toBe('Laticínios · SKU 20417');
    expect(normalizarTexto(elemento('.preco').textContent)).toBe('R$ 3.214,90');
    expect(editar().getAttribute('aria-label')).toBe('Editar Leite');
    editar().click();
    expect(editados).toEqual([leite]);
  });

  it.each<[SituacaoEstoque, string]>([
    ['em-estoque', 'Em estoque'],
    ['estoque-baixo', 'Estoque baixo'],
    ['em-falta', 'Em falta'],
  ])('CA-02: situação %s mostra "%s"', async (situacao, rotulo) => {
    await criar({ situacao });

    await expect.element(page.getByText(rotulo, { exact: true })).toBeVisible();
  });

  it('CA-03: "Editar" emite o produto', async () => {
    const { botao, produto, editados, repostos } = await criar();
    await (await botao('Editar')).click();

    expect(editados).toEqual([produto]);
    expect(editados[0]).toBe(produto);
    expect(repostos).toEqual([]);
  });

  it('CA-04: "Repor" habilitado emite o produto', async () => {
    const { botao, produto, editados, repostos } = await criar({ podeRepor: true });
    const repor = await botao('Repor');

    expect(await repor.isDisabled()).toBe(false);
    await repor.click();
    expect(repostos).toEqual([produto]);
    expect(repostos[0]).toBe(produto);
    expect(editados).toEqual([]);
  });

  it('CA-05: sem poder repor, "Repor" fica desabilitado, a 45%, e não emite', async () => {
    const { botao, repor, repostos } = await criar({ podeRepor: false });
    const harness = await botao('Repor');

    expect(await harness.isDisabled()).toBe(true);
    await harness.click();
    repor().click();
    expect(repostos).toEqual([]);
    expect(getComputedStyle(repor()).opacity).toBe('0.45');
    expect(await (await botao('Editar')).isDisabled()).toBe(false);
  });

  it('CA-06: é um article com o nome do produto', async () => {
    await criar();

    await expect.element(page.getByRole('article', { name: CAFE.nome, exact: true })).toBeVisible();
  });

  it('Interação: botões têm nomes com o produto e texto visível curto', async () => {
    const { editar, repor } = await criar();

    await expect.element(page.getByRole('button', { name: `Editar ${CAFE.nome}` })).toBeVisible();
    await expect.element(page.getByRole('button', { name: `Repor ${CAFE.nome}` })).toBeVisible();
    expect(editar().textContent?.trim()).toBe('Editar');
    expect(repor().textContent?.trim()).toBe('Repor');
  });

  it('Interação: teclado percorre Editar e depois Repor, e aciona os dois', async () => {
    const { editar, repor, editados, repostos } = await criar();

    await userEvent.tab();
    expect(document.activeElement).toBe(editar());
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    expect(document.activeElement).toBe(repor());
    await userEvent.keyboard(' ');

    expect(editados).toHaveLength(1);
    expect(repostos).toHaveLength(1);
  });

  it('Estados (padrão): sem padding externo, imagem 4:3 e etiqueta a 10px do topo e da esquerda', async () => {
    const { elemento } = await criar();
    const cartao = elemento('mat-card');
    const imagem = caixa(elemento('app-imagem-produto'));
    const chip = caixa(elemento('app-etiqueta mat-chip'));
    const estilo = getComputedStyle(cartao);

    expect(estilo.padding).toBe('0px');
    expect(estilo.flexDirection).toBe('column');
    expect(estilo.borderTopLeftRadius).toBe('10px');
    expect(imagem.left).toBeCloseTo(caixa(cartao).left + 1, 0);
    expect(imagem.width).toBeCloseTo(caixa(cartao).width - 2, 0);
    expect(imagem.height).toBeCloseTo((imagem.width * 3) / 4, 0);
    expect(chip.top - imagem.top).toBeCloseTo(10, 0);
    expect(chip.left - imagem.left).toBeCloseTo(10, 0);
  });

  it('Estados (padrão): medidas e fontes do corpo e do rodapé', async () => {
    const { elemento, editar, repor } = await criar();
    const corpo = getComputedStyle(elemento('mat-card-content'));
    const rodape = getComputedStyle(elemento('mat-card-actions'));
    const fonte = (seletor: string) => {
      const { fontSize, fontWeight } = getComputedStyle(elemento(seletor));
      return `${fontSize} ${fontWeight}`;
    };

    expect(corpo.padding).toBe('14px 16px');
    expect(corpo.rowGap).toBe('6px');
    expect(fonte('.origem')).toBe('12px 400');
    expect(fonte('h3')).toBe('14px 700');
    expect(fonte('.preco')).toBe('18px 700');
    expect(getComputedStyle(elemento('.preco')).marginTop).toBe('4px');
    expect(rodape.padding).toBe('12px 16px');
    expect(rodape.borderTopWidth).toBe('1px');
    expect(caixa(repor()).left - caixa(editar()).right).toBeCloseTo(8, 0);
    expect(caixa(repor()).width).toBeCloseTo(caixa(editar()).width, 0);
    expect(caixa(editar()).left - caixa(elemento('mat-card-actions')).left).toBeCloseTo(16, 0);
    expect(caixa(elemento('mat-card-actions')).right - caixa(repor()).right).toBeCloseTo(16, 0);
  });

  it('Estados (padrão): o conteúdo é cortado nos cantos arredondados (pixels)', async () => {
    const { raiz } = await criar({ imagemUrl: null });
    // Fundo de contraste atrás do cartão, só para o teste.
    raiz.style.backgroundColor = 'rgb(255, 0, 255)';

    const base64 = await page.screenshot({ element: raiz, base64: true, save: false });
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const foto = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const tela = new OffscreenCanvas(foto.width, foto.height).getContext('2d')!;
    tela.drawImage(foto, 0, 0);
    const pixel = (x: number, y: number) => [...tela.getImageData(x, y, 1, 1).data.slice(0, 3)];
    const meio = Math.round(foto.width / 2);

    // A captura pode variar 1 ou 2 níveis por canal.
    const confere = (lido: number[], esperado: number[]) =>
      lido.forEach((canal, i) => expect(Math.abs(canal - esperado[i])).toBeLessThanOrEqual(3));

    // (1,1) está dentro da borda de 1px, onde a imagem começa, e fora da curva do canto:
    // sem o corte, teria a cor do espaço da imagem.
    expect(foto.width).toBe(260);
    confere(pixel(1, 1), [255, 0, 255]);
    confere(pixel(foto.width - 2, 1), [255, 0, 255]);
    confere(pixel(meio, 8), [220, 237, 234]);
  });

  it('Responsividade: cartões acompanham a linha da grade, rodapés embaixo e nome em 2 linhas', async () => {
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    const fixture = TestBed.createComponent(Grade);
    await fixture.whenStable();
    const raiz = fixture.nativeElement as HTMLElement;
    const [curto, longo] = [...raiz.querySelectorAll('mat-card')];
    const [tituloCurto, tituloLongo] = [...raiz.querySelectorAll('h3')];
    const [rodapeCurto, rodapeLongo] = [...raiz.querySelectorAll('mat-card-actions')];

    expect(caixa(tituloLongo).height).toBeCloseTo(caixa(tituloCurto).height * 2, 0);
    expect(tituloLongo.scrollHeight).toBeGreaterThan(tituloLongo.clientHeight);
    expect(getComputedStyle(tituloLongo).webkitLineClamp).toBe('2');
    expect(caixa(curto).height).toBeCloseTo(caixa(longo).height, 0);
    expect(caixa(rodapeCurto).bottom).toBeCloseTo(caixa(curto).bottom - 1, 0);
    expect(caixa(rodapeCurto).top).toBeCloseTo(caixa(rodapeLongo).top, 0);
  });

  it('Responsividade: nome sem espaços quebra dentro da célula', async () => {
    const { elemento } = await criar({ nome: 'X'.repeat(120) });

    expect(caixa(elemento('mat-card')).width).toBeCloseTo(260, 0);
    expect(elemento('h3').scrollWidth).toBeLessThanOrEqual(elemento('h3').clientWidth);
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    const cor = (token: TokenCor) => corDaPaleta(token, tema);
    const camada = (botao: HTMLElement) =>
      getComputedStyle(botao.querySelector('.mat-mdc-button-persistent-ripple')!, '::before')
        .opacity;

    beforeEach(() => definirTema(tema));
    afterEach(async () => {
      definirTema('claro');
      await userEvent.unhover(document.body);
    });

    it('COR: CA-07 cartão, textos e borda do rodapé', async () => {
      const { elemento } = await criar();

      expect(corDe(elemento('mat-card'), 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(elemento('mat-card'), 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(elemento('.origem'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(elemento('h3'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(elemento('.preco'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(elemento('app-barra-estoque span'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(elemento('mat-card-actions'), 'border-top-color')).toBe(cor('--cor-borda'));
    });

    it.each<[SituacaoEstoque, string, TokenCor, TokenCor, TokenCor | null]>([
      ['em-estoque', 'Em estoque', '--cor-sucesso-texto', '--cor-sucesso-fundo', '--cor-sucesso'],
      [
        'estoque-baixo',
        'Estoque baixo',
        '--cor-alerta-texto',
        '--cor-alerta-fundo',
        '--cor-destaque',
      ],
      ['em-falta', 'Em falta', '--cor-erro-texto', '--cor-erro-fundo', null],
    ])(
      'COR: CA-02 situação %s nas cores da etiqueta e da barra',
      async (situacao, rotulo, texto, fundo, barra) => {
        const { elemento } = await criar({ situacao });
        const etiqueta = page.getByText(rotulo, { exact: true }).element();
        const preenchimento = elemento('.mdc-linear-progress__primary-bar > span');

        expect(corDe(etiqueta, 'color')).toBe(cor(texto));
        expect(corDe(elemento('app-etiqueta mat-chip'), 'background-color')).toBe(cor(fundo));
        expect(corDe(preenchimento, 'border-top-color')).toBe(barra ? cor(barra) : TRANSPARENTE);
      },
    );

    it('COR: CA-07 botões primário e secundário', async () => {
      const { editar, repor } = await criar();

      expect(corDe(repor(), 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(repor(), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(corDe(editar(), 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(editar(), 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(editar(), 'color')).toBe(cor('--cor-texto'));
    });

    it('COR: CA-07 hover do botão primário, sem camada de estado', async () => {
      const { repor } = await criar();
      await userEvent.hover(repor());

      expect(corDe(repor(), 'background-color')).toBe(cor('--cor-primaria-escura'));
      expect(corDe(repor(), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(camada(repor())).toBe('0');
    });

    it('COR: CA-07 hover do botão secundário, sem camada de estado', async () => {
      const { editar } = await criar();
      await userEvent.hover(editar());

      expect(corDe(editar(), 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(editar(), 'border-top-color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(editar(), 'color')).toBe(cor('--cor-primaria-texto'));
      expect(camada(editar())).toBe('0');
    });

    it('COR: Interação foco dos botões com --cor-foco, sem camada de estado', async () => {
      const { editar, repor } = await criar();

      for (const botao of [editar(), repor()]) {
        await userEvent.tab();
        expect(document.activeElement).toBe(botao);
        expect(getComputedStyle(botao).outlineStyle).toBe('solid');
        expect(corDe(botao, 'outline-color')).toBe(cor('--cor-foco'));
        expect(camada(botao)).toBe('0');
      }
    });

    it('COR: CA-05 "Repor" desabilitado mantém as cores com opacidade .45', async () => {
      const { repor } = await criar({ podeRepor: false });

      expect(corDe(repor(), 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(repor(), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(getComputedStyle(repor()).opacity).toBe('0.45');
    });
  });
});
