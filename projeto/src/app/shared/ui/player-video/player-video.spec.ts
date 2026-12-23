import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatIconHarness } from '@angular/material/icon/testing';
import { MockInstance } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { PlayerVideo } from './player-video';

const DESCRICAO = 'Prateleiras com caixas separadas';
// Capa quadrada e vermelha: mostra se a imagem cobre a caixa 16:9.
const CAPA = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#ff0000"/></svg>',
)}`;
const LEGENDA = 'data:text/vtt,WEBVTT';

const enderecos: string[] = [];

/** Endereço de vídeo que fica carregando, sem disparar error. */
function videoPendente(): string {
  const endereco = URL.createObjectURL(new MediaSource());
  enderecos.push(endereco);
  return endereco;
}

/** Vídeo WebM real e curto, gravado de um canvas. */
async function videoReal(): Promise<string> {
  const tela = document.createElement('canvas');
  tela.width = 32;
  tela.height = 18;
  const contexto = tela.getContext('2d') as CanvasRenderingContext2D;
  const gravador = new MediaRecorder(tela.captureStream(), { mimeType: 'video/webm' });
  const partes: Blob[] = [];
  gravador.ondataavailable = (evento) => partes.push(evento.data);
  const parado = new Promise((resolver) => (gravador.onstop = resolver));
  gravador.start();
  for (let quadro = 0; quadro < 10; quadro++) {
    contexto.fillStyle = quadro % 2 ? 'blue' : 'green';
    contexto.fillRect(0, 0, 32, 18);
    await new Promise((resolver) => setTimeout(resolver, 100));
  }
  gravador.stop();
  await parado;
  const endereco = URL.createObjectURL(new Blob(partes, { type: 'video/webm' }));
  enderecos.push(endereco);
  return endereco;
}

interface Opcoes {
  urlVideo?: string | null;
  urlLegenda?: string | null;
  largura?: number;
}

async function criar(opcoes: Opcoes = {}) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(PlayerVideo);
  fixture.componentRef.setInput(
    'urlVideo',
    opcoes.urlVideo === undefined ? videoPendente() : opcoes.urlVideo,
  );
  fixture.componentRef.setInput('urlCapa', CAPA);
  fixture.componentRef.setInput('descricaoCapa', DESCRICAO);
  fixture.componentRef.setInput('duracao', '4:32');
  if (opcoes.urlLegenda !== undefined) {
    fixture.componentRef.setInput('urlLegenda', opcoes.urlLegenda);
  }
  const raiz = fixture.nativeElement as HTMLElement;
  raiz.style.width = `${opcoes.largura ?? 480}px`;
  await fixture.whenStable();
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const parte = <T extends HTMLElement = HTMLElement>(seletor: string) =>
    raiz.querySelector(seletor) as T;
  const botao = () => page.getByRole('button', { name: 'Reproduzir vídeo' });
  const video = () => parte<HTMLVideoElement>('video');
  const capa = () => parte<HTMLImageElement>('img');
  const faixa = () => parte('.faixa');
  const tocar = async () => {
    await botao().click();
    await fixture.whenStable();
  };
  const falhar = async () => {
    video().dispatchEvent(new Event('error'));
    await fixture.whenStable();
  };
  const definir = async (nome: string, valor: unknown) => {
    fixture.componentRef.setInput(nome, valor);
    await fixture.whenStable();
  };
  return {
    fixture,
    raiz,
    loader,
    parte,
    botao,
    video,
    capa,
    faixa,
    tocar,
    falhar,
    definir,
  };
}

/** Cores pintadas no elemento, lidas de uma captura dele. */
async function fotografar(elemento: HTMLElement) {
  const captura = await page.screenshot({ element: elemento, base64: true, save: false });
  const foto = new Image();
  foto.src = `data:image/png;base64,${captura}`;
  await foto.decode();
  const tela = document.createElement('canvas');
  tela.width = foto.width;
  tela.height = foto.height;
  const contexto = tela.getContext('2d') as CanvasRenderingContext2D;
  contexto.drawImage(foto, 0, 0);
  const pixel = (x: number, y: number) =>
    `rgb(${Array.from(contexto.getImageData(x, y, 1, 1).data.slice(0, 3)).join(', ')})`;
  return { pixel, largura: foto.width, altura: foto.height };
}

describe('PlayerVideo', () => {
  let play: MockInstance<HTMLMediaElement['play']>;

  beforeEach(() => {
    play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    enderecos.splice(0).forEach((endereco) => URL.revokeObjectURL(endereco));
  });

  it('CA-01: antes de tocar mostra a capa com alt, o botão e a duração, sem vídeo', async () => {
    const { loader, capa, video } = await criar();
    const botao = await loader.getHarness(MatButtonHarness);
    const icone = await loader.getHarness(MatIconHarness);

    await expect.element(page.getByRole('img', { name: DESCRICAO })).toBeVisible();
    expect(capa().getAttribute('src')).toBe(CAPA);
    await expect.element(page.getByRole('button', { name: 'Reproduzir vídeo' })).toBeVisible();
    expect(await botao.getVariant()).toBe('fab');
    expect(await icone.getName()).toBe('play_arrow');
    await expect.element(page.getByText('4:32')).toBeVisible();
    expect(video()).toBeNull();
    expect(play).not.toHaveBeenCalled();
  });

  it('CA-02: tocar cria o vídeo com controles e src, chama play e leva o foco a ele', async () => {
    const urlVideo = videoPendente();
    const { raiz, video, botao, capa, tocar } = await criar({ urlVideo });
    await tocar();

    expect(video().hasAttribute('controls')).toBe(true);
    expect(video().hasAttribute('autoplay')).toBe(false);
    expect(video().hasAttribute('loop')).toBe(false);
    expect(video().muted).toBe(false);
    expect(video().getAttribute('preload')).toBe('metadata');
    expect(video().getAttribute('src')).toBe(urlVideo);
    expect(play).toHaveBeenCalledTimes(1);
    expect(play.mock.contexts[0]).toBe(video());
    expect(document.activeElement).toBe(video());
    expect(botao().query()).toBeNull();
    expect(capa()).toBeNull();
    expect(raiz.textContent).not.toContain('4:32');
  });

  it('CA-02: um vídeo real começa a tocar com som após o clique', async () => {
    play.mockRestore();
    const { video, tocar } = await criar({ urlVideo: await videoReal() });
    const iniciado = vi.fn();
    document.addEventListener('playing', iniciado, true);
    await tocar();

    await vi.waitFor(() => expect(iniciado).toHaveBeenCalled(), { timeout: 5000 });
    expect(video().muted).toBe(false);
    document.removeEventListener('playing', iniciado, true);
  });

  it('Suposições: reprodução recusada pelo navegador mantém o vídeo com controles', async () => {
    play.mockRejectedValue(new DOMException('recusado', 'NotAllowedError'));
    const { video, faixa, tocar } = await criar();
    await tocar();

    expect(video().hasAttribute('controls')).toBe(true);
    expect(faixa()).toBeNull();
  });

  it('Suposições: o vídeo toca dentro da caixa no celular (playsinline)', async () => {
    const { video, tocar } = await criar();
    await tocar();

    expect(video().hasAttribute('playsinline')).toBe(true);
  });

  it('CA-03: com urlLegenda o vídeo tem a faixa de legendas pt-BR, sem ativá-la', async () => {
    const { video, parte, tocar } = await criar({ urlLegenda: LEGENDA });
    await tocar();
    const trilha = parte<HTMLTrackElement>('track');

    expect(trilha.parentElement).toBe(video());
    expect(trilha.getAttribute('kind')).toBe('subtitles');
    expect(trilha.getAttribute('srclang')).toBe('pt-BR');
    expect(trilha.getAttribute('label')).toBe('Português');
    expect(trilha.getAttribute('src')).toBe(LEGENDA);
    expect(trilha.default).toBe(false);
    expect(video().textTracks.length).toBe(1);
  });

  it.each([
    ['omitida', undefined],
    ['null', null],
    ['vazia', ''],
  ])('CA-03: com urlLegenda %s não há track', async (_, urlLegenda) => {
    const { video, parte, tocar } = await criar({ urlLegenda });
    await tocar();

    expect(video()).not.toBeNull();
    expect(parte('track')).toBeNull();
  });

  it('CA-04: sem urlVideo mostra "Vídeo indisponível", capa e duração, sem botão', async () => {
    const { botao, faixa, video } = await criar({ urlVideo: null });

    await expect.element(page.getByText('Vídeo indisponível')).toBeVisible();
    expect(faixa().getAttribute('role')).toBeNull();
    expect(botao().query()).toBeNull();
    expect(video()).toBeNull();
    await expect.element(page.getByRole('img', { name: DESCRICAO })).toBeVisible();
    await expect.element(page.getByText('4:32')).toBeVisible();
  });

  it('CA-05: erro do vídeo mostra "Vídeo indisponível" com papel alert', async () => {
    const { botao, video, tocar, falhar } = await criar();
    await tocar();
    await falhar();

    await expect.element(page.getByRole('alert')).toHaveTextContent('Vídeo indisponível');
    expect(video()).toBeNull();
    expect(botao().query()).toBeNull();
    await expect.element(page.getByRole('img', { name: DESCRICAO })).toBeVisible();
    await expect.element(page.getByText('4:32')).toBeVisible();
  });

  it.each([
    ['um arquivo que não é vídeo', 'data:video/mp4,nada'],
    ['vazio', ''],
  ])('CA-05: endereço inválido (%s) termina em "Vídeo indisponível"', async (_, urlVideo) => {
    play.mockRestore();
    const { tocar } = await criar({ urlVideo });
    await tocar();

    await expect.element(page.getByRole('alert')).toHaveTextContent('Vídeo indisponível');
  });

  it('Suposições: trocar urlVideo depois de tocar ou falhar volta à capa', async () => {
    const { botao, video, faixa, tocar, falhar, definir } = await criar();
    await tocar();
    await definir('urlVideo', videoPendente());

    expect(video()).toBeNull();
    await expect.element(botao()).toBeVisible();
    await tocar();
    await falhar();
    await definir('urlVideo', videoPendente());

    expect(faixa()).toBeNull();
    await expect.element(botao()).toBeVisible();
  });

  it('Suposições: urlVideo que passa a null mostra o estado vazio, sem alert', async () => {
    const { video, faixa, tocar, definir } = await criar();
    await tocar();
    await definir('urlVideo', null);

    expect(video()).toBeNull();
    expect(faixa().textContent).toContain('Vídeo indisponível');
    expect(faixa().getAttribute('role')).toBeNull();
  });

  it('Entradas: capa, descrição e duração acompanham a troca', async () => {
    const { capa, definir } = await criar();
    await definir('urlCapa', 'data:image/svg+xml,outra');
    await definir('descricaoCapa', 'Outra capa');
    await definir('duracao', '12:05');

    expect(capa().getAttribute('src')).toBe('data:image/svg+xml,outra');
    expect(capa().alt).toBe('Outra capa');
    await expect.element(page.getByText('12:05')).toBeVisible();
  });

  it.each([
    ['Enter', '{Enter}'],
    ['Espaço', ' '],
  ])('Interação e acessibilidade: Tab alcança o botão e %s toca', async (_, tecla) => {
    const { fixture, botao, video } = await criar();
    await userEvent.tab();

    expect(document.activeElement).toBe(botao().element());
    expect(getComputedStyle(botao().element()).outlineStyle).toBe('solid');
    expect(getComputedStyle(botao().element()).outlineWidth).toBe('2px');
    expect(getComputedStyle(botao().element()).outlineOffset).toBe('2px');
    await userEvent.keyboard(tecla);
    await fixture.whenStable();

    expect(play).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(video());
    expect(getComputedStyle(video()).outlineStyle).toBe('solid');
    expect(getComputedStyle(video()).outlineWidth).toBe('2px');
    expect(getComputedStyle(video()).outlineOffset).toBe('-2px');
  });

  it('Estados (Padrão): caixa com raio 10px, capa cobrindo, botão de 60px e duração no canto', async () => {
    const { raiz, botao, capa, parte } = await criar();
    await capa().decode();
    const caixa = raiz.getBoundingClientRect();
    const alvo = botao().element() as HTMLElement;
    const circulo = alvo.getBoundingClientRect();
    const duracao = parte('.duracao');
    const marca = duracao.getBoundingClientRect();
    const estilo = getComputedStyle(duracao);

    expect(getComputedStyle(raiz).borderRadius).toBe('10px');
    expect(circulo.width).toBe(60);
    expect(circulo.height).toBe(60);
    expect(circulo.left - caixa.left).toBeCloseTo((caixa.width - 60) / 2, 1);
    expect(circulo.top - caixa.top).toBeCloseTo((caixa.height - 60) / 2, 1);
    expect(caixa.right - marca.right).toBeCloseTo(10, 1);
    expect(caixa.bottom - marca.bottom).toBeCloseTo(10, 1);
    expect(estilo.fontSize).toBe('12px');
    expect(estilo.borderRadius).toBe('4px');
    expect(estilo.padding).toBe('2px 6px');
    expect(estilo.fontFamily).toContain('Segoe UI');

    const { pixel, largura, altura } = await fotografar(raiz);
    const vermelho = 'rgb(255, 0, 0)';
    // Capa cobre a caixa até as bordas; os cantos são recortados.
    expect(pixel(1, altura / 2)).toBe(vermelho);
    expect(pixel(largura - 2, altura / 2)).toBe(vermelho);
    expect(pixel(largura / 2, 1)).toBe(vermelho);
    expect(pixel(0, 0)).not.toBe(vermelho);
    expect(pixel(largura - 1, altura - 1)).not.toBe(vermelho);
  });

  it('Estados (Padrão): botão circular com o triângulo preenchido', async () => {
    definirTema('claro');
    const { botao } = await criar();
    await document.fonts.load("24px 'Material Symbols Outlined'");
    const { pixel, largura, altura } = await fotografar(botao().element() as HTMLElement);

    expect(pixel(largura / 2, altura / 2)).toBe(corDaPaleta('--cor-texto-sobre-destaque', 'claro'));
    expect(pixel(2, 2)).not.toBe(corDaPaleta('--cor-destaque', 'claro'));
    expect(pixel(largura / 2, 4)).toBe(corDaPaleta('--cor-destaque', 'claro'));
  });

  it('Estados (Vazio): faixa centralizada na caixa', async () => {
    const { raiz, faixa } = await criar({ urlVideo: null });
    const caixa = raiz.getBoundingClientRect();
    const tira = faixa().getBoundingClientRect();

    expect(tira.width).toBeCloseTo(caixa.width, 1);
    expect(tira.top + tira.height / 2).toBeCloseTo(caixa.top + caixa.height / 2, 0);
    expect(getComputedStyle(faixa()).textAlign).toBe('center');
    expect(getComputedStyle(faixa()).fontSize).toBe('14px');
  });

  it.each([320, 640])('Responsividade: com %ipx mantém 16:9 nos três estados', async (largura) => {
    const { raiz, video, tocar, falhar } = await criar({ largura });
    const esperar = () => {
      expect(raiz.getBoundingClientRect().width).toBe(largura);
      expect(raiz.getBoundingClientRect().height).toBeCloseTo((largura * 9) / 16, 1);
    };

    esperar();
    await tocar();
    esperar();
    expect(video().getBoundingClientRect().width).toBe(largura);
    expect(video().getBoundingClientRect().height).toBeCloseTo((largura * 9) / 16, 1);
    await falhar();
    esperar();
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    beforeEach(() => definirTema(tema));
    afterEach(async () => {
      await userEvent.unhover(document.body);
      definirTema('claro');
    });

    it('COR: CA-06 caixa, botão, ícone e duração', async () => {
      const { raiz, botao, parte } = await criar();
      const alvo = botao().element();

      expect(corDe(raiz, 'background-color')).toBe(corDaPaleta('--cor-primaria-escura', tema));
      expect(corDe(alvo, 'background-color')).toBe(corDaPaleta('--cor-destaque', tema));
      expect(corDe(parte('mat-icon'), 'color')).toBe(
        corDaPaleta('--cor-texto-sobre-destaque', tema),
      );
      expect(getComputedStyle(alvo).boxShadow).toBe('none');
      expect(corDe(parte('.duracao'), 'background-color')).toBe(
        corDaPaleta('--cor-video-duracao-fundo', tema),
      );
      expect(corDe(parte('.duracao'), 'color')).toBe(
        corDaPaleta('--cor-texto-sobre-primaria', tema),
      );
    });

    it('COR: CA-06 passar o mouse no botão não muda cor nem acende a camada de estado', async () => {
      const { botao, parte } = await criar();
      await botao().hover();
      const alvo = botao().element();
      const camada = parte('.mat-mdc-button-persistent-ripple');

      expect(corDe(alvo, 'background-color')).toBe(corDaPaleta('--cor-destaque', tema));
      expect(corDe(parte('mat-icon'), 'color')).toBe(
        corDaPaleta('--cor-texto-sobre-destaque', tema),
      );
      expect(getComputedStyle(alvo).boxShadow).toBe('none');
      expect(getComputedStyle(camada, '::before').opacity).toBe('0');
    });

    it('COR: CA-06 foco por teclado com --cor-foco-sobre-escuro no botão e no vídeo', async () => {
      const { fixture, botao, video, parte } = await criar();
      await userEvent.tab();
      const alvo = botao().element();

      expect(corDe(alvo, 'outline-color')).toBe(corDaPaleta('--cor-foco-sobre-escuro', tema));
      expect(corDe(alvo, 'background-color')).toBe(corDaPaleta('--cor-destaque', tema));
      expect(getComputedStyle(alvo).boxShadow).toBe('none');
      expect(getComputedStyle(parte('.mat-mdc-button-persistent-ripple'), '::before').opacity).toBe(
        '0',
      );
      await userEvent.keyboard('{Enter}');
      await fixture.whenStable();

      expect(corDe(video(), 'outline-color')).toBe(corDaPaleta('--cor-foco-sobre-escuro', tema));
    });

    it.each(['vazio', 'erro'])('COR: CA-06 faixa e duração no estado %s', async (estado) => {
      const { raiz, faixa, parte, tocar, falhar } = await criar(
        estado === 'vazio' ? { urlVideo: null } : {},
      );
      if (estado === 'erro') {
        await tocar();
        await falhar();
      }

      expect(corDe(raiz, 'background-color')).toBe(corDaPaleta('--cor-primaria-escura', tema));
      for (const elemento of [faixa(), parte('.duracao')]) {
        expect(corDe(elemento, 'background-color')).toBe(
          corDaPaleta('--cor-video-duracao-fundo', tema),
        );
        expect(corDe(elemento, 'color')).toBe(corDaPaleta('--cor-texto-sobre-primaria', tema));
      }
    });
  });
});
