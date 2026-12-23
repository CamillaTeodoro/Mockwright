export type Tom = 'sucesso' | 'alerta' | 'erro' | 'info';

export interface ErroDados {
  mensagem: string;
}
export type EstadoCarga = 'carregando' | 'pronto' | 'erro';
