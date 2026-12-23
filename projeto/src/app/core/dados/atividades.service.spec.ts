import { TestBed } from '@angular/core/testing';
import { AtividadesService } from './atividades.service';
import { CONFIG_MOCK } from './config';
import { provideDadosMock } from './provide-dados-mock';

describe('AtividadesService (mock)', () => {
  let servico: AtividadesService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideDadosMock(),
        { provide: CONFIG_MOCK, useValue: { atrasoMs: 0, falhar: false } },
      ],
    });
    servico = TestBed.inject(AtividadesService);
  });

  it('Regras do mock (Atividades): devolve as 4 atividades do mockup', async () => {
    const atividades = await servico.recentes(10);

    expect(atividades.map((a) => [a.titulo, a.detalhe, a.tom])).toEqual([
      ['Pedido #10480 entregue', 'Empório Serra Azul · há 2 horas', 'sucesso'],
      ['Estoque baixo: leite integral 1 L', '36 unidades restantes · há 3 horas', 'alerta'],
      ['Carlos Meireles atualizou 14 preços', 'Categoria Bebidas · ontem', 'info'],
      ['Pedido #10479 cancelado', 'Restaurante Quintal · ontem', 'erro'],
    ]);
    expect(new Set(atividades.map((a) => a.id)).size).toBe(4);
  });

  it('Suposições: alterar uma atividade devolvida não altera os dados do serviço', async () => {
    (await servico.recentes(1))[0].titulo = 'x';

    expect((await servico.recentes(1))[0].titulo).toBe('Pedido #10480 entregue');
  });

  it.each([
    [2, 2],
    [0, 0],
    [-1, 0],
  ])('Regras do mock (Atividades): limite %i devolve %i itens', async (limite, quantidade) => {
    expect(await servico.recentes(limite)).toHaveLength(quantidade);
  });
});
