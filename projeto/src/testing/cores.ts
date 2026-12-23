import { PALETA, TokenCor } from './paleta';

export type TemaDeTeste = 'claro' | 'escuro';

// Sem transições, a cor computada já é a final logo após hover, foco ou troca de tema.
const semTransicoes = document.createElement('style');
semTransicoes.textContent = '*, *::before, *::after { transition: none !important; }';
document.head.appendChild(semTransicoes);

export function definirTema(tema: TemaDeTeste): void {
  document.documentElement.setAttribute('data-tema', tema);
}

/** Normaliza qualquer cor CSS para o formato computado (rgb/rgba). */
function normalizar(cor: string): string {
  const sonda = document.createElement('span');
  sonda.style.color = cor;
  document.body.appendChild(sonda);
  const resultado = getComputedStyle(sonda).color;
  sonda.remove();
  return resultado;
}

/** Cor computada de uma propriedade do elemento, ex.: corDe(botao, 'background-color'). */
export function corDe(elemento: Element, propriedade: string, pseudo?: string): string {
  return normalizar(getComputedStyle(elemento, pseudo).getPropertyValue(propriedade));
}

export function corDaPaleta(token: TokenCor, tema: TemaDeTeste): string {
  return normalizar(PALETA[tema][token]);
}
