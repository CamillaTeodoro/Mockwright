import { Tom } from './comum';

export interface Atividade {
  id: string;
  titulo: string;
  detalhe: string; // "Empório Serra Azul · há 2 horas"
  tom: Tom;
}
