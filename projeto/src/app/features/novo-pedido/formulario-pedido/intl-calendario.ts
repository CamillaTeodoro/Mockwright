import { Injectable } from '@angular/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';

/** Rótulos acessíveis do seletor de data em português (o Material os traz em inglês). */
@Injectable()
export class IntlCalendario extends MatDatepickerIntl {
  override calendarLabel = $localize`Calendário`;
  override openCalendarLabel = $localize`Abrir calendário`;
  override closeCalendarLabel = $localize`Fechar calendário`;
  override prevMonthLabel = $localize`Mês anterior`;
  override nextMonthLabel = $localize`Próximo mês`;
  override prevYearLabel = $localize`Ano anterior`;
  override nextYearLabel = $localize`Próximo ano`;
  override prevMultiYearLabel = $localize`24 anos anteriores`;
  override nextMultiYearLabel = $localize`Próximos 24 anos`;
  override switchToMonthViewLabel = $localize`Escolher o dia`;
  override switchToMultiYearViewLabel = $localize`Escolher mês e ano`;

  override formatYearRangeLabel(inicio: string, fim: string): string {
    return $localize`De ${inicio}:inicio: a ${fim}:fim:`;
  }
}
