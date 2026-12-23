import { TestBed } from '@angular/core/testing';
import { ClientesService } from './clientes.service';
import { CONFIG_MOCK } from './config';
import { provideDadosMock } from './provide-dados-mock';

describe('ClientesService (mock)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideDadosMock(),
        { provide: CONFIG_MOCK, useValue: { atrasoMs: 0, falhar: false } },
      ],
    });
  });

  it('Regras do mock (Clientes): devolve os 7 clientes do mockup, de c1 a c7', async () => {
    const servico = TestBed.inject(ClientesService);
    const clientes = await servico.listar();

    expect(clientes.map((c) => [c.id, c.nome])).toEqual([
      ['c1', 'Mercado Bela Vista'],
      ['c2', 'Padaria Dois Irmãos'],
      ['c3', 'Empório Serra Azul'],
      ['c4', 'Restaurante Quintal'],
      ['c5', 'Mercearia do Lago'],
      ['c6', 'Cantina Girassol'],
      ['c7', 'Hortifruti Boa Safra'],
    ]);
    clientes[0].nome = 'x';
    expect((await servico.listar())[0].nome).toBe('Mercado Bela Vista');
  });
});
