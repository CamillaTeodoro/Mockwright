import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { cdp } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { Skeleton } from './skeleton';

interface Entradas {
  forma?: 'linha' | 'bloco' | 'circulo';
  largura?: string;
  altura?: string | null;
  quantidade?: number;
}

async function criar(entradas: Entradas = {}) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture = TestBed.createComponent(Skeleton);
  const raiz = fixture.nativeElement as HTMLElement;
  const mudar = async (novas: Entradas) => {
    for (const [nome, valor] of Object.entries(novas)) {
      fixture.componentRef.setInput(nome, valor);
    }
    await fixture.whenStable();
  };
  await mudar(entradas);
  const blocos = () => Array.from(raiz.children) as HTMLElement[];
  const medidas = () =>
    blocos().map((bloco) => {
      const { width, height } = bloco.getBoundingClientRect();
      return [width, height];
    });
  return { raiz, mudar, blocos, medidas };
}

@Component({
  imports: [Skeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: flex; width: 200px">
      <app-skeleton forma="circulo" largura="34px" />
      <app-skeleton />
    </div>
  `,
})
class NaLinha {}

describe('Skeleton', () => {
  afterEach(() => document.body.style.removeProperty('width'));

  it('CA-01: quantidade=3 renderiza 3 blocos', async () => {
    const { blocos } = await criar({ quantidade: 3 });

    expect(blocos()).toHaveLength(3);
  });

  it('CA-01: a quantidade padrão é 1 e acompanha a troca da entrada', async () => {
    const { blocos, mudar } = await criar();
    expect(blocos()).toHaveLength(1);

    await mudar({ quantidade: 4 });
    expect(blocos()).toHaveLength(4);
  });

  it.each([
    [0, 0],
    [-2, 0],
    [Number.NaN, 0],
    [2.7, 2],
  ])('Entradas: quantidade %s renderiza %s blocos', async (quantidade, total) => {
    const { blocos } = await criar({ quantidade });

    expect(blocos()).toHaveLength(total);
  });

  it('Entradas: os blocos são empilhados com 10px entre eles', async () => {
    const { blocos } = await criar({ quantidade: 3 });
    const [a, b, c] = blocos().map((bloco) => bloco.getBoundingClientRect());

    expect(b.top - a.bottom).toBe(10);
    expect(c.top - b.bottom).toBe(10);
    expect(b.left).toBe(a.left);
  });

  it('CA-02: largura 120px e altura 20px medem 120px por 20px em cada bloco', async () => {
    const { medidas } = await criar({ largura: '120px', altura: '20px', quantidade: 2 });

    expect(medidas()).toEqual([
      [120, 20],
      [120, 20],
    ]);
  });

  it('Entradas: a forma padrão é linha, com 14px de altura, raio 4px e largura total', async () => {
    const { blocos, medidas } = await criar();
    document.body.style.width = '300px';

    expect(medidas()).toEqual([[300, 14]]);
    expect(getComputedStyle(blocos()[0]).borderRadius).toBe('4px');
  });

  it('Responsividade: a largura percentual segue o contêiner', async () => {
    const { medidas } = await criar({ largura: '50%' });
    document.body.style.width = '400px';
    expect(medidas()).toEqual([[200, 14]]);

    document.body.style.width = '240px';
    expect(medidas()).toEqual([[120, 14]]);
  });

  it('Entradas: a forma bloco tem 120px de altura e raio 10px', async () => {
    const { blocos, medidas } = await criar({ forma: 'bloco', largura: '200px' });

    expect(medidas()).toEqual([[200, 120]]);
    expect(getComputedStyle(blocos()[0]).borderRadius).toBe('10px');
  });

  it('CA-03: círculo com largura 34px mede 34px por 34px com raio de 50%', async () => {
    const { blocos, medidas } = await criar({ forma: 'circulo', largura: '34px' });

    expect(medidas()).toEqual([[34, 34]]);
    expect(getComputedStyle(blocos()[0]).borderRadius).toBe('50%');
  });

  it('Entradas: altura informada vale no círculo, e null volta à altura da forma', async () => {
    const { mudar, medidas } = await criar({ forma: 'circulo', largura: '34px', altura: '20px' });
    expect(medidas()).toEqual([[34, 20]]);

    await mudar({ altura: null });
    expect(medidas()).toEqual([[34, 34]]);

    await mudar({ forma: 'linha' });
    expect(medidas()).toEqual([[34, 14]]);
  });

  it('Responsividade: o círculo não é achatado em uma linha flexível', async () => {
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    const fixture = TestBed.createComponent(NaLinha);
    await fixture.whenStable();
    const circulo = (fixture.nativeElement as HTMLElement).querySelector(
      'app-skeleton',
    ) as HTMLElement;
    const bloco = circulo.firstElementChild!.getBoundingClientRect();

    expect([bloco.width, bloco.height]).toEqual([34, 34]);
  });

  it('CA-04: tem aria-hidden="true"', async () => {
    const { raiz } = await criar();

    expect(raiz.getAttribute('aria-hidden')).toBe('true');
  });

  it('Estados: pulsa a opacidade de 1 a .5 em ciclos de 1,2 s, sem parar', async () => {
    const { blocos } = await criar();
    const bloco = blocos()[0];
    const [animacao] = bloco.getAnimations();
    expect(animacao.effect!.getTiming().duration).toBe(1200);
    expect(animacao.effect!.getTiming().iterations).toBe(Infinity);

    animacao.pause();
    const opacidadeEm = (instante: number) => {
      animacao.currentTime = instante;
      return Number(getComputedStyle(bloco).opacity);
    };
    expect(opacidadeEm(0)).toBe(1);
    expect(opacidadeEm(600)).toBe(0.5);
    expect(opacidadeEm(1200)).toBe(1);
  });

  it('Estados: com prefers-reduced-motion não há animação', async () => {
    const emular = (value: string) =>
      cdp().send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value }],
      });
    await emular('reduce');
    try {
      const { blocos } = await criar();
      const bloco = blocos()[0];

      expect(getComputedStyle(bloco).animationName).toBe('none');
      expect(bloco.getAnimations()).toHaveLength(0);
      expect(getComputedStyle(bloco).opacity).toBe('1');
    } finally {
      await emular('');
    }
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('no tema %s', (tema) => {
    beforeEach(() => definirTema(tema));
    afterEach(() => definirTema('claro'));

    it.each(['linha', 'bloco', 'circulo'] as const)(
      'COR: CA-05 fundo do bloco na forma %s',
      async (forma) => {
        const { raiz, blocos } = await criar({ forma, largura: '40px', quantidade: 2 });

        for (const bloco of blocos()) {
          expect(corDe(bloco, 'background-color')).toBe(corDaPaleta('--cor-borda', tema));
        }
        expect(corDe(raiz, 'background-color')).toBe('rgba(0, 0, 0, 0)');
      },
    );
  });
});
