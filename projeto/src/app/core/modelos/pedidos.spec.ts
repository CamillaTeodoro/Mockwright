import { FILTROS_PEDIDOS_PADRAO, ORDENACAO_PEDIDOS_PADRAO } from './index';

describe('padrões de pedidos', () => {
  it('filtra todos os pedidos dos últimos 30 dias, do mais novo para o mais antigo', () => {
    expect(FILTROS_PEDIDOS_PADRAO).toEqual({ busca: '', situacao: 'todas', periodo: '30-dias' });
    expect(ORDENACAO_PEDIDOS_PADRAO).toEqual({ coluna: 'data', direcao: 'desc' });
  });
});
