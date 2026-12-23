import { ROTULOS_SITUACAO_ESTOQUE, ROTULOS_SITUACAO_PEDIDO } from './index';

describe('rótulos fixos', () => {
  it('tem rótulo, tom e cor de cada situação de pedido', () => {
    expect(ROTULOS_SITUACAO_PEDIDO['em-separacao']).toEqual({
      rotulo: 'Em separação',
      tom: 'alerta',
      tokenCor: '--cor-destaque',
    });
    expect(Object.values(ROTULOS_SITUACAO_PEDIDO).map((r) => r.rotulo)).toEqual([
      'Em separação',
      'Em transporte',
      'Entregue',
      'Cancelado',
    ]);
  });

  it('não preenche a barra de estoque em falta', () => {
    expect(ROTULOS_SITUACAO_ESTOQUE['em-falta'].tokenCorBarra).toBeNull();
    expect(ROTULOS_SITUACAO_ESTOQUE['estoque-baixo'].tokenCorBarra).toBe('--cor-destaque');
  });
});
