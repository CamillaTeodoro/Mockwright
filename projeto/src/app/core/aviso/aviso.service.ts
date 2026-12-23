import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AvisoFlutuante } from './aviso-flutuante/aviso-flutuante';
import { DadosAviso, TipoAviso } from './aviso-flutuante/dados-aviso';

export interface OpcoesAviso {
  tipo?: TipoAviso;
  rotuloAcao?: string;
  aoAcionar?: () => void;
}

const DURACAO_MS = 4000;

@Injectable({ providedIn: 'root' })
export class AvisoService {
  private readonly snackBar = inject(MatSnackBar);

  /** Abre o aviso. Um por vez: o MatSnackBar fecha o anterior. */
  mostrar(mensagem: string, opcoes: OpcoesAviso = {}): void {
    const { tipo = 'neutro', rotuloAcao, aoAcionar } = opcoes;
    const referencia = this.snackBar.openFromComponent<AvisoFlutuante, DadosAviso>(AvisoFlutuante, {
      data: { mensagem, tipo, rotuloAcao },
      duration: DURACAO_MS,
      politeness: tipo === 'erro' ? 'assertive' : 'polite',
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: 'aviso-flutuante-painel',
    });
    if (aoAcionar) {
      referencia.onAction().subscribe(() => aoAcionar());
    }
  }
}
