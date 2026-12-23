import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCardHarness } from '@angular/material/card/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { TokenCor } from '../../../../testing/paleta';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { SessaoService } from '../../../core/dados/sessao.service';
import { Usuario } from '../../../core/modelos';
import { TelaLogin } from './tela-login';

const USUARIO: Usuario = { nome: 'Marina Rocha', cargo: 'Supervisora', email: 'marina@lume.com' };
const SEM_EMAIL = 'Informe o e-mail.';
const EMAIL_INVALIDO = 'Informe um e-mail válido.';
const SEM_SENHA = 'Informe a senha.';
const CREDENCIAIS = 'E-mail ou senha inválidos.';

describe('TelaLogin', () => {
  let fixture: ComponentFixture<TelaLogin>;
  let resolver: (usuario: Usuario) => void;
  let rejeitar: (erro: unknown) => void;
  let retorno: string | null;
  let navegar: ReturnType<typeof vi.fn>;
  const entrar = vi.fn<SessaoService['entrar']>();

  const raiz = () => fixture.nativeElement as HTMLElement;
  const elemento = <T extends Element = HTMLElement>(seletor: string): T => {
    const achado = raiz().querySelector<T>(seletor);
    expect(achado, seletor).not.toBeNull();
    return achado as T;
  };
  const email = () => elemento<HTMLInputElement>('#tela-login-email');
  const senha = () => elemento<HTMLInputElement>('#tela-login-senha');
  const alternar = () => elemento<HTMLButtonElement>('button[type="button"]');
  const botao = () => elemento<HTMLButtonElement>('button[type="submit"]');
  const alerta = () => raiz().querySelector<HTMLElement>('[role="alert"].erro');
  const carregador = () => TestbedHarnessEnvironment.loader(fixture);
  const erros = async () =>
    (
      await Promise.all(
        (await carregador().getAllHarnesses(MatFormFieldHarness)).map((campo) =>
          campo.getTextErrors(),
        ),
      )
    ).flat();

  async function criar(): Promise<void> {
    fixture = TestBed.createComponent(TelaLogin);
    await fixture.whenStable();
  }

  async function preencher(valorEmail = 'marina@lume.com', valorSenha = 'segredo'): Promise<void> {
    await userEvent.fill(email(), valorEmail);
    await userEvent.fill(senha(), valorSenha);
    await fixture.whenStable();
  }

  async function enviar(): Promise<void> {
    await userEvent.click(botao());
    await fixture.whenStable();
  }

  /** Espera o componente reagir ao fim de `entrar` antes de esperar a tela. */
  async function assentar(): Promise<void> {
    await new Promise((ok) => setTimeout(ok));
    await fixture.whenStable();
  }

  async function falhar(): Promise<void> {
    rejeitar({ mensagem: 'detalhe interno' });
    await assentar();
  }

  beforeEach(async () => {
    // Ponteiro num ponto neutro, para o hover de um teste não passar ao seguinte.
    await userEvent.hover(document.body, { position: { x: 0, y: 0 } });
    definirTema('claro');
    retorno = null;
    entrar.mockReset();
    entrar.mockImplementation(
      () =>
        new Promise<Usuario>((ok, erro) => {
          resolver = ok;
          rejeitar = erro;
        }),
    );
    TestBed.configureTestingModule({
      providers: [
        ...provedoresDeTeste(),
        provideRouter([]),
        {
          provide: SessaoService,
          useValue: { usuario: signal(null), entrar, sair: vi.fn() },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            get snapshot() {
              return { queryParamMap: convertToParamMap(retorno === null ? {} : { retorno }) };
            },
          },
        },
      ],
    });
    navegar = vi.fn().mockResolvedValue(true);
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockImplementation(navegar as never);
  });

  afterEach(async () => {
    fixture?.destroy();
    definirTema('claro');
    await page.viewport(1280, 800);
  });

  describe('conteúdo', () => {
    beforeEach(() => criar());

    it('CA-01: mostra marca, título, subtítulo, campos e botão', async () => {
      const logotipo = elemento<HTMLImageElement>('img');
      expect(logotipo.getAttribute('src')).toBe('assets/marca.svg');
      expect(logotipo.alt).toBe('');
      expect(logotipo.width).toBe(28);
      expect(raiz().textContent).toContain('Lume Estoque');
      expect(elemento('h1').textContent!.trim()).toBe('Entrar');
      expect(raiz().textContent).toContain('Acesse o painel de estoque e pedidos.');
      await expect.element(page.getByRole('textbox', { name: 'E-mail' })).toBeVisible();
      expect(senha().labels![0].textContent).toContain('Senha');
      expect(await carregador().getHarness(MatButtonHarness.with({ text: 'Entrar' }))).toBeTruthy();
      expect(alerta()).toBeNull();
      expect(await erros()).toEqual([]);
    });

    it('CA-01 (Base): usa o cartão outlined, os campos e os botões do Material', async () => {
      await carregador().getHarness(MatCardHarness.with({ selector: '[appearance="outlined"]' }));
      const campos = await carregador().getAllHarnesses(MatInputHarness);
      expect(await Promise.all(campos.map((c) => c.getType()))).toEqual(['email', 'password']);
      expect(await Promise.all(campos.map((c) => c.isRequired()))).toEqual([true, true]);
      const botoes = await carregador().getAllHarnesses(MatButtonHarness);
      expect(await Promise.all(botoes.map((b) => b.getVariant()))).toEqual(['icon', 'basic']);
      expect(botao().hasAttribute('mat-flat-button')).toBe(true);
    });

    it('CA-01 (Estados): campos com tipo, preenchimento automático e asterisco', () => {
      expect(email().type).toBe('email');
      expect(email().autocomplete).toBe('username');
      expect(senha().type).toBe('password');
      expect(senha().autocomplete).toBe('current-password');
      const asteriscos = raiz().querySelectorAll('label .obrigatorio');
      expect(asteriscos.length).toBe(2);
      asteriscos.forEach((a) => expect(a.getAttribute('aria-hidden')).toBe('true'));
    });

    it('CA-01 (Estados): medidas do cartão, da marca, do título e espaços', () => {
      const corpo = elemento('mat-card-content');
      expect(elemento('mat-card').getBoundingClientRect().width).toBe(400);
      expect(getComputedStyle(corpo).padding).toBe('28px');
      expect(getComputedStyle(corpo).rowGap).toBe('16px');
      expect(getComputedStyle(elemento('form')).rowGap).toBe('16px');
      const marca = getComputedStyle(elemento('.marca span'));
      expect([marca.fontSize, marca.fontWeight]).toEqual(['17px', '700']);
      const titulo = getComputedStyle(elemento('h1'));
      expect([titulo.fontSize, titulo.fontWeight]).toEqual(['22px', '700']);
      expect(botao().offsetWidth).toBe(elemento('form').offsetWidth);
      expect(email().closest<HTMLElement>('mat-form-field')!.offsetWidth).toBe(
        elemento('form').offsetWidth,
      );
    });

    it('CA-01 (Estados): rótulos acima do campo, 13px/600, e botão de senha no fim', () => {
      for (const campo of [email(), senha()]) {
        const rotulo = campo.labels![0];
        const estilo = getComputedStyle(rotulo);
        expect([estilo.fontSize, estilo.fontWeight]).toEqual(['13px', '600']);
        expect(rotulo.getBoundingClientRect().bottom).toBeLessThanOrEqual(
          campo.closest('mat-form-field')!.getBoundingClientRect().top,
        );
      }
      const campo = senha().closest('mat-form-field')!.getBoundingClientRect();
      const botaoSenha = alternar().getBoundingClientRect();
      expect(botaoSenha.left).toBeGreaterThanOrEqual(senha().getBoundingClientRect().right);
      expect(campo.right - botaoSenha.right).toBeGreaterThanOrEqual(0);
      expect(campo.right - botaoSenha.right).toBeLessThanOrEqual(8);
    });

    it('CA-08 (Estados): ícone de 18px no centro do botão de senha, nos dois ícones', async () => {
      const conferir = () => {
        const icone = alternar().querySelector('mat-icon')!.getBoundingClientRect();
        const caixa = alternar().getBoundingClientRect();
        expect([icone.width, icone.height]).toEqual([18, 18]);
        expect(icone.x + icone.width / 2).toBeCloseTo(caixa.x + caixa.width / 2, 0);
        expect(icone.y + icone.height / 2).toBeCloseTo(caixa.y + caixa.height / 2, 0);
      };
      conferir();

      await userEvent.click(alternar());
      await fixture.whenStable();
      conferir();
    });

    it('CA-01 (Estados): altura mínima da janela e cartão centralizado nos dois eixos', () => {
      const pagina = elemento('main').getBoundingClientRect();
      const cartao = elemento('mat-card').getBoundingClientRect();
      expect(pagina.height).toBeGreaterThanOrEqual(window.innerHeight);
      expect(cartao.left - pagina.left).toBeCloseTo(pagina.right - cartao.right, 0);
      expect(cartao.top - pagina.top).toBeCloseTo(pagina.bottom - cartao.bottom, 0);
    });

    it('CA-01 (Responsividade): tela estreita usa 92% da largura, sem menu nem barra', async () => {
      await page.viewport(360, 740);

      expect(elemento('mat-card').getBoundingClientRect().width).toBeCloseTo(360 * 0.92, 0);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(360);
      expect(raiz().querySelector('nav, mat-toolbar, app-menu-lateral')).toBeNull();
    });

    it('CA-01 (Suposições): em janela baixa há 16px acima e abaixo do cartão', async () => {
      await page.viewport(1280, 300);

      const pagina = elemento('main').getBoundingClientRect();
      const cartao = elemento('mat-card').getBoundingClientRect();
      expect(cartao.top - pagina.top).toBeCloseTo(16, 0);
      expect(pagina.bottom - cartao.bottom).toBeCloseTo(16, 0);
    });

    it('CA-01 (Acessibilidade): main com formulário "Entrar" e foco inicial no E-mail', async () => {
      await expect.element(page.getByRole('main')).toBeVisible();
      await expect.element(page.getByRole('form', { name: 'Entrar' })).toBeVisible();
      expect(document.activeElement).toBe(email());
    });

    it('CA-01 (Acessibilidade): ordem de foco E-mail, Senha, mostrar senha e Entrar', async () => {
      for (const proximo of [senha(), alternar(), botao()]) {
        await userEvent.tab();
        expect(document.activeElement).toBe(proximo);
      }
    });
  });

  describe('validação', () => {
    beforeEach(() => criar());

    it('CA-02: envio vazio por clique mostra os dois erros e não chama entrar', async () => {
      await enviar();

      expect(await erros()).toEqual([SEM_EMAIL, SEM_SENHA]);
      expect(entrar).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(email());
    });

    it('CA-02 (Suposições): um clique demorado na borda do botão não se perde quando o erro aparece', async () => {
      expect(document.activeElement).toBe(email());

      await userEvent.click(botao(), { delay: 200, position: { x: 100, y: 3 } });
      await fixture.whenStable();

      expect(await erros()).toEqual([SEM_EMAIL, SEM_SENHA]);
    });

    it('CA-02 (Comportamento): envio por Enter com só a senha vazia foca a Senha', async () => {
      await userEvent.fill(email(), 'marina@lume.com');
      await userEvent.keyboard('{Enter}');
      await fixture.whenStable();

      expect(await erros()).toEqual([SEM_SENHA]);
      expect(document.activeElement).toBe(senha());
      expect(entrar).not.toHaveBeenCalled();
    });

    it('CA-02 (Comportamento): com os dois inválidos o foco volta ao primeiro', async () => {
      senha().focus();
      await userEvent.keyboard('{Enter}');
      await fixture.whenStable();

      expect(document.activeElement).toBe(email());
    });

    it('CA-02 (Comportamento): a senha mostra o erro ao perder o foco', async () => {
      senha().focus();
      senha().blur();
      await fixture.whenStable();

      expect(await erros()).toContain(SEM_SENHA);
    });

    it('CA-03: "marina@lume" mostra o erro de formato ao perder o foco', async () => {
      await userEvent.fill(email(), 'marina@lume');
      await fixture.whenStable();
      expect(await erros()).toEqual([]);

      email().blur();
      await fixture.whenStable();

      expect(await erros()).toEqual([EMAIL_INVALIDO]);
    });

    it.each(['marina', 'marina@', 'marina@lume.c', 'ma rina@lume.com', 'a@@lume.com'])(
      'CA-03 (Estados): "%s" é inválido e não é enviado',
      async (valor) => {
        await preencher(valor);
        await enviar();

        expect(await erros()).toEqual([EMAIL_INVALIDO]);
        expect(entrar).not.toHaveBeenCalled();
      },
    );
  });

  describe('envio', () => {
    it('CA-04: chama entrar com os dois valores e navega para /painel ao resolver', async () => {
      await criar();
      await preencher();
      await enviar();
      expect(entrar).toHaveBeenCalledExactlyOnceWith('marina@lume.com', 'segredo');
      expect(navegar).not.toHaveBeenCalled();

      resolver(USUARIO);
      await assentar();

      expect(navegar).toHaveBeenCalledExactlyOnceWith('/painel');
      expect(alerta()).toBeNull();
      // Suposições: segue em carregamento até a tela ser trocada.
      expect(botao().disabled).toBe(true);
    });

    it('CA-04 (Suposições): senha só com espaços conta como preenchida', async () => {
      await criar();
      await preencher('marina@lume.com', '   ');
      await enviar();

      expect(entrar).toHaveBeenCalledExactlyOnceWith('marina@lume.com', '   ');
    });

    it('CA-04 (Comportamento): Enter envia uma única vez', async () => {
      await criar();
      await preencher();
      await userEvent.keyboard('{Enter}{Enter}');
      await fixture.whenStable();

      expect(entrar).toHaveBeenCalledExactlyOnceWith('marina@lume.com', 'segredo');
    });

    it.each([
      ['/produtos', '/produtos'],
      ['/pedidos?busca=lume', '/pedidos?busca=lume'],
      ['//exemplo.com', '/painel'],
      ['http://exemplo.com', '/painel'],
      ['produtos', '/painel'],
      ['', '/painel'],
    ])('CA-05: com retorno "%s" navega para "%s"', async (valor, destino) => {
      retorno = valor;
      await criar();
      await preencher();
      await enviar();
      resolver(USUARIO);
      await assentar();

      expect(navegar).toHaveBeenCalledExactlyOnceWith(destino);
    });

    it('CA-06: enquanto pendente, campos e botões ficam desabilitados e mostra "Entrando…"', async () => {
      await criar();
      await preencher();
      await enviar();

      for (const controle of [email(), senha(), alternar(), botao()]) {
        expect(controle.disabled).toBe(true);
      }
      expect(botao().textContent!.trim()).toBe('Entrando…');
      // A opacidade do campo não se soma à do botão dentro dele.
      expect(getComputedStyle(senha().closest('mat-form-field')!).opacity).toBe('0.45');
      expect(getComputedStyle(alternar()).opacity).toBe('1');
      expect(getComputedStyle(botao()).opacity).toBe('0.45');
    });

    it('CA-06 (Suposições): um novo envio durante o carregamento é ignorado', async () => {
      await criar();
      await preencher();
      await enviar();

      elemento<HTMLFormElement>('form').requestSubmit();
      await fixture.whenStable();

      expect(entrar).toHaveBeenCalledTimes(1);
    });

    it('CA-07: ao rejeitar, mostra o alerta, reabilita e foca o E-mail', async () => {
      await criar();
      await preencher();
      await enviar();
      await falhar();

      expect(alerta()!.textContent!.trim()).toBe(CREDENCIAIS);
      expect(raiz().textContent).not.toContain('detalhe interno');
      for (const controle of [email(), senha(), alternar(), botao()]) {
        expect(controle.disabled).toBe(false);
      }
      expect(botao().textContent!.trim()).toBe('Entrar');
      expect(document.activeElement).toBe(email());
      expect(email().value).toBe('marina@lume.com');
      expect(senha().value).toBe('segredo');
      expect(navegar).not.toHaveBeenCalled();
    });

    it('CA-07 (Estados): o alerta fica acima do botão', async () => {
      await criar();
      await preencher();
      await enviar();
      await falhar();

      expect(alerta()!.getBoundingClientRect().bottom).toBeLessThan(
        botao().getBoundingClientRect().top,
      );
    });

    it('CA-07 (Suposições): o alerta some ao reenviar', async () => {
      await criar();
      await preencher();
      await enviar();
      await falhar();
      await userEvent.fill(senha(), 'outra');
      await fixture.whenStable();
      expect(alerta()).not.toBeNull();

      await enviar();

      expect(alerta()).toBeNull();
      expect(entrar).toHaveBeenCalledTimes(2);
    });
  });

  describe('mostrar e ocultar senha', () => {
    beforeEach(() => criar());

    it('CA-08: alterna o tipo do campo, o nome do botão e o ícone', async () => {
      const conferir = (tipo: string, nome: string, icone: string) => {
        expect(senha().type).toBe(tipo);
        expect(alternar().getAttribute('aria-label')).toBe(nome);
        expect(alternar().textContent!.trim()).toBe(icone);
      };
      await userEvent.fill(senha(), 'segredo');
      conferir('password', 'Mostrar senha', 'visibility');

      await userEvent.click(page.getByRole('button', { name: 'Mostrar senha' }));
      conferir('text', 'Ocultar senha', 'visibility_off');
      expect(senha().value).toBe('segredo');

      await userEvent.click(page.getByRole('button', { name: 'Ocultar senha' }));
      conferir('password', 'Mostrar senha', 'visibility');
      expect(entrar).not.toHaveBeenCalled();
    });

    it('CA-08 (Acessibilidade): funciona pelo teclado sem enviar o formulário', async () => {
      alternar().focus();
      await userEvent.keyboard('{Enter}');
      await fixture.whenStable();

      expect(senha().type).toBe('text');
      expect(entrar).not.toHaveBeenCalled();
    });
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('cores no tema %s', (tema) => {
    const cor = (token: TokenCor) => corDaPaleta(token, tema);
    const contorno = (campo: HTMLInputElement) =>
      corDe(
        campo.closest('mat-form-field')!.querySelector('.mdc-notched-outline__leading')!,
        'border-top-color',
      );
    const conferirFoco = (alvo: Element, token: TokenCor) => {
      const estilo = getComputedStyle(alvo);
      expect([estilo.outlineStyle, estilo.outlineWidth]).toEqual(['solid', '2px']);
      expect(corDe(alvo, 'outline-color')).toBe(cor(token));
    };
    const camada = (alvo: Element) =>
      getComputedStyle(alvo.querySelector('.mat-mdc-button-persistent-ripple')!, '::before')
        .opacity;

    beforeEach(async () => {
      definirTema(tema);
      await criar();
    });

    it('COR: CA-09 página, cartão, marca, título, subtítulo e rótulos', () => {
      const cartao = elemento('mat-card');
      expect(corDe(elemento('main'), 'background-color')).toBe(cor('--cor-fundo'));
      expect(corDe(cartao, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(cartao, 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(elemento('.marca span'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(elemento('h1'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(elemento('.subtitulo'), 'color')).toBe(cor('--cor-texto-suave'));
      raiz()
        .querySelectorAll('label:not(.mdc-floating-label)')
        .forEach((r) => expect(corDe(r, 'color')).toBe(cor('--cor-texto')));
      raiz()
        .querySelectorAll('.obrigatorio')
        .forEach((a) => expect(corDe(a, 'color')).toBe(cor('--cor-erro-texto')));
    });

    it('COR: CA-09 botão primário em repouso, hover e foco, sem camada de estado', async () => {
      const conferir = (fundo: TokenCor) => {
        expect(corDe(botao(), 'background-color')).toBe(cor(fundo));
        expect(corDe(botao(), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
        expect(camada(botao())).toBe('0');
      };
      conferir('--cor-primaria');

      await userEvent.hover(botao());
      conferir('--cor-primaria-escura');

      await userEvent.unhover(botao());
      alternar().focus();
      await userEvent.tab();
      conferir('--cor-primaria');
      conferirFoco(botao(), '--cor-foco');
    });

    it('COR: CA-09 campos: borda, texto e foco', () => {
      expect(corDe(email(), 'color')).toBe(cor('--cor-texto'));
      expect(contorno(senha())).toBe(cor('--cor-borda'));
      expect(contorno(email())).toBe(cor('--cor-primaria-texto'));
      conferirFoco(email().closest('mat-form-field')!, '--cor-primaria-clara');
    });

    it('COR: CA-09 botão de mostrar senha em repouso, hover e foco', async () => {
      expect(corDe(alternar(), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(alternar(), 'background-color')).toBe('rgba(0, 0, 0, 0)');

      await userEvent.hover(alternar());
      expect(corDe(alternar(), 'background-color')).toBe(cor('--cor-fundo'));
      expect(corDe(alternar(), 'border-top-color')).toBe(cor('--cor-borda'));
      expect(camada(alternar())).toBe('0');

      await userEvent.unhover(alternar());
      senha().focus();
      await userEvent.tab();
      conferirFoco(alternar(), '--cor-foco');
    });

    it('COR: CA-09 erros de campo: mensagem e borda', async () => {
      await enviar();

      const mensagens = raiz().querySelectorAll('mat-error');
      expect(mensagens.length).toBe(2);
      mensagens.forEach((m) => expect(corDe(m, 'color')).toBe(cor('--cor-erro-texto')));
      expect(contorno(email())).toBe(cor('--cor-erro'));
      expect(contorno(senha())).toBe(cor('--cor-erro'));
    });

    it('COR: CA-09 campos em hover, normais e com erro', async () => {
      const conferir = async (token: TokenCor) => {
        for (const campo of [email(), senha()]) {
          campo.blur();
          await userEvent.hover(campo);
          await fixture.whenStable();
          expect(campo.matches(':hover')).toBe(true);
          expect(contorno(campo)).toBe(cor(token));
        }
      };
      // Preenchidos, para a perda de foco não gerar erro.
      await preencher();
      await conferir('--cor-borda');

      await preencher('', '');
      await enviar();
      await conferir('--cor-erro');
    });

    it('COR: CA-09 campos desabilitados: borda, texto e opacidade', async () => {
      await preencher();
      await enviar();

      for (const campo of [email(), senha()]) {
        expect(campo.disabled).toBe(true);
        expect(contorno(campo)).toBe(cor('--cor-borda'));
        expect(corDe(campo, 'color')).toBe(cor('--cor-texto'));
        expect(getComputedStyle(campo.closest('mat-form-field')!).opacity).toBe('0.45');
      }
    });

    it('COR: CA-09 botão desabilitado e mensagem de erro do envio', async () => {
      await preencher();
      await enviar();
      expect(corDe(botao(), 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(botao(), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(corDe(alternar(), 'color')).toBe(cor('--cor-texto'));

      await falhar();

      expect(corDe(alerta()!, 'color')).toBe(cor('--cor-erro-texto'));
    });
  });
});
