import { ChangeDetectionStrategy, Component, input, inject, signal, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import {
  ActivatedRoute,
  provideRouter,
  Route,
  Router,
  RouterOutlet,
  Routes,
  TitleStrategy,
  withComponentInputBinding,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provedoresDeTeste } from '../../../testing/provedores';
import { TelaAjuda } from '../../features/ajuda/tela-ajuda/tela-ajuda';
import { TelaLogin } from '../../features/login/tela-login/tela-login';
import { TelaNovoPedido } from '../../features/novo-pedido/tela-novo-pedido/tela-novo-pedido';
import { TelaPainel } from '../../features/painel/tela-painel/tela-painel';
import { TelaDetalhePedido } from '../../features/pedidos/tela-detalhe-pedido/tela-detalhe-pedido';
import { TelaPedidos } from '../../features/pedidos/tela-pedidos/tela-pedidos';
import { TelaProdutos } from '../../features/produtos/tela-produtos/tela-produtos';
import { SessaoService } from '../dados/sessao.service';
import { Estrutura } from '../estrutura/estrutura';
import { Usuario } from '../modelos';
import { EstrategiaTitulo, ROTAS } from './rotas';
// @ts-expect-error Código-fonte lido como texto pelo empacotador, só para o CA-07.
import codigoDasRotas from './rotas.ts' with { loader: 'text' };

const USUARIO: Usuario = {
  nome: 'Marina Rocha',
  cargo: 'Supervisora de estoque',
  email: 'marina@lume.com.br',
};

@Component({
  selector: 'app-estrutura-vazia',
  imports: [RouterOutlet],
  template: '<nav>estrutura</nav><router-outlet />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class EstruturaVazia {}

/** Mostra o caminho da rota que a criou. */
@Component({
  selector: 'app-tela-vazia',
  template: 'tela {{ caminho }}',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TelaVazia {
  protected readonly caminho = inject(ActivatedRoute).snapshot.routeConfig?.path;
}

@Component({
  selector: 'app-detalhe-vazio',
  template: 'detalhe numero={{ numero() }}',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class DetalheVazio {
  readonly numero = input.required<string>();
}

/** As rotas reais (caminhos, guardas, títulos), com componentes vazios no lugar das telas. */
function comDubles(rotas: Routes): Routes {
  return rotas.map((rota) => {
    const copia: Route = { ...rota };
    if (rota.loadComponent) {
      let duble: Type<unknown> = rota.path === 'pedidos/:numero' ? DetalheVazio : TelaVazia;
      if (rota.children) {
        duble = EstruturaVazia;
      }
      copia.loadComponent = () => Promise.resolve(duble);
    }
    if (rota.children) {
      copia.children = comDubles(rota.children);
    }
    return copia;
  });
}

const usuario = signal<Usuario | null>(null);

async function preparar(sessao: Usuario | null, rotas: Routes = comDubles(ROTAS)) {
  usuario.set(sessao);
  TestBed.configureTestingModule({
    providers: [
      ...provedoresDeTeste(),
      provideRouter(rotas, withComponentInputBinding()),
      { provide: TitleStrategy, useClass: EstrategiaTitulo },
      { provide: SessaoService, useValue: { usuario } },
    ],
  });
  const harness = await RouterTestingHarness.create();
  const roteador = TestBed.inject(Router);
  return {
    harness,
    roteador,
    async ir(url: string): Promise<string> {
      await harness.navigateByUrl(url);
      await harness.fixture.whenStable();
      return roteador.url;
    },
    texto: () => (harness.fixture.nativeElement as HTMLElement).textContent?.trim() ?? '',
  };
}

/** Todas as rotas que carregam um componente, com o caminho completo. */
function rotasDeComponente(rotas: Routes, prefixo = ''): [string, Route][] {
  return rotas.flatMap((rota) => {
    if (rota.redirectTo !== undefined) {
      return [];
    }
    const caminho = [prefixo, rota.path].filter(Boolean).join('/');
    const proprias: [string, Route][] = [[caminho, rota]];
    return proprias.concat(rotasDeComponente(rota.children ?? [], caminho));
  });
}

describe('navegação: rotas', () => {
  let tituloOriginal: string;

  beforeEach(() => {
    tituloOriginal = document.title;
    document.title = 'sem rota';
  });

  afterEach(() => {
    document.title = tituloOriginal;
  });

  it('CA-01: sem sessão, /produtos termina em /login?retorno=%2Fprodutos', async () => {
    const app = await preparar(null);

    expect(await app.ir('/produtos')).toBe('/login?retorno=%2Fprodutos');
    expect(app.texto()).toBe('tela login');
  });

  it.each([
    ['/painel', '%2Fpainel'],
    ['/pedidos', '%2Fpedidos'],
    ['/pedidos/novo', '%2Fpedidos%2Fnovo'],
    ['/pedidos/10482', '%2Fpedidos%2F10482'],
    ['/ajuda', '%2Fajuda'],
    ['/pedidos?busca=caf%C3%A9', '%2Fpedidos%3Fbusca%3Dcaf%25C3%25A9'],
    ['/', '%2Fpainel'],
    ['/qualquer-coisa', '%2Fpainel'],
  ])(
    'CA-01 (Conteúdo, guardaSessao): sem sessão, %s vai ao login com retorno=%s',
    async (url, retorno) => {
      const app = await preparar(null);

      expect(await app.ir(url)).toBe(`/login?retorno=${retorno}`);
    },
  );

  it('CA-01 (Conteúdo, guardaSessao): depois de sair, a rota protegida volta a exigir sessão', async () => {
    const app = await preparar(USUARIO);
    await app.ir('/painel');

    usuario.set(null);
    await app.ir('/login');
    expect(await app.ir('/ajuda')).toBe('/login?retorno=%2Fajuda');
  });

  it('CA-02 (Conteúdo, guardaVisitante): sem sessão, /login abre o login, sem a estrutura', async () => {
    const app = await preparar(null);

    expect(await app.ir('/login')).toBe('/login');
    expect(app.texto()).toBe('tela login');
  });

  it.each(['/login', '/login?retorno=%2Fprodutos'])(
    'CA-02: com sessão, %s termina em /painel',
    async (url) => {
      const app = await preparar(USUARIO);

      expect(await app.ir(url)).toBe('/painel');
      expect(app.texto()).toBe('estruturatela painel');
    },
  );

  it('CA-03: com sessão, / termina em /painel', async () => {
    const app = await preparar(USUARIO);

    expect(await app.ir('/')).toBe('/painel');
    expect(app.texto()).toBe('estruturatela painel');
  });

  it('CA-04: com sessão, /pedidos/novo ativa a tela de novo pedido', async () => {
    const app = await preparar(USUARIO);

    expect(await app.ir('/pedidos/novo')).toBe('/pedidos/novo');
    expect(app.texto()).toBe('estruturatela pedidos/novo');
  });

  it('CA-04: com sessão, /pedidos/10482 ativa o detalhe com numero="10482"', async () => {
    const app = await preparar(USUARIO);

    expect(await app.ir('/pedidos/10482')).toBe('/pedidos/10482');
    expect(app.texto()).toBe('estruturadetalhe numero=10482');
  });

  it('CA-04: a tela de detalhe real recebe o número do endereço', async () => {
    const detalhe = ROTAS[1].children?.find((rota) => rota.path === 'pedidos/:numero');
    const app = await preparar(USUARIO, [detalhe as Route]);

    await app.ir('/pedidos/10482');

    const titulo = (app.harness.fixture.nativeElement as HTMLElement).querySelector('h1');
    expect(titulo?.textContent?.trim()).toBe('Pedido #10482');
  });

  it.each([
    '/pedidos/abc',
    '/qualquer-coisa',
    '/pedidos/12a',
    '/pedidos/a12',
    '/pedidos/-1',
    '/pedidos/1.5',
    '/pedidos/10482/itens',
    '/painel/outra',
  ])('CA-05: com sessão, %s termina em /painel', async (url) => {
    const app = await preparar(USUARIO);

    expect(await app.ir(url)).toBe('/painel');
    expect(app.texto()).toBe('estruturatela painel');
  });

  it('CA-06: com sessão, em /pedidos o título do documento é "Pedidos · Lume Estoque"', async () => {
    const app = await preparar(USUARIO);

    await app.ir('/pedidos');

    expect(TestBed.inject(Title).getTitle()).toBe('Pedidos · Lume Estoque');
  });

  it('CA-06 (Interação e acessibilidade): o título do documento muda a cada rota', async () => {
    const app = await preparar(USUARIO);
    const titulos: string[] = [];

    for (const url of [
      '/painel',
      '/pedidos',
      '/pedidos/novo',
      '/pedidos/10482',
      '/produtos',
      '/ajuda',
    ]) {
      await app.ir(url);
      titulos.push(document.title);
    }
    usuario.set(null);
    await app.ir('/login');
    titulos.push(document.title);

    // O login só é alcançado sem sessão.
    expect(titulos).toEqual([
      'Painel · Lume Estoque',
      'Pedidos · Lume Estoque',
      'Novo pedido · Lume Estoque',
      'Pedido · Lume Estoque',
      'Produtos · Lume Estoque',
      'Ajuda e treinamento · Lume Estoque',
      'Entrar · Lume Estoque',
    ]);
  });

  it('CA-06 (Suposições): rota sem título mantém o título anterior', async () => {
    const app = await preparar(USUARIO, [
      { path: 'com', title: 'Com', component: TelaVazia },
      { path: 'sem', component: TelaVazia },
    ]);
    await app.ir('/com');

    await app.ir('/sem');

    expect(app.texto()).toBe('tela sem');
    expect(document.title).toBe('Com · Lume Estoque');
  });

  it('CA-07: cada rota carrega sob demanda o componente da tabela da spec', async () => {
    const rotas = rotasDeComponente(ROTAS);

    expect(rotas.filter(([, rota]) => rota.component)).toEqual([]);
    const carregados = await Promise.all(
      rotas.map(async ([caminho, rota]) => [caminho, await rota.loadComponent?.()]),
    );
    expect(carregados).toEqual([
      ['login', TelaLogin],
      ['', Estrutura],
      ['painel', TelaPainel],
      ['pedidos', TelaPedidos],
      ['pedidos/novo', TelaNovoPedido],
      ['pedidos/:numero', TelaDetalhePedido],
      ['produtos', TelaProdutos],
      ['ajuda', TelaAjuda],
    ]);
  });

  it('CA-07: rotas.ts não importa estaticamente nenhuma tela nem a estrutura', () => {
    const codigo = codigoDasRotas as string;
    const importacoesEstaticas = [...codigo.matchAll(/^import\s[^;]*?from\s+'([^']+)'/gm)].map(
      (achado) => achado[1],
    );

    expect(importacoesEstaticas).toContain('./guardas');
    expect(
      importacoesEstaticas.filter((origem) => /features|estrutura|tela-/.test(origem)),
    ).toEqual([]);
    expect([...codigo.matchAll(/\bimport\('/g)]).toHaveLength(8);
  });
});
