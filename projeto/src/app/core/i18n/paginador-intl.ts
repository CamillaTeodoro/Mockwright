import { Injectable } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';

const numero = new Intl.NumberFormat('pt-BR');

@Injectable()
export class PaginadorIntl extends MatPaginatorIntl {
  override itemsPerPageLabel = $localize`Itens por página`;
  override firstPageLabel = $localize`Primeira página`;
  override previousPageLabel = $localize`Página anterior`;
  override nextPageLabel = $localize`Próxima página`;
  override lastPageLabel = $localize`Última página`;

  override getRangeLabel = (page: number, pageSize: number, length: number): string => {
    if (length === 0) {
      return $localize`Mostrando 0 de 0`;
    }
    const inicio = page * pageSize + 1;
    const fim = Math.min((page + 1) * pageSize, length);
    return $localize`Mostrando ${numero.format(inicio)}:INICIO: a ${numero.format(fim)}:FIM: de ${numero.format(length)}:TOTAL:`;
  };
}
