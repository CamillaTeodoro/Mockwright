export type TipoAviso = 'sucesso' | 'erro' | 'neutro';

/** Dados entregues ao componente por MAT_SNACK_BAR_DATA. */
export interface DadosAviso {
  mensagem: string;
  tipo: TipoAviso;
  rotuloAcao?: string;
}
