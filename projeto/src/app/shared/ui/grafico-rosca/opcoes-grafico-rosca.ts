import { EChartsCoreOption } from 'echarts/core';

export type CorFatia = 'sucesso' | 'info' | 'destaque' | 'erro';

export interface FatiaRosca {
  rotulo: string;
  percentual: number;
  cor: CorFatia;
}

/** Valores dos tokens já resolvidos: o ECharts não entende `var(--...)`. */
export interface EstiloRosca {
  cores: Record<CorFatia, string>;
  borda: string;
  superficie: string;
  texto: string;
  textoSuave: string;
  fonte: string;
  tamanhoTotal: number;
  tamanhoRotulo: number;
  pesoTotal: number;
}

export interface DadosGraficoRosca {
  fatias: FatiaRosca[];
  total: string;
  rotuloTotal: string;
  animar: boolean;
  percentual: (valor: number) => string;
}

/** Lado do desenho, em px (o mesmo do SCSS). */
const LADO = 150;

export function lerEstilo(elemento: Element): EstiloRosca {
  const estilo = getComputedStyle(elemento);
  const token = (nome: string) => estilo.getPropertyValue(nome).trim();
  return {
    cores: {
      sucesso: token('--cor-sucesso'),
      info: token('--cor-info'),
      destaque: token('--cor-destaque'),
      erro: token('--cor-erro'),
    },
    borda: token('--cor-borda'),
    superficie: token('--cor-superficie'),
    texto: token('--cor-texto'),
    textoSuave: token('--cor-texto-suave'),
    fonte: token('--fonte-familia'),
    tamanhoTotal: parseFloat(token('--fonte-tamanho-22')),
    tamanhoRotulo: parseFloat(token('--fonte-tamanho-11')),
    pesoTotal: Number(token('--fonte-peso-forte')),
  };
}

/** A dica vai como elemento, e não como HTML: o rótulo vem dos dados. */
function conteudoDica(texto: string): HTMLElement {
  const elemento = document.createElement('span');
  elemento.textContent = texto;
  return elemento;
}

export function montarOpcoes(dados: DadosGraficoRosca, estilo: EstiloRosca): EChartsCoreOption {
  const textoCentral = (text: string, y: number, fill: string, tamanho: number, peso: number) => ({
    type: 'text',
    x: LADO / 2,
    y,
    silent: true,
    style: {
      text,
      fill,
      fontFamily: estilo.fonte,
      fontSize: tamanho,
      fontWeight: peso,
      textAlign: 'center',
      textVerticalAlign: 'middle',
    },
  });

  return {
    animation: dados.animar,
    tooltip: {
      trigger: 'item',
      confine: true,
      backgroundColor: estilo.superficie,
      borderColor: estilo.borda,
      borderWidth: 1,
      textStyle: {
        color: estilo.texto,
        fontFamily: estilo.fonte,
        fontSize: estilo.tamanhoRotulo,
      },
      extraCssText: 'box-shadow: none;',
      formatter: (parametros: unknown) => {
        const { name, value } = parametros as { name: string; value: number };
        return conteudoDica(`${name}: ${dados.percentual(value)}`);
      },
    },
    graphic: [
      textoCentral(dados.total, 67, estilo.texto, estilo.tamanhoTotal, estilo.pesoTotal),
      textoCentral(dados.rotuloTotal, 88, estilo.textoSuave, estilo.tamanhoRotulo, 400),
    ],
    series: [
      {
        type: 'pie',
        radius: ['64%', '88%'],
        startAngle: 90,
        clockwise: true,
        label: { show: false },
        labelLine: { show: false },
        // Sem clique: o cursor não vira mão sobre a fatia. A dica por item continua.
        cursor: 'default',
        // Sem realce no ponteiro: o mockup não define e o padrão do ECharts usaria cores próprias.
        emphasis: { disabled: true, scale: false },
        // Com todos os percentuais zerados, o ECharts desenharia fatias iguais ou um anel cinza.
        stillShowZeroSum: false,
        showEmptyCircle: false,
        data: dados.fatias.map((fatia) => ({
          name: fatia.rotulo,
          value: fatia.percentual,
          itemStyle: { color: estilo.cores[fatia.cor] },
        })),
      },
    ],
  };
}
