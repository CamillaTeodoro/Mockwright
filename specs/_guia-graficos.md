# Guia para os gráficos (ngx-echarts 22 + ECharts 6.1)

Registrado pelo desenvolvedor do `grafico-linhas`, primeiro gráfico do projeto. Vale para `grafico-rosca` e `grafico-barras`. Veja o código em `projeto/src/app/shared/ui/grafico-linhas/` (inclusive `opcoes-grafico-linhas.ts` e o helper `redesenhar` do spec).

1. **Providers**, no próprio componente:
   ```ts
   import * as echarts from 'echarts/core';
   echarts.use([LineChart /* PieChart, BarChart */, GridComponent, TooltipComponent, SVGRenderer]);
   // no @Component
   providers: [provideEchartsCore({ echarts })], imports: [NgxEchartsDirective]
   ```
2. **SVG:** `<div echarts [options]="opcoes()" [initOpts]="initOpts">` com `initOpts = { renderer: 'svg' as const }`. Guarde o objeto num campo, não crie no template. A altura vem do SCSS; sem altura a diretiva força 400px. `autoResize` já vem ligado.
3. **`finished`**
   - Primeira renderização: depois de `detectChanges()`, assine `fixture.debugElement.query(By.directive(NgxEchartsDirective)).injector.get(NgxEchartsDirective).chartFinished`. A assinatura precisa ser feita antes da criação do gráfico, que roda num `setTimeout`.
   - Atualizações: a assinatura tardia de `chartFinished` nunca dispara. Use `echarts.getInstanceByDom(el).on('finished', ...)`, registrado antes da mudança.
4. **Cores**
   - O ECharts não entende `var()`. Leia com `getComputedStyle(host).getPropertyValue('--cor-...').trim()`.
   - No SVG as cores saem como atributos (`fill`, `stroke`); `corDe(el, 'fill' | 'stroke')` funciona.
   - `rgba` vira `fill="rgb(...)"` mais `fill-opacity`, então compare as duas partes.
   - A grade sai sem `stroke-width`.
   - `areaStyle` tem opacidade padrão 0.7: ponha `opacity: 1`.
5. **Troca de tema:** `computed` que lê `inject(TemaService).tema()` antes de ler os tokens; a diretiva refaz com `notMerge`. No teste, troque por `TemaService.alternar()`. O serviço aplica `data-tema` ao nascer, então grave `localStorage['lume-tema']` antes de criar o componente.
6. **Padrões do ECharts que trazem cor ou comportamento indesejado**
   - `emphasis: { disabled: true, scale: false }`: só `disabled` ainda amplia o símbolo no hover. Na rosca, confira o `scale` do `PieChart`.
   - `tooltip.axisPointer: { type: 'none' }`.
   - `tooltip.textStyle.color` (vale para nome e valor), `backgroundColor`, `borderColor` e `extraCssText: 'box-shadow: none;'`.
   - Declare `color: [...]` com as cores da paleta.
   - No hover sobra um `path` com `d` vazio; filtre por `d` ao contar traços.
7. **Animação:** `animation: !matchMedia('(prefers-reduced-motion: reduce)').matches`. No teste, `vi.spyOn(window, 'matchMedia')` só para essa consulta, repassando as demais ao original.
8. **Dica no teste:** `userEvent.hover(grafico, { position: { x: chart.convertToPixel({ xAxisIndex: 0 }, 'dez'), y } })`. A dica é o `div` filho do contêiner que não tem `svg`.
9. **Tabela oculta:** `.cdk-visually-hidden` não é global. No SCSS, `@use '@angular/cdk' as cdk; @include cdk.a11y-visually-hidden;`, aplicado num `div` em volta da `table`.
10. **Dados:** série com mais valores que categorias estende o desenho; corte com `slice(0, categorias.length)`.
11. **Cursor:** o ECharts mostra o cursor de mão por padrão, mesmo sem clique. `cursor: 'default'` na série corrige só os símbolos; no gráfico de linhas, `silent: true` nas séries resolveu tudo e a dica com `trigger: 'axis'` continuou funcionando (serve para barras). Na rosca a dica é por item (`trigger: 'item'`) e `silent: true` a desligaria: use `cursor: 'default'` na série `pie`. Para testar: passar o mouse e ler `getComputedStyle(svg.parentElement).cursor`.
12. **Redimensionamento no teste:** não use espera de tempo fixo; aguarde o primeiro aviso de um `ResizeObserver` próprio, criado depois do da diretiva.
13. **Rótulo de série:** o rótulo de série do ECharts mostra cursor de mão mesmo com `cursor: 'default'` na série; `label.silent: true` resolve.
14. **Dica nos testes:** para achar a dica, filtre também por texto não vazio; o ECharts mantém outro `div` visível e vazio dentro do contêiner.
