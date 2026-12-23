import { EChartsCoreOption } from 'echarts/core';

export interface ValorCategoria {
  categoria: string;
  valor: number;
}

/** Valores dos tokens já resolvidos: o ECharts não entende `var(--...)`. */
export interface EstiloGraficoBarras {
  primaria: string;
  destaque: string;
  borda: string;
  superficie: string;
  texto: string;
  textoSuave: string;
  fonte: string;
  tamanhoFonte: number;
  pesoForte: number;
  raio: number;
}

export interface DadosGraficoBarras {
  dados: ValorCategoria[];
  animar: boolean;
  rotuloValor: (valor: number) => string;
  moeda: (valor: number) => string;
}

export function lerEstilo(elemento: Element): EstiloGraficoBarras {
  const estilo = getComputedStyle(elemento);
  const token = (nome: string) => estilo.getPropertyValue(nome).trim();
  return {
    primaria: token('--cor-primaria'),
    destaque: token('--cor-destaque'),
    borda: token('--cor-borda'),
    superficie: token('--cor-superficie'),
    texto: token('--cor-texto'),
    textoSuave: token('--cor-texto-suave'),
    fonte: token('--fonte-familia'),
    tamanhoFonte: parseFloat(token('--fonte-tamanho-11')),
    pesoForte: Number(token('--fonte-peso-forte')),
    raio: parseFloat(token('--raio-mini')),
  };
}

export function montarOpcoes(
  grafico: DadosGraficoBarras,
  estilo: EstiloGraficoBarras,
): EChartsCoreOption {
  const valores = grafico.dados.map((item) => item.valor);
  // `indexOf` devolve a primeira: em empate só ela é destacada.
  const maior = valores.indexOf(Math.max(...valores));
  const fonte = { fontFamily: estilo.fonte, fontSize: estilo.tamanhoFonte };

  return {
    animation: grafico.animar,
    color: [estilo.primaria, estilo.destaque],
    textStyle: { fontFamily: estilo.fonte },
    grid: { left: 30, right: 10, top: 20, bottom: 30 },
    tooltip: {
      trigger: 'item',
      confine: true,
      backgroundColor: estilo.superficie,
      borderColor: estilo.borda,
      borderWidth: 1,
      textStyle: { ...fonte, color: estilo.texto },
      extraCssText: 'box-shadow: none;',
      valueFormatter: (valor: unknown) => grafico.moeda(valor as number),
    },
    xAxis: {
      type: 'category',
      data: grafico.dados.map((item) => item.categoria),
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false },
      // Sem `interval: 0` o ECharts esconde categorias quando falta largura.
      axisLabel: { ...fonte, color: estilo.textoSuave, interval: 0 },
    },
    yAxis: {
      type: 'value',
      min: 0,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { show: false },
      splitLine: { lineStyle: { color: estilo.borda, width: 1 } },
    },
    series: [
      {
        type: 'bar',
        data: valores.map((value, indice) => ({
          value,
          itemStyle: { color: indice === maior ? estilo.destaque : estilo.primaria },
        })),
        barCategoryGap: '35%',
        itemStyle: { borderRadius: estilo.raio },
        label: {
          ...fonte,
          show: true,
          // O rótulo não recebe o ponteiro, que senão viraria a mão: a dica é só da barra.
          silent: true,
          position: 'top',
          color: estilo.texto,
          fontWeight: estilo.pesoForte,
          formatter: (item: { value: number }) => grafico.rotuloValor(item.value),
        },
        // Sem clique: o cursor não vira a mão. A dica por barra continua.
        cursor: 'default',
        // Sem realce no ponteiro: o mockup não define e o padrão do ECharts usaria cores próprias.
        emphasis: { disabled: true },
      },
    ],
  };
}
