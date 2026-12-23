import { TestBed } from '@angular/core/testing';
import { CONFIG_MOCK } from './config';
import { provideDadosMock } from './provide-dados-mock';
import { SessaoService } from './sessao.service';

const MARINA = {
  nome: 'Marina Rocha',
  cargo: 'Supervisora de estoque',
  email: 'marina@lume.com.br',
};

/** Cada chamada recria o injetor e, portanto, o serviço. */
function novoServico(): SessaoService {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      provideDadosMock(),
      { provide: CONFIG_MOCK, useValue: { atrasoMs: 0, falhar: false } },
    ],
  });
  return TestBed.inject(SessaoService);
}

describe('SessaoService (mock)', () => {
  beforeEach(() => sessionStorage.removeItem('lume-sessao'));
  afterEach(() => sessionStorage.removeItem('lume-sessao'));

  it('CA-12: entrar com e-mail válido e senha define o usuário e grava a sessão', async () => {
    const servico = novoServico();
    expect(servico.usuario()).toBeNull();

    expect(await servico.entrar(MARINA.email, 's')).toEqual(MARINA);

    expect(servico.usuario()).toEqual(MARINA);
    expect(JSON.parse(sessionStorage.getItem('lume-sessao') ?? '')).toEqual(MARINA);
  });

  it.each([
    ['', 'senha'],
    ['marina', 'senha'],
    ['marina@lume', 'senha'],
    ['marina@lume.c', 'senha'],
    ['ma rina@lume.com', 'senha'],
    ['marina@lume.com.br', ''],
  ])('CA-12: entrar("%s", "%s") rejeita e não cria sessão', async (email, senha) => {
    const servico = novoServico();

    await expect(servico.entrar(email, senha)).rejects.toEqual({
      mensagem: 'E-mail ou senha inválidos.',
    });
    expect(servico.usuario()).toBeNull();
    expect(sessionStorage.getItem('lume-sessao')).toBeNull();
  });

  it('CA-13: um novo serviço começa com o usuário gravado; sair limpa tudo', async () => {
    await novoServico().entrar(MARINA.email, 'senha');

    const servico = novoServico();
    expect(servico.usuario()).toEqual(MARINA);

    servico.sair();

    expect(servico.usuario()).toBeNull();
    expect(sessionStorage.getItem('lume-sessao')).toBeNull();
    expect(novoServico().usuario()).toBeNull();
  });

  it.each(['{quebrado', 'null', '5', '{}', '{"nome":"x","cargo":"y"}'])(
    'CA-13: o valor gravado %s é tratado como sem sessão',
    (valor) => {
      sessionStorage.setItem('lume-sessao', valor);

      expect(novoServico().usuario()).toBeNull();
    },
  );
});
