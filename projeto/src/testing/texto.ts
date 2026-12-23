/** Troca espaços não separáveis por espaço comum (ex.: "R$ 3.214,90"). */
export function normalizarTexto(texto: string | null | undefined): string {
  return (texto ?? '').replace(/[\u00a0\u202f]/g, ' ').trim();
}
