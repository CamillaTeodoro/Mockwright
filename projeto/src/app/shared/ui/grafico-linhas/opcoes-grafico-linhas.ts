import { EChartsCoreOption } from 'echarts/core';

export interface SerieMensal {
  nome: string;
  valores: number[];
}

/** Valores dos tokens já resolvidos: o ECharts não entende `var(--...)`. */
export interface EstiloGrafico {
  primariaTexto: string;
  destaque: string;
  area: string;
  borda: string;
  superficie: string;
  texto: string;
  textoSuave: string;
  fonte: string;
  tamanhoFonte: number;
}

export interface DadosGraficoLinhas {
  categorias: string[];
  atual: SerieMensal;
  anterior: SerieMensal;
  animar: boolean;
  rotuloEixo: (valor: number) => string;
  moeda: (valor: number) => string;
}

export function lerEstilo(elemento: Element): EstiloGrafico {
  const estilo = getComputedStyle(elemento);
  const token = (nome: string) => estilo.getPropertyValue(nome).trim();
  return {
    primariaTexto: token('--cor-primaria-texto'),
    destaque: token('--cor-destaque'),
    area: token('--cor-grafico-area'),
    borda: token('--cor-borda'),
    superficie: token('--cor-superficie'),
    texto: token('--cor-texto'),
    textoSuave: token('--cor-texto-suave'),
    fonte: token('--fonte-familia'),
    tamanhoFonte: parseFloat(token('--fonte-tamanho-11')),
  };
}

export function montarOpcoes(dados: DadosGraficoLinhas, estilo: EstiloGrafico): EChartsCoreOption {
  const rotulo = {
    color: estilo.textoSuave,
    fontFamily: estilo.fonte,
    fontSize: estilo.tamanhoFonte,
  };
  // O ECharts estenderia o eixo com valores além das categorias.
  const atual = dados.atual.valores.slice(0, dados.categorias.length);
  const anterior = dados.anterior.valores.slice(0, dados.categorias.length);
  // Só o último valor da série atual tem ponto.
  const ultimo = atual.length - 1;
  const serie = {
    type: 'line',
    smooth: false,
    symbol: 'none',
    showAllSymbol: true,
    // Sem clique: os traços não recebem o ponteiro, que senão viraria a mão. A dica por eixo continua.
    silent: true,
    // Sem realce no ponteiro: o mockup não define e o padrão do ECharts usaria cores próprias.
    emphasis: { disabled: true, scale: false },
  };

  return {
    animation: dados.animar,
    color: [estilo.primariaTexto, estilo.destaque],
    textStyle: { fontFamily: estilo.fonte },
    grid: { left: 48, right: 10, top: 16, bottom: 24 },
    tooltip: {
      trigger: 'axis',
      confine: true,
      axisPointer: { type: 'none' },
      backgroundColor: estilo.superficie,
      borderColor: estilo.borda,
      borderWidth: 1,
      textStyle: { color: estilo.texto, fontFamily: estilo.fonte, fontSize: estilo.tamanhoFonte },
      extraCssText: 'box-shadow: none;',
      valueFormatter: (valor: unknown) => dados.moeda(valor as number),
    },
    xAxis: {
      type: 'category',
      data: dados.categorias,
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: rotulo,
    },
    yAxis: {
      type: 'value',
      min: 0,
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: estilo.borda, width: 1 } },
      axisLabel: { ...rotulo, formatter: dados.rotuloEixo },
    },
    series: [
      {
        ...serie,
        name: dados.atual.nome,
        data: atual.map((value, indice) =>
          indice === ultimo
            ? {
                value,
                symbol: 'circle',
                symbolSize: 9,
                itemStyle: {
                  color: estilo.primariaTexto,
                  borderColor: estilo.superficie,
                  borderWidth: 2,
                },
              }
            : value,
        ),
        lineStyle: { color: estilo.primariaTexto, width: 2.5 },
        areaStyle: { color: estilo.area, opacity: 1 },
        z: 3,
      },
      {
        ...serie,
        name: dados.anterior.nome,
        data: anterior,
        lineStyle: { color: estilo.destaque, width: 2, type: [5, 4] },
        itemStyle: { color: estilo.destaque },
        z: 2,
      },
    ],
  };
}
