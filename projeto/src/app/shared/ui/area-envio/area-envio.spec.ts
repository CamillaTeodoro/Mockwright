import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatIconHarness } from '@angular/material/icon/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { AreaEnvio } from './area-envio';

const MB = 1024 * 1024;
const ERRO_TIPO = 'Tipo de arquivo não aceito. Envie PDF, PNG ou JPG.';

function arquivoDe(nome = 'ordem.pdf', tipo = 'application/pdf', bytes = 1024): File {
  return new File([new Uint8Array(bytes)], nome, { type: tipo });
}

function dadosCom(...arquivos: File[]): DataTransfer {
  const dados = new DataTransfer();
  arquivos.forEach((arquivo) => dados.items.add(arquivo));
  return dados;
}

interface Entradas {
  arquivo?: File | null;
  tiposAceitos?: string[];
  tamanhoMaximoMb?: number;
  textoArrastar?: string;
  textoAjuda?: string;
  desabilitado?: boolean;
}

async function criar(entradas: Entradas = {}) {
  TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  const fixture: ComponentFixture<AreaEnvio> = TestBed.createComponent(AreaEnvio);
  fixture.componentRef.setInput('rotuloAcessivel', 'Anexos');
  for (const [nome, valor] of Object.entries(entradas)) {
    fixture.componentRef.setInput(nome, valor);
  }
  const emitidos: (File | null)[] = [];
  fixture.componentInstance.arquivo.subscribe((valor) => emitidos.push(valor));
  await fixture.whenStable();

  const raiz = fixture.nativeElement as HTMLElement;
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const um = (seletor: string): HTMLElement => {
    const elemento = raiz.querySelector<HTMLElement>(seletor);
    expect(elemento, seletor).not.toBeNull();
    return elemento as HTMLElement;
  };
  const area = () => page.getByRole('group', { name: 'Anexos' }).element() as HTMLElement;
  const campo = () => um('input[type="file"]') as HTMLInputElement;
  const selecionar = () =>
    page.getByRole('button', { name: 'selecione um arquivo' }).element() as HTMLButtonElement;
  const remover = () =>
    page.getByRole('button', { name: 'Remover arquivo' }).element() as HTMLButtonElement;
  const alerta = () => raiz.querySelector<HTMLElement>('[role="alert"]');
  const atual = () => fixture.componentInstance.arquivo();

  const escolher = async (...arquivos: File[]) => {
    campo().files = dadosCom(...arquivos).files;
    campo().dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };
  const arrasto = async (
    tipo: 'dragenter' | 'dragover' | 'dragleave' | 'drop',
    dados: DataTransfer | null = dadosCom(arquivoDe()),
    alvo: Element = area(),
    relatedTarget: EventTarget | null = null,
  ) => {
    const evento = new DragEvent(tipo, {
      bubbles: true,
      cancelable: true,
      dataTransfer: dados,
      relatedTarget,
    });
    alvo.dispatchEvent(evento);
    await fixture.whenStable();
    return evento;
  };
  const corDeFundo = () => getComputedStyle(area()).backgroundColor;

  return {
    fixture,
    raiz,
    loader,
    um,
    area,
    campo,
    selecionar,
    remover,
    alerta,
    atual,
    emitidos,
    escolher,
    arrasto,
    corDeFundo,
  };
}

describe('AreaEnvio', () => {
  afterEach(async () => {
    await page.viewport(1280, 800);
    definirTema('claro');
  });

  it('CA-01: sem arquivo mostra os textos padrão e o botão "selecione um arquivo"', async () => {
    const { loader, area, alerta, raiz } = await criar();
    const botao = await loader.getHarness(MatButtonHarness);

    expect(await botao.getText()).toBe('selecione um arquivo');
    expect(await botao.isDisabled()).toBe(false);
    expect(area().textContent).toContain('Arraste a ordem de compra aqui ou');
    expect(area().textContent).toContain('PDF ou imagem, até 10 MB');
    expect(raiz.textContent).not.toContain('description');
    expect(alerta()).toBeNull();
  });

  it('Entradas: textoArrastar, textoAjuda e rotuloAcessivel são exibidos', async () => {
    const { fixture, area } = await criar({ textoArrastar: 'Solte aqui ou', textoAjuda: 'Só PDF' });

    expect(area().textContent).toContain('Solte aqui ou');
    expect(area().textContent).toContain('Só PDF');

    fixture.componentRef.setInput('rotuloAcessivel', 'Comprovante');
    await fixture.whenStable();
    await expect.element(page.getByRole('group', { name: 'Comprovante' })).toBeVisible();
  });

  it('CA-02: um PDF de 1 MB escolhido pelo seletor vai para arquivo e mostra nome e tamanho', async () => {
    const { fixture, campo, atual, emitidos, loader, area } = await criar();
    const pdf = arquivoDe('pedido.pdf', 'application/pdf', MB);

    await userEvent.upload(campo(), pdf);
    await fixture.whenStable();

    expect(atual()?.name).toBe('pedido.pdf');
    expect(atual()?.size).toBe(MB);
    expect(emitidos).toHaveLength(1);
    expect(emitidos[0]).toBe(atual());
    await expect.element(page.getByText('pedido.pdf')).toBeVisible();
    await expect.element(page.getByText('1,0 MB')).toBeVisible();
    expect(area().textContent).not.toContain('Arraste a ordem');
    expect(area().textContent).not.toContain('PDF ou imagem');
    const icones = await loader.getAllHarnesses(MatIconHarness);
    expect(await Promise.all(icones.map((icone) => icone.getName()))).toEqual([
      'description',
      'close',
    ]);
  });

  it('CA-02: o campo é limpo depois da escolha, para aceitar o mesmo arquivo outra vez', async () => {
    const { fixture, campo } = await criar();

    await userEvent.upload(campo(), arquivoDe());
    await fixture.whenStable();

    expect(campo().value).toBe('');
    expect(campo().files).toHaveLength(0);
  });

  it('Interação: escolher outro arquivo substitui o atual; cancelar o seletor não muda nada', async () => {
    const { escolher, atual, emitidos } = await criar({ arquivo: arquivoDe('antigo.pdf') });

    await escolher();
    expect(atual()?.name).toBe('antigo.pdf');

    await escolher(arquivoDe('novo.jpg', 'image/jpeg'));
    expect(atual()?.name).toBe('novo.jpg');
    expect(emitidos).toHaveLength(1);
  });

  it('CA-03: um PNG válido solto sobre a área vai para arquivo', async () => {
    const { arrasto, atual, emitidos } = await criar();
    const png = arquivoDe('foto.png', 'image/png');

    const sobre = await arrasto('dragover', dadosCom(png));
    const solto = await arrasto('drop', dadosCom(png));

    expect(sobre.defaultPrevented).toBe(true);
    expect(solto.defaultPrevented).toBe(true);
    expect(atual()?.name).toBe('foto.png');
    expect(emitidos).toHaveLength(1);
  });

  it('CA-03: arrastar algo que não é arquivo é ignorado', async () => {
    const { arrasto, atual, corDeFundo } = await criar();
    const repouso = corDeFundo();
    const texto = new DataTransfer();
    texto.setData('text/plain', 'abc');

    const sobre = await arrasto('dragenter', texto);
    expect(corDeFundo()).toBe(repouso);
    const solto = await arrasto('drop', texto);
    const semDados = await arrasto('drop', null);
    await arrasto('dragenter', null);

    expect(sobre.defaultPrevented).toBe(false);
    expect(solto.defaultPrevented).toBe(false);
    expect(semDados.defaultPrevented).toBe(false);
    expect(atual()).toBeNull();
  });

  it('CA-04: tipo não aceito deixa arquivo nulo e mostra o erro com papel alert', async () => {
    const { escolher, atual, emitidos, alerta } = await criar();

    await escolher(arquivoDe('nota.txt', 'text/plain'));

    expect(atual()).toBeNull();
    expect(emitidos).toHaveLength(0);
    await expect.element(page.getByRole('alert')).toHaveTextContent(ERRO_TIPO);
    expect(alerta()?.textContent).toBe(ERRO_TIPO);
    await expect.element(page.getByRole('button', { name: 'selecione um arquivo' })).toBeVisible();
  });

  it('CA-04: tiposAceitos define o que é aceito e o atributo accept', async () => {
    const { escolher, atual, campo, alerta } = await criar({ tiposAceitos: ['text/csv'] });

    expect(campo().accept).toBe('text/csv');
    await escolher(arquivoDe());
    expect(atual()).toBeNull();
    expect(alerta()?.textContent).toBe(ERRO_TIPO);

    await escolher(arquivoDe('lista.csv', 'text/csv'));
    expect(atual()?.name).toBe('lista.csv');
    expect(alerta()).toBeNull();
  });

  it('CA-04: arquivo sem tipo informado é recusado', async () => {
    const { arrasto, atual, alerta } = await criar();

    await arrasto('drop', dadosCom(arquivoDe('sem-tipo', '')));

    expect(atual()).toBeNull();
    expect(alerta()?.textContent).toBe(ERRO_TIPO);
  });

  it('Interação: o accept padrão lista PDF, PNG e JPG', async () => {
    const { campo } = await criar();

    expect(campo().accept).toBe('application/pdf,image/png,image/jpeg');
  });

  it('CA-05: arquivo acima de 10 MB é recusado; no limite exato é aceito', async () => {
    const { escolher, atual, alerta } = await criar();

    await escolher(arquivoDe('grande.pdf', 'application/pdf', 10 * MB + 1));
    expect(atual()).toBeNull();
    expect(alerta()?.textContent).toBe('O arquivo excede 10 MB.');

    await escolher(arquivoDe('limite.pdf', 'application/pdf', 10 * MB));
    expect(atual()?.name).toBe('limite.pdf');
    expect(alerta()).toBeNull();
  });

  it('CA-05: a mensagem usa o valor de tamanhoMaximoMb, com vírgula decimal', async () => {
    const { escolher, atual, alerta } = await criar({ tamanhoMaximoMb: 1.5 });

    await escolher(arquivoDe('a.pdf', 'application/pdf', 1.5 * MB + 1));

    expect(atual()).toBeNull();
    expect(alerta()?.textContent).toBe('O arquivo excede 1,5 MB.');
  });

  it('Estados (Erro): com tipo e tamanho inválidos aparece a mensagem de tipo', async () => {
    const { escolher, alerta } = await criar({ tamanhoMaximoMb: 0 });

    await escolher(arquivoDe('nota.txt', 'text/plain'));

    expect(alerta()?.textContent).toBe(ERRO_TIPO);
  });

  it('CA-06: "Remover arquivo" volta a nulo, reexibe os textos e foca "selecione um arquivo"', async () => {
    const { fixture, loader, atual, emitidos, area, selecionar } = await criar({
      arquivo: arquivoDe(),
    });
    const botao = await loader.getHarness(MatButtonHarness.with({ variant: 'icon' }));

    await botao.click();
    await fixture.whenStable();

    expect(atual()).toBeNull();
    expect(emitidos).toEqual([null]);
    expect(area().textContent).toContain('Arraste a ordem de compra aqui ou');
    expect(area().textContent).toContain('PDF ou imagem, até 10 MB');
    expect(document.activeElement).toBe(selecionar());
  });

  it('CA-06: remover apaga a mensagem de erro', async () => {
    const { escolher, remover, alerta, fixture } = await criar({ arquivo: arquivoDe() });
    await escolher(arquivoDe('nota.txt', 'text/plain'));
    expect(alerta()).not.toBeNull();

    await userEvent.click(remover());
    await fixture.whenStable();

    expect(alerta()).toBeNull();
  });

  it('Suposição: trocar arquivo por fora não apaga a mensagem de erro', async () => {
    const { fixture, escolher, alerta } = await criar();
    await escolher(arquivoDe('nota.txt', 'text/plain'));

    fixture.componentRef.setInput('arquivo', arquivoDe('externo.pdf'));
    await fixture.whenStable();

    await expect.element(page.getByText('externo.pdf')).toBeVisible();
    expect(alerta()?.textContent).toBe(ERRO_TIPO);
  });

  it('CA-07: de dois arquivos soltos só o primeiro é usado', async () => {
    const { arrasto, atual, emitidos } = await criar();

    await arrasto('drop', dadosCom(arquivoDe('um.pdf'), arquivoDe('dois.pdf')));

    expect(atual()?.name).toBe('um.pdf');
    expect(emitidos).toHaveLength(1);
  });

  it('CA-07: se o primeiro é inválido, o segundo não é usado', async () => {
    const { arrasto, atual, alerta } = await criar();

    await arrasto('drop', dadosCom(arquivoDe('um.txt', 'text/plain'), arquivoDe('dois.pdf')));

    expect(atual()).toBeNull();
    expect(alerta()?.textContent).toBe(ERRO_TIPO);
  });

  it('CA-08: mostra "Arrastando" sobre a área e volta ao padrão ao sair', async () => {
    const { arrasto, corDeFundo, area } = await criar();
    const repouso = corDeFundo();

    await arrasto('dragenter');
    const ativo = corDeFundo();
    expect(ativo).not.toBe(repouso);

    // Passar entre os filhos da área não encerra o estado.
    const filho = area().querySelector('p') as Element;
    await arrasto('dragleave', dadosCom(arquivoDe()), area(), filho);
    expect(corDeFundo()).toBe(ativo);

    await arrasto('dragleave', dadosCom(arquivoDe()), filho, document.body);
    expect(corDeFundo()).toBe(repouso);
  });

  it('CA-08: soltar encerra o estado "Arrastando"', async () => {
    const { arrasto, corDeFundo } = await criar();
    const repouso = corDeFundo();

    await arrasto('dragover');
    await arrasto('drop');

    expect(corDeFundo()).toBe(repouso);
  });

  it('CA-10: arquivo inválido mantém o anterior e mostra o erro; um válido apaga o erro', async () => {
    const anterior = arquivoDe('anterior.pdf');
    const { escolher, atual, emitidos, alerta } = await criar({ arquivo: anterior });

    await escolher(arquivoDe('nota.txt', 'text/plain'));

    expect(atual()).toBe(anterior);
    expect(emitidos).toHaveLength(0);
    expect(alerta()?.textContent).toBe(ERRO_TIPO);
    await expect.element(page.getByText('anterior.pdf')).toBeVisible();

    await escolher(arquivoDe('novo.pdf'));
    expect(alerta()).toBeNull();
  });

  it('CA-10: soltar sobre um arquivo presente substitui se for válido e mantém se não for', async () => {
    const { arrasto, atual, emitidos, alerta } = await criar({
      arquivo: arquivoDe('anterior.pdf'),
    });

    await arrasto('drop', dadosCom(arquivoDe('novo.png', 'image/png')));
    expect(atual()?.name).toBe('novo.png');
    expect(emitidos).toEqual([atual()]);
    await expect.element(page.getByText('novo.png')).toBeVisible();
    const substituto = atual();

    await arrasto('drop', dadosCom(arquivoDe('nota.txt', 'text/plain')));
    expect(atual()).toBe(substituto);
    expect(emitidos).toHaveLength(1);
    expect(alerta()?.textContent).toBe(ERRO_TIPO);
    await expect.element(page.getByText('novo.png')).toBeVisible();
  });

  it('Suposição: aceito pelo seletor com foco em "selecione um arquivo", o foco vai para "Remover arquivo"', async () => {
    const { fixture, campo, selecionar, remover } = await criar();
    await userEvent.tab();
    expect(document.activeElement).toBe(selecionar());

    await userEvent.upload(campo(), arquivoDe());
    await fixture.whenStable();

    expect(document.activeElement).toBe(remover());
  });

  it('Suposição: arquivo solto ou recusado não move o foco', async () => {
    const { escolher, arrasto, selecionar, atual } = await criar();
    await userEvent.tab();
    const botao = selecionar();

    await escolher(arquivoDe('nota.txt', 'text/plain'));
    expect(document.activeElement).toBe(botao);

    await arrasto('drop');
    expect(atual()).not.toBeNull();
    expect(document.activeElement).toBe(document.body);
  });

  it('Suposição: sem foco no botão, escolher pelo seletor não move o foco', async () => {
    const { escolher, atual } = await criar();

    await escolher(arquivoDe());

    expect(atual()).not.toBeNull();
    expect(document.activeElement).toBe(document.body);
  });

  it('CA-11: desabilitado sem arquivo não aceita soltar nem mostra "Arrastando"', async () => {
    const { arrasto, atual, corDeFundo, selecionar, campo, emitidos, alerta } = await criar({
      desabilitado: true,
    });
    const repouso = corDeFundo();
    const dados = dadosCom(arquivoDe());
    dados.dropEffect = 'copy';

    const sobre = await arrasto('dragover', dados);
    expect(sobre.defaultPrevented).toBe(true);
    expect(dados.dropEffect).toBe('none');
    expect(corDeFundo()).toBe(repouso);

    const solto = await arrasto('drop');
    await arrasto('drop', dadosCom(arquivoDe('nota.txt', 'text/plain')));
    expect(solto.defaultPrevented).toBe(true);
    expect(atual()).toBeNull();
    expect(emitidos).toHaveLength(0);
    expect(alerta()).toBeNull();
    expect(selecionar().disabled).toBe(true);
    expect(campo().disabled).toBe(true);
  });

  it('CA-11: desabilitado com arquivo, "Remover arquivo" fica desabilitado e soltar não substitui', async () => {
    const anterior = arquivoDe('anterior.pdf');
    const { loader, arrasto, atual } = await criar({ arquivo: anterior, desabilitado: true });
    const botao = await loader.getHarness(MatButtonHarness);

    await arrasto('drop', dadosCom(arquivoDe('novo.pdf')));

    expect(await botao.isDisabled()).toBe(true);
    expect(atual()).toBe(anterior);
  });

  it('CA-11: desabilitar durante o arrasto encerra o estado "Arrastando"', async () => {
    const { fixture, arrasto, corDeFundo } = await criar();
    const repouso = corDeFundo();
    await arrasto('dragenter');

    fixture.componentRef.setInput('desabilitado', true);
    await fixture.whenStable();

    expect(corDeFundo()).toBe(repouso);
  });

  it('Estados (Desabilitado): área e botões ficam com opacidade .45, aplicada uma só vez', async () => {
    const { fixture, area, selecionar, remover } = await criar({ desabilitado: true });
    expect(getComputedStyle(area()).opacity).toBe('0.45');
    expect(getComputedStyle(selecionar()).opacity).toBe('1');

    fixture.componentRef.setInput('arquivo', arquivoDe());
    await fixture.whenStable();
    expect(getComputedStyle(area()).opacity).toBe('0.45');
    expect(getComputedStyle(remover()).opacity).toBe('1');

    fixture.componentRef.setInput('desabilitado', false);
    await fixture.whenStable();
    expect(getComputedStyle(area()).opacity).toBe('1');
  });

  it('CA-12: 348.160 bytes aparecem como "340 KB" e 1.048.576 como "1,0 MB"', async () => {
    const { fixture, um } = await criar();
    const tamanhoDe = async (bytes: number) => {
      fixture.componentRef.setInput('arquivo', arquivoDe('a.pdf', 'application/pdf', bytes));
      await fixture.whenStable();
      return um('.tamanho').textContent;
    };

    expect(await tamanhoDe(348_160)).toBe('340 KB');
    expect(await tamanhoDe(MB)).toBe('1,0 MB');
    expect(await tamanhoDe(1_258_291)).toBe('1,2 MB');
    expect(await tamanhoDe(1536)).toBe('2 KB');
    expect(await tamanhoDe(0)).toBe('0 KB');
  });

  it('Interação: Tab alcança o botão e Enter e Espaço abrem o seletor, sem enviar formulário', async () => {
    const { campo, selecionar } = await criar();
    let aberturas = 0;
    campo().addEventListener('click', (evento) => {
      evento.preventDefault();
      aberturas += 1;
    });

    await userEvent.tab();
    expect(document.activeElement).toBe(selecionar());
    await userEvent.keyboard('{Enter}');
    expect(aberturas).toBe(1);
    await userEvent.keyboard(' ');
    expect(aberturas).toBe(2);
    await userEvent.click(selecionar());
    expect(aberturas).toBe(3);
    expect(selecionar().type).toBe('button');
  });

  it('Interação: o campo nativo fica oculto e fora da ordem de Tab', async () => {
    const { campo, selecionar } = await criar();

    expect(getComputedStyle(campo()).opacity).toBe('0');
    expect(campo().getBoundingClientRect().width).toBeLessThanOrEqual(1);
    expect(campo().tabIndex).toBe(-1);
    await userEvent.tab();
    expect(document.activeElement).toBe(selecionar());
    await userEvent.tab();
    expect(document.activeElement).not.toBe(campo());
  });

  it('Interação: "Remover arquivo" é alcançável por Tab, não envia formulário e opera por teclado', async () => {
    const { fixture, remover, atual, um, escolher } = await criar({ arquivo: arquivoDe() });

    // O clique no nome fixa o ponto de partida da navegação por Tab dentro da área.
    await userEvent.click(um('.nome'));
    await userEvent.tab();
    expect(document.activeElement).toBe(remover());
    expect(remover().type).toBe('button');
    await userEvent.keyboard('{Enter}');
    await fixture.whenStable();
    expect(atual()).toBeNull();

    await escolher(arquivoDe());
    await userEvent.click(um('.nome'));
    await userEvent.tab();
    expect(document.activeElement).toBe(remover());
    await userEvent.keyboard(' ');
    await fixture.whenStable();
    expect(atual()).toBeNull();
  });

  it('Estados (Padrão): borda tracejada de 2px, raio 10px, padding 22px, centralizada', async () => {
    const { area, selecionar, um } = await criar();
    const estilo = getComputedStyle(area());

    expect(estilo.borderTopStyle).toBe('dashed');
    expect(estilo.borderTopWidth).toBe('2px');
    expect(estilo.borderRadius).toBe('10px');
    expect(estilo.padding).toBe('22px');
    expect(estilo.textAlign).toBe('center');
    expect(getComputedStyle(um('.convite')).fontSize).toBe('14px');
    expect(getComputedStyle(um('.ajuda')).fontSize).toBe('12px');
    const link = getComputedStyle(selecionar());
    expect(link.textDecorationLine).toBe('underline');
    expect(link.fontSize).toBe('14px');
    expect(link.fontWeight).toBe('400');
    expect(link.paddingLeft).toBe('0px');
    expect(um('.ajuda').getBoundingClientRect().top).toBeGreaterThanOrEqual(
      selecionar().getBoundingClientRect().bottom,
    );
  });

  it('Responsividade: ocupa a largura disponível e os textos quebram linha', async () => {
    const { raiz, area, um } = await criar({ textoAjuda: 'x'.repeat(200) });
    raiz.style.width = '600px';
    expect(area().getBoundingClientRect().width).toBe(600);

    raiz.style.width = '200px';
    expect(area().getBoundingClientRect().width).toBe(200);
    expect(area().scrollWidth).toBeLessThanOrEqual(area().clientWidth);
    expect(um('.ajuda').getBoundingClientRect().height).toBeGreaterThan(40);
  });

  it('Responsividade: nome longo trunca com reticências sem empurrar tamanho e botão', async () => {
    await page.viewport(360, 800);
    const nome = `${'ordem-de-compra-'.repeat(10)}.pdf`;
    const { area, um, remover } = await criar({ arquivo: arquivoDe(nome) });
    const elemento = um('.nome');

    expect(getComputedStyle(elemento).textOverflow).toBe('ellipsis');
    expect(getComputedStyle(elemento).overflow).toBe('hidden');
    expect(getComputedStyle(elemento).whiteSpace).toBe('nowrap');
    expect(elemento.scrollWidth).toBeGreaterThan(elemento.clientWidth);
    expect(area().scrollWidth).toBeLessThanOrEqual(area().clientWidth);
    expect(remover().getBoundingClientRect().width).toBe(32);
    expect(remover().getBoundingClientRect().right).toBeLessThan(
      area().getBoundingClientRect().right,
    );
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('cores no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    beforeEach(() => definirTema(tema));

    it('COR: CA-09 padrão', async () => {
      const { area, selecionar, um } = await criar();

      expect(corDe(area(), 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(area(), 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(um('.convite'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(um('.ajuda'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(selecionar(), 'color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(selecionar(), 'background-color')).toBe('rgba(0, 0, 0, 0)');
    });

    it('COR: CA-09 arrastando', async () => {
      const { arrasto, area, selecionar, um } = await criar();

      await arrasto('dragenter');

      expect(corDe(area(), 'border-top-color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(area(), 'background-color')).toBe(cor('--cor-primaria-clara'));
      expect(corDe(um('.convite'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(um('.ajuda'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(selecionar(), 'color')).toBe(cor('--cor-texto'));
    });

    it('COR: CA-09 mensagem de erro', async () => {
      const { escolher, um } = await criar();

      await escolher(arquivoDe('nota.txt', 'text/plain'));

      expect(corDe(um('[role="alert"]'), 'color')).toBe(cor('--cor-erro-texto'));
      expect(getComputedStyle(um('[role="alert"]')).fontSize).toBe('12px');
    });

    it('COR: Estados (Com arquivo) ícone, nome, tamanho e botão de remover', async () => {
      const { um, remover, arrasto } = await criar({ arquivo: arquivoDe() });

      expect(corDe(um('.arquivo > mat-icon'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(um('.nome'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(um('.tamanho'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(remover(), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(remover(), 'background-color')).toBe('rgba(0, 0, 0, 0)');

      await arrasto('dragenter');
      expect(corDe(um('.arquivo > mat-icon'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(um('.tamanho'), 'color')).toBe(cor('--cor-texto'));
    });

    it('COR: hover do link e do botão de remover', async () => {
      const { fixture, selecionar, remover } = await criar();
      const camada = (botao: Element) =>
        botao.querySelector('.mat-mdc-button-persistent-ripple') as Element;

      await userEvent.hover(selecionar());
      expect(corDe(selecionar(), 'color')).toBe(cor('--cor-primaria-texto'));
      expect(getComputedStyle(camada(selecionar()), '::before').opacity).toBe('0');

      fixture.componentRef.setInput('arquivo', arquivoDe());
      await fixture.whenStable();
      await userEvent.hover(remover());
      expect(corDe(remover(), 'background-color')).toBe(cor('--cor-fundo'));
      expect(corDe(remover(), 'border-top-color')).toBe(cor('--cor-borda'));
      expect(getComputedStyle(camada(remover()), '::before').opacity).toBe('0');
      await userEvent.unhover(remover());
    });

    it('COR: foco visível com --cor-foco no link e no botão de remover', async () => {
      const { fixture, selecionar, remover, um } = await criar();

      await userEvent.click(um('.ajuda'));
      await userEvent.tab({ shift: true });
      expect(document.activeElement).toBe(selecionar());
      expect(corDe(selecionar(), 'outline-color')).toBe(cor('--cor-foco'));
      expect(getComputedStyle(selecionar()).outlineStyle).toBe('solid');
      expect(getComputedStyle(selecionar()).outlineWidth).toBe('2px');

      fixture.componentRef.setInput('arquivo', arquivoDe());
      await fixture.whenStable();
      await userEvent.click(um('.nome'));
      await userEvent.tab();
      expect(document.activeElement).toBe(remover());
      expect(corDe(remover(), 'outline-color')).toBe(cor('--cor-foco'));
      expect(getComputedStyle(remover()).outlineStyle).toBe('solid');
    });

    it('COR: desabilitado mantém as cores do estado normal', async () => {
      const { fixture, area, selecionar, remover, um } = await criar({ desabilitado: true });

      expect(corDe(area(), 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(area(), 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(um('.convite'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(um('.ajuda'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(selecionar(), 'color')).toBe(cor('--cor-primaria-texto'));

      fixture.componentRef.setInput('arquivo', arquivoDe());
      await fixture.whenStable();
      expect(corDe(um('.arquivo > mat-icon'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(um('.tamanho'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(um('.nome'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(remover(), 'color')).toBe(cor('--cor-texto'));
    });
  });
});
