import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import {
  MatCalendarHarness,
  MatDatepickerToggleHarness,
} from '@angular/material/datepicker/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatRadioGroupHarness } from '@angular/material/radio/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatSlideToggleHarness } from '@angular/material/slide-toggle/testing';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../../../../testing/cores';
import { provedoresDeTeste } from '../../../../testing/provedores';
import { Cliente } from '../../../core/modelos';
import { criarFormularioPedido, FormGroupPedido, lerDadosPedido } from './criar-formulario-pedido';
import { FormularioPedido } from './formulario-pedido';

const HOJE = new Date(2026, 11, 23);
const CLIENTES: Cliente[] = [
  { id: 'c1', nome: 'Mercado Bela Vista' },
  { id: 'c2', nome: 'Padaria Dois Irmãos' },
  { id: 'c3', nome: 'Empório Serra Azul' },
];

const ERRO_CLIENTE = 'Selecione um cliente.';
const ERRO_EMAIL_VAZIO = 'Informe o e-mail.';
const ERRO_EMAIL = 'Informe um e-mail válido.';
const ERRO_DATA = 'Informe uma data válida.';
const ERRO_DATA_ANTERIOR = 'A data de entrega não pode ser anterior a hoje.';
const ERRO_DESCONTO = 'Informe um número inteiro de 0 a 30.';
const MAXIMO = 'Máximo de 30% sem aprovação da gerência.';

/** Ordem dos mat-form-field na tela. */
const CAMPO = { cliente: 0, email: 1, data: 2, desconto: 3, observacoes: 4 };

describe('FormularioPedido', () => {
  let fixture: ComponentFixture<FormularioPedido>;
  let formulario: FormGroupPedido;

  const raiz = () => fixture.nativeElement as HTMLElement;
  const carregador = () => TestbedHarnessEnvironment.loader(fixture);
  const documento = () => TestbedHarnessEnvironment.documentRootLoader(fixture);
  const elemento = <T extends Element = HTMLElement>(seletor: string): T => {
    const achado = document.querySelector<T>(seletor);
    expect(achado, seletor).not.toBeNull();
    return achado as T;
  };
  const todos = (seletor: string) => Array.from(document.querySelectorAll<HTMLElement>(seletor));
  const combo = () => elemento('mat-select');
  const email = () => elemento<HTMLInputElement>('input[type="email"]');
  const data = () => elemento<HTMLInputElement>('input[aria-haspopup="dialog"]');
  const desconto = () => elemento<HTMLInputElement>('input[type="number"]');
  const observacoes = () => elemento<HTMLTextAreaElement>('textarea');
  const arquivo = () => elemento<HTMLInputElement>('input[type="file"]');
  const calendarioBotao = () => elemento<HTMLButtonElement>('mat-datepicker-toggle button');
  const selecao = () => carregador().getHarness(MatSelectHarness);
  const interruptor = () => carregador().getHarness(MatSlideToggleHarness);
  const caixa = (nome: string) => carregador().getHarness(MatCheckboxHarness.with({ label: nome }));
  const campos = () => carregador().getAllHarnesses(MatFormFieldHarness);
  const erros = async (indice: number) => (await campos())[indice].getTextErrors();
  const todosOsErros = async () =>
    (await Promise.all((await campos()).map((campo) => campo.getTextErrors()))).flat();
  const ajudas = async () => (await campos())[CAMPO.desconto].getTextHints();
  const titulos = () =>
    todos('form label, form .rotulo').filter((e) => !e.closest('.mdc-form-field'));
  const pdf = () => new File(['%PDF'], 'ordem.pdf', { type: 'application/pdf' });

  async function criar(clientes = CLIENTES, dataMinima = HOJE): Promise<void> {
    formulario = criarFormularioPedido(dataMinima);
    fixture = TestBed.createComponent(FormularioPedido);
    fixture.componentRef.setInput('formulario', formulario);
    fixture.componentRef.setInput('clientes', clientes);
    fixture.componentRef.setInput('dataMinima', dataMinima);
    await fixture.whenStable();
  }

  /** Preenche um campo de texto e sai dele. */
  async function preencher(campo: HTMLInputElement, valor: string): Promise<void> {
    await userEvent.fill(campo, valor);
    campo.blur();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    // O teste anterior pode ter deixado o ponteiro sobre um controle: vai para um canto vazio.
    await userEvent.hover(document.body, { position: { x: 1270, y: 790 } });
    definirTema('claro');
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
  });

  afterEach(async () => {
    vi.useRealTimers();
    fixture?.destroy();
    definirTema('claro');
    await page.viewport(1280, 800);
  });

  describe('formulário', () => {
    it('CA-01: nasce com os valores iniciais da tabela e inválido', () => {
      const novo = criarFormularioPedido(HOJE);

      expect(novo.getRawValue()).toStrictEqual({
        clienteId: '',
        email: '',
        dataEntrega: null,
        desconto: 0,
        pagamento: 'pix',
        enviarConfirmacao: true,
        entregaAgendada: false,
        urgente: false,
        observacoes: '',
        anexo: null,
      });
      expect(novo.invalid).toBe(true);
      expect(novo.controls.clienteId.hasError('required')).toBe(true);
      expect(novo.controls.email.hasError('required')).toBe(true);
      const invalidos = Object.entries(novo.controls).filter(([, c]) => c.invalid);
      expect(invalidos.map(([nome]) => nome)).toEqual(['clienteId', 'email']);
    });

    it('CA-01: os controles são nonNullable (reset volta aos valores iniciais)', () => {
      const novo = criarFormularioPedido(HOJE);
      novo.patchValue({ pagamento: 'boleto', enviarConfirmacao: false, desconto: 7 });

      novo.reset();

      expect(novo.getRawValue()).toMatchObject({
        pagamento: 'pix',
        enviarConfirmacao: true,
        desconto: 0,
      });
    });

    it.each([
      ['a@b.co', true],
      ['compras@belavista.com.br', true],
      ['compras@belavista', false],
      ['compras@belavista.c', false],
      ['com pras@belavista.com', false],
      ['a@@b.com', false],
    ])('CA-04: o formato de e-mail "%s" é válido = %s', (valor, valido) => {
      const { email: controle } = criarFormularioPedido(HOJE).controls;
      controle.setValue(valor);

      expect(controle.valid).toBe(valido);
    });

    it.each([
      [new Date(2026, 11, 22, 23, 59), false],
      [new Date(2026, 11, 23, 0, 0), true],
      [new Date(2027, 0, 1), true],
      [null, true],
    ])('CA-06: compara só o dia: %s é aceita = %s', (valor, aceita) => {
      const { dataEntrega } = criarFormularioPedido(new Date(2026, 11, 23, 15, 30)).controls;
      dataEntrega.setValue(valor);

      expect(dataEntrega.valid).toBe(aceita);
    });

    it('CA-13: lerDadosPedido devolve os valores do formulário', () => {
      const novo = criarFormularioPedido(HOJE);
      const anexo = pdf();
      const valores = {
        clienteId: 'c2',
        email: 'a@b.com',
        dataEntrega: new Date(2026, 11, 28),
        desconto: 12,
        pagamento: 'cartao' as const,
        enviarConfirmacao: false,
        entregaAgendada: true,
        urgente: true,
        observacoes: 'Portão 2',
        anexo,
      };
      novo.setValue(valores);

      expect(lerDadosPedido(novo)).toStrictEqual(valores);
    });

    it('CA-13: desconto vazio vira 0 e controles desabilitados continuam incluídos', () => {
      const novo = criarFormularioPedido(HOJE);
      novo.patchValue({ clienteId: 'c1', desconto: null });
      novo.disable();

      expect(lerDadosPedido(novo)).toMatchObject({
        clienteId: 'c1',
        desconto: 0,
        pagamento: 'pix',
      });
    });
  });

  describe('campos', () => {
    beforeEach(() => criar());

    it('CA-02: a seleção lista os 3 clientes e grava o id escolhido', async () => {
      const select = await selecao();
      expect(await select.getValueText()).toBe('Selecione um cliente');

      await select.open();
      const opcoes = await select.getOptions();
      expect(await Promise.all(opcoes.map((o) => o.getText()))).toEqual(
        CLIENTES.map((c) => c.nome),
      );

      await opcoes[1].click();
      expect(formulario.controls.clienteId.value).toBe('c2');
      expect(await select.getValueText()).toBe('Padaria Dois Irmãos');
    });

    it('CA-02 (Estados, vazio): sem clientes há só a opção desabilitada', async () => {
      fixture.componentRef.setInput('clientes', []);
      await fixture.whenStable();
      const select = await selecao();
      await select.open();

      const opcoes = await select.getOptions();
      expect(opcoes.length).toBe(1);
      expect(await opcoes[0].getText()).toBe('Nenhum cliente disponível');
      expect(await opcoes[0].isDisabled()).toBe(true);
    });

    it('CA-03: sair do campo Cliente sem escolher mostra o erro, que some ao escolher', async () => {
      combo().focus();
      combo().blur();
      await fixture.whenStable();

      expect(await erros(CAMPO.cliente)).toEqual([ERRO_CLIENTE]);
      expect(combo().getAttribute('aria-invalid')).toBe('true');
      await expect.element(combo()).toHaveAccessibleDescription(ERRO_CLIENTE);

      await (await selecao()).clickOptions({ text: 'Empório Serra Azul' });
      expect(await erros(CAMPO.cliente)).toEqual([]);
    });

    it.each([
      ['compras@belavista', [ERRO_EMAIL]],
      ['compras@belavista.com.br', []],
      ['', [ERRO_EMAIL_VAZIO]],
    ])('CA-04: e-mail "%s" ao sair do campo mostra %j', async (valor, esperado) => {
      await userEvent.fill(email(), 'x');
      await preencher(email(), valor);

      expect(await erros(CAMPO.email)).toEqual(esperado);
    });

    it('CA-05: nenhuma mensagem aparece enquanto o usuário digita', async () => {
      for (const [campo, texto] of [
        [email(), 'compras@'],
        [desconto(), '45'],
        [data(), '01/01/2020'],
      ] as const) {
        await userEvent.click(campo);
        await userEvent.fill(campo, texto);
        await fixture.whenStable();

        expect(campo.matches(':focus')).toBe(true);
        expect(todos('mat-error')).toEqual([]);
        // Sai do campo e zera o estado para verificar o próximo isoladamente.
        campo.blur();
        formulario.reset();
        await fixture.whenStable();
      }
    });

    it('CA-03 (Acessibilidade): cada campo em erro é descrito pela própria mensagem', async () => {
      await preencher(data(), '01/01/2020');
      await preencher(desconto(), '31');
      formulario.markAllAsTouched();
      await fixture.whenStable();

      for (const [campo, mensagem] of [
        [combo(), ERRO_CLIENTE],
        [email(), ERRO_EMAIL_VAZIO],
        [data(), ERRO_DATA_ANTERIOR],
        [desconto(), MAXIMO],
      ] as const) {
        await expect.element(campo).toHaveAccessibleDescription(mensagem);
      }
    });

    it.each([
      ['22/12/2026', [ERRO_DATA_ANTERIOR]],
      ['23/12/2026', []],
      ['05/01/2027', []],
      ['', []],
      ['amanhã', [ERRO_DATA]],
      ['31/02/2027', [ERRO_DATA]],
    ])('CA-06: data de entrega "%s" mostra %j', async (texto, esperado) => {
      await userEvent.fill(data(), 'x');
      await preencher(data(), texto);

      expect(await erros(CAMPO.data)).toEqual(esperado);
      expect(formulario.controls.dataEntrega.valid).toBe(esperado.length === 0);
    });

    it('CA-06 (Estados): a data usa o formato dd/MM/yyyy', async () => {
      await preencher(data(), '5/1/2027');

      expect(formulario.controls.dataEntrega.value).toEqual(new Date(2027, 0, 5));
      expect(data().value).toBe('05/01/2027');
    });

    it('CA-06 (Entradas): o calendário não deixa escolher dia anterior a dataMinima', async () => {
      formulario.controls.dataEntrega.setValue(new Date(2026, 11, 28));
      await fixture.whenStable();
      await (await carregador().getHarness(MatDatepickerToggleHarness)).openCalendar();
      const calendario = await documento().getHarness(MatCalendarHarness);
      const dia = async (texto: string) => (await calendario.getCells({ text: texto }))[0];

      expect(await (await dia('22')).isDisabled()).toBe(true);
      expect(await (await dia('23')).isDisabled()).toBe(false);

      await (await dia('23')).select();
      expect(formulario.controls.dataEntrega.value).toEqual(HOJE);
      expect(data().value).toBe('23/12/2026');
      expect(todos('mat-error')).toEqual([]);
    });

    it('Estados: o botão do calendário usa o ícone calendar_today do Material Symbols', () => {
      const icone = calendarioBotao().querySelector('mat-icon')!;

      expect(icone.textContent!.trim()).toBe('calendar_today');
      expect(getComputedStyle(icone).fontFamily).toContain('Material Symbols Outlined');
      expect(icone.getAttribute('aria-hidden')).toBe('true');
      expect(calendarioBotao().querySelector('svg')).toBeNull();
    });

    it('CA-06 (Acessibilidade): o calendário é operável por teclado e rotulado em português', async () => {
      formulario.controls.dataEntrega.setValue(new Date(2026, 11, 28));
      await fixture.whenStable();
      calendarioBotao().focus();
      await userEvent.keyboard('{Enter}');
      await fixture.whenStable();

      for (const nome of ['Mês anterior', 'Próximo mês', 'Escolher mês e ano']) {
        await expect.element(page.getByRole('button', { name: nome })).toBeInTheDocument();
      }
      await expect
        .element(page.getByRole('button', { name: 'Fechar calendário' }))
        .toBeInTheDocument();
      expect(calendarioBotao().getAttribute('aria-label')).toBe('Abrir calendário');

      await userEvent.keyboard('{ArrowRight}{Enter}');
      await fixture.whenStable();
      expect(formulario.controls.dataEntrega.value).toEqual(new Date(2026, 11, 29));
      expect(document.activeElement).toBe(calendarioBotao());
    });

    it('CA-06 (Acessibilidade): a visão de anos é anunciada em português', async () => {
      formulario.controls.dataEntrega.setValue(new Date(2026, 11, 28));
      await fixture.whenStable();
      await (await carregador().getHarness(MatDatepickerToggleHarness)).openCalendar();
      const calendario = await documento().getHarness(MatCalendarHarness);

      await calendario.changeView();
      await fixture.whenStable();

      expect(elemento('mat-calendar').textContent).toMatch(/De \d{4} a \d{4}/);
      for (const nome of ['24 anos anteriores', 'Próximos 24 anos', 'Escolher o dia']) {
        await expect.element(page.getByRole('button', { name: nome })).toBeInTheDocument();
      }
    });

    it.each([
      ['31', [MAXIMO]],
      ['2.5', [ERRO_DESCONTO]],
      ['-1', [ERRO_DESCONTO]],
      ['', [ERRO_DESCONTO]],
      ['30', []],
      ['0', []],
    ])('CA-07: desconto "%s" mostra %j', async (valor, esperado) => {
      await userEvent.fill(desconto(), '9');
      await preencher(desconto(), valor);

      expect(await erros(CAMPO.desconto)).toEqual(esperado);
      // A mensagem de erro substitui a ajuda.
      expect(await ajudas()).toEqual(esperado.length ? [] : [MAXIMO]);
      expect(formulario.controls.desconto.valid).toBe(esperado.length === 0);
    });

    it('CA-07 (Estados): o campo de desconto é numérico de 0 a 30, passo 1', () => {
      expect([desconto().min, desconto().max, desconto().step]).toEqual(['0', '30', '1']);
    });

    it('CA-08: sem erro no desconto a ajuda está visível', async () => {
      expect(await ajudas()).toEqual([MAXIMO]);
      expect(await erros(CAMPO.desconto)).toEqual([]);
      await expect.element(desconto()).toHaveAccessibleDescription(MAXIMO);
    });

    it('CA-09: escolher Boleto, marcar Entrega agendada e ligar Pedido urgente', async () => {
      const grupo = await carregador().getHarness(MatRadioGroupHarness);
      const radios = await grupo.getRadioButtons();
      expect(await Promise.all(radios.map((r) => r.getLabelText()))).toEqual([
        'Pix',
        'Boleto',
        'Cartão de crédito',
      ]);
      expect(await grupo.getCheckedValue()).toBe('pix');
      expect(await (await caixa('Enviar confirmação por e-mail')).isChecked()).toBe(true);
      expect(await (await caixa('Entrega agendada')).isChecked()).toBe(false);
      expect(await (await interruptor()).isChecked()).toBe(false);

      await grupo.checkRadioButton({ label: 'Boleto' });
      await (await caixa('Entrega agendada')).check();
      await (await interruptor()).check();

      expect(formulario.getRawValue()).toMatchObject({
        pagamento: 'boleto',
        entregaAgendada: true,
        urgente: true,
        enviarConfirmacao: true,
      });
    });

    it('CA-09: Cartão de crédito, confirmação desmarcada e observações vão para o formulário', async () => {
      await (
        await carregador().getHarness(MatRadioGroupHarness)
      ).checkRadioButton({
        label: 'Cartão de crédito',
      });
      await (await caixa('Enviar confirmação por e-mail')).uncheck();
      const texto = await carregador().getHarness(
        MatInputHarness.with({ placeholder: 'Instruções para a entrega' }),
      );
      await texto.setValue('Portão 2');

      expect(formulario.getRawValue()).toMatchObject({
        pagamento: 'cartao',
        enviarConfirmacao: false,
        observacoes: 'Portão 2',
      });
      expect(observacoes().rows).toBe(3);
    });

    it('CA-09 (Acessibilidade): clicar no título "Pedido urgente" alterna o interruptor', async () => {
      await userEvent.click(page.getByText('Pedido urgente'));

      expect(formulario.controls.urgente.value).toBe(true);
    });

    it('CA-10: o arquivo válido escolhido vai para anexo, e removê-lo volta a null', async () => {
      const escolhido = pdf();

      await userEvent.upload(arquivo(), escolhido);
      await fixture.whenStable();

      expect(formulario.controls.anexo.value?.name).toBe('ordem.pdf');
      expect(formulario.controls.anexo.dirty).toBe(true);
      expect(raiz().querySelector('app-area-envio')!.textContent).toContain('ordem.pdf');

      await userEvent.click(page.getByRole('button', { name: 'Remover arquivo' }));
      expect(formulario.controls.anexo.value).toBeNull();
    });

    it('CA-10 (Entradas): a área mostra o anexo definido por fora no formulário', async () => {
      formulario.controls.anexo.setValue(pdf());
      await fixture.whenStable();

      expect(raiz().querySelector('app-area-envio')!.textContent).toContain('ordem.pdf');
    });

    it('CA-11: markAllAsTouched por fora mostra os erros e o foco vai ao Cliente', async () => {
      formulario.markAllAsTouched();
      await fixture.whenStable();
      expect(await todosOsErros()).toEqual([ERRO_CLIENTE, ERRO_EMAIL_VAZIO]);

      fixture.componentInstance.focarPrimeiroInvalido();

      expect(document.activeElement).toBe(combo());
    });

    it('CA-11: os erros aparecem mesmo se um campo já tinha sido tocado', async () => {
      email().focus();
      email().blur();
      await fixture.whenStable();

      formulario.markAllAsTouched();
      await fixture.whenStable();

      expect(todos('mat-error').map((e) => e.textContent!.trim())).toEqual([
        ERRO_CLIENTE,
        ERRO_EMAIL_VAZIO,
      ]);
    });

    it('CA-11: o foco segue a ordem visual dos campos inválidos', async () => {
      await preencher(data(), '01/01/2020');
      await preencher(desconto(), '31');
      formulario.markAllAsTouched();
      const focar = () => fixture.componentInstance.focarPrimeiroInvalido();

      formulario.controls.clienteId.setValue('c1');
      focar();
      expect(document.activeElement).toBe(email());

      formulario.controls.email.setValue('a@b.com');
      focar();
      expect(document.activeElement).toBe(data());

      formulario.controls.dataEntrega.setValue(null);
      await preencher(data(), '');
      focar();
      expect(document.activeElement).toBe(desconto());
    });

    it('CA-11 (Suposições): com o formulário válido o foco não se move', () => {
      formulario.patchValue({ clienteId: 'c1', email: 'a@b.com' });
      observacoes().focus();

      fixture.componentInstance.focarPrimeiroInvalido();

      expect(document.activeElement).toBe(observacoes());
    });

    it('CA-12: desabilitado por fora, todos os campos e a área de envio ficam desabilitados', async () => {
      const conferir = async (desabilitado: boolean) => {
        expect(await (await selecao()).isDisabled()).toBe(desabilitado);
        for (const campo of [email(), data(), desconto(), observacoes(), arquivo()]) {
          expect(campo.disabled).toBe(desabilitado);
        }
        expect(calendarioBotao().disabled).toBe(desabilitado);
        const grupo = await carregador().getHarness(MatRadioGroupHarness);
        for (const radio of await grupo.getRadioButtons()) {
          expect(await radio.isDisabled()).toBe(desabilitado);
        }
        for (const marcar of await carregador().getAllHarnesses(MatCheckboxHarness)) {
          expect(await marcar.isDisabled()).toBe(desabilitado);
        }
        expect(await (await interruptor()).isDisabled()).toBe(desabilitado);
        const selecionar = page.getByRole('button', { name: 'selecione um arquivo' });
        expect((selecionar.element() as HTMLButtonElement).disabled).toBe(desabilitado);
      };

      formulario.disable();
      await fixture.whenStable();
      await conferir(true);
      for (const seletor of [
        'mat-form-field',
        'mat-radio-button',
        'mat-checkbox',
        'mat-slide-toggle',
        'app-area-envio [role="group"]',
      ]) {
        for (const item of todos(seletor)) {
          expect(getComputedStyle(item).opacity, seletor).toBe('0.45');
        }
      }

      formulario.enable();
      await fixture.whenStable();
      await conferir(false);
      expect(getComputedStyle(elemento('mat-form-field')).opacity).toBe('1');
    });

    it('CA-12 (Entradas): um novo formulário recebido passa a ser o editado e ouvido', async () => {
      const antigo = formulario;
      const novo = criarFormularioPedido(HOJE);
      fixture.componentRef.setInput('formulario', novo);
      await fixture.whenStable();

      await preencher(email(), 'a@b.com');
      expect(novo.controls.email.value).toBe('a@b.com');
      expect(antigo.controls.email.value).toBe('');

      novo.disable();
      await fixture.whenStable();
      expect(arquivo().disabled).toBe(true);
    });

    it('CA-03 (Acessibilidade): o formulário e cada campo têm nome, e os obrigatórios aria-required', async () => {
      const nomes = [
        ['form', 'Dados do pedido'],
        ['combobox', 'Cliente'],
        ['textbox', 'E-mail para nota fiscal'],
        ['textbox', 'Data de entrega'],
        ['spinbutton', 'Desconto (%)'],
        ['radiogroup', 'Forma de pagamento'],
        ['group', 'Opções'],
        ['switch', 'Pedido urgente'],
        ['textbox', 'Observações'],
        ['group', 'Anexos'],
      ] as const;
      for (const [papel, nome] of nomes) {
        const achado = page.getByRole(papel, { name: nome, exact: true });
        await expect.element(achado, { timeout: 500 }).toBeInTheDocument();
      }
      expect(elemento('form').hasAttribute('novalidate')).toBe(true);
      expect(combo().getAttribute('aria-required')).toBe('true');
      expect(email().required).toBe(true);
      for (const opcional of [data(), desconto(), observacoes()]) {
        expect(opcional.required).toBe(false);
      }
      await expect
        .element(page.getByRole('switch'))
        .toHaveAccessibleDescription('Passa à frente na fila de separação.');
      const asteriscos = todos('.obrigatorio');
      expect(asteriscos.map((a) => a.parentElement!.textContent!.replace(/\s+/g, ' '))).toEqual([
        expect.stringContaining('Cliente *'),
        expect.stringContaining('E-mail para nota fiscal *'),
      ]);
      expect(asteriscos.every((a) => a.getAttribute('aria-hidden') === 'true')).toBe(true);
    });

    it('CA-02 (Suposições): clicar no rótulo Cliente não foca nem abre a seleção', async () => {
      await userEvent.click(titulos()[0]);

      expect(document.activeElement).not.toBe(combo());
      expect(await (await selecao()).isOpen()).toBe(false);
    });

    it('CA-11 (Acessibilidade): a ordem de foco é a ordem visual', async () => {
      const radio = () => elemento<HTMLInputElement>('input[type="radio"]:checked');
      const [confirmacao, agendada] = todos('input[type="checkbox"]');
      const ordem = [
        combo(),
        email(),
        data(),
        calendarioBotao(),
        desconto(),
        radio(),
        confirmacao,
        agendada,
        elemento('button[role="switch"]'),
        observacoes(),
        page.getByRole('button', { name: 'selecione um arquivo' }).element(),
      ];
      combo().focus();
      for (const proximo of ordem.slice(1)) {
        await userEvent.tab();
        expect(document.activeElement).toBe(proximo);
      }
    });

    it('CA-05 (Interação): Enter em campo de texto não envia nem mostra erros', async () => {
      let envios = 0;
      elemento('form').addEventListener('submit', (evento) => {
        evento.preventDefault();
        envios++;
      });

      for (const campo of [email(), data(), desconto()]) {
        await userEvent.click(campo);
        await userEvent.keyboard('{Enter}');
        await fixture.whenStable();
        expect(envios).toBe(0);
        expect(document.activeElement).toBe(campo);
        expect(todos('mat-error')).toEqual([]);
        // Sai do campo e zera o estado para o próximo não herdar o erro de "tocado".
        campo.blur();
        formulario.reset();
        await fixture.whenStable();
      }
    });
  });

  describe('medidas', () => {
    const caixaDe = (e: Element) => e.getBoundingClientRect();
    const celulas = () => todos('form > div');

    beforeEach(() => criar());

    it('CA-14 (Estados): acima de 760px há 2 colunas, 16px entre linhas e 20px entre colunas', async () => {
      await page.viewport(761, 800);
      const [cliente, mail, entrega, desc, pagamento, opcoes, urgente, obs, anexos] =
        celulas().map(caixaDe);

      for (const [a, b] of [
        [cliente, mail],
        [entrega, desc],
        [pagamento, opcoes],
      ]) {
        expect(b.top).toBe(a.top);
        expect(b.left - a.right).toBeCloseTo(20, 0);
        expect(b.width).toBeCloseTo(a.width, 0);
      }
      expect(entrega.top - cliente.bottom).toBeCloseTo(16, 0);
      for (const inteiro of [urgente, obs, anexos]) {
        expect(inteiro.left).toBe(cliente.left);
        expect(inteiro.right).toBeCloseTo(mail.right, 0);
      }
      expect(obs.top - urgente.bottom).toBeCloseTo(16, 0);
    });

    it('CA-14: em 760px os campos ficam em uma coluna, na mesma ordem', async () => {
      await page.viewport(760, 800);
      const caixas = celulas().map(caixaDe);

      for (let i = 1; i < caixas.length; i++) {
        expect(caixas[i].left).toBe(caixas[0].left);
        expect(caixas[i].width).toBe(caixas[0].width);
        expect(caixas[i].top - caixas[i - 1].bottom).toBeCloseTo(16, 0);
      }
    });

    it('CA-14: em 360px nada estoura a largura', async () => {
      await page.viewport(360, 800);
      const formularioTela = elemento('form');

      expect(formularioTela.scrollWidth).toBe(formularioTela.clientWidth);
    });

    it('Estados: rótulos 13px/600 acima dos campos de 36px', () => {
      expect(titulos().map((t) => t.textContent!.replace(/\s+/g, ' ').trim())).toEqual([
        'Cliente *',
        'E-mail para nota fiscal *',
        'Data de entrega',
        'Desconto (%)',
        'Forma de pagamento',
        'Opções',
        'Pedido urgente',
        'Observações',
        'Anexos',
      ]);
      for (const titulo of titulos().filter((t) => !t.classList.contains('titulo'))) {
        expect(getComputedStyle(titulo).fontSize).toBe('13px');
        expect(getComputedStyle(titulo).fontWeight).toBe('600');
      }
      const quatro = todos('mat-form-field').slice(0, 4);
      quatro.forEach((campo, i) => {
        expect(caixaDe(campo).top).toBeGreaterThan(caixaDe(titulos()[i]).bottom);
        expect(caixaDe(campo.querySelector('.mat-mdc-text-field-wrapper')!).height).toBe(36);
      });
    });

    it('Estados: opções em linha com 18px, urgência em negrito e erro de 12px abaixo', async () => {
      for (const seletor of ['mat-radio-button', 'mat-checkbox']) {
        const itens = todos(seletor).map(caixaDe);
        for (let i = 1; i < itens.length; i++) {
          expect(itens[i].top).toBe(itens[0].top);
          expect(itens[i].left - itens[i - 1].right).toBeCloseTo(18, 0);
        }
      }
      const titulo = elemento('.titulo');
      expect(getComputedStyle(titulo).fontWeight).toBe('700');
      const chave = caixaDe(elemento('button[role="switch"]'));
      expect(caixaDe(titulo).left - chave.right).toBeCloseTo(10, 0);
      expect(caixaDe(elemento('.ajuda')).top).toBeGreaterThanOrEqual(caixaDe(titulo).bottom);
      expect(getComputedStyle(elemento('.ajuda')).fontSize).toBe('12px');

      formulario.markAllAsTouched();
      await fixture.whenStable();
      const erro = elemento('mat-error');
      expect(getComputedStyle(erro).fontSize).toBe('12px');
      expect(caixaDe(erro).top).toBeGreaterThanOrEqual(
        caixaDe(todos('mat-form-field')[0].querySelector('.mat-mdc-text-field-wrapper')!).bottom,
      );
    });
  });

  describe.each<TemaDeTeste>(['claro', 'escuro'])('cores no tema %s', (tema) => {
    const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
    const marcado = () => cor(tema === 'claro' ? '--cor-primaria' : '--cor-primaria-texto');
    const sinal = () =>
      cor(tema === 'claro' ? '--cor-texto-sobre-primaria' : '--cor-texto-sobre-destaque');
    const branco = () => cor('--cor-texto-sobre-primaria');
    const bordas = (indice: number) =>
      Array.from(
        todos('mat-form-field')[indice].querySelectorAll(
          '.mdc-notched-outline__leading, .mdc-notched-outline__trailing',
        ),
      );
    const conferirBorda = (indice: number, esperada: string) => {
      for (const parte of bordas(indice)) {
        expect(corDe(parte, 'border-top-color')).toBe(esperada);
      }
    };
    const trilho = (ligado: boolean) =>
      corDe(elemento('.mdc-switch__track'), 'background-color', ligado ? '::after' : '::before');
    const camadaDaCaixa = (item: Element) =>
      getComputedStyle(item.querySelector('.mdc-checkbox__ripple')!).opacity;
    /** A ondulação persistente do rádio tem raio 0 e a camada atrás do anel não tem cor. */
    const conferirCamadaDoRadio = (item: Element) => {
      for (const ondulacao of item.querySelectorAll('.mat-ripple-element')) {
        const { width, height } = ondulacao.getBoundingClientRect();
        expect([width, height]).toEqual([0, 0]);
      }
      const fundo = item.querySelector('.mdc-radio__background')!;
      expect(corDe(fundo, 'background-color', '::before')).toBe('rgba(0, 0, 0, 0)');
    };
    const marcador = () => corDe(elemento('.mdc-switch__handle'), 'background-color', '::after');

    beforeEach(async () => {
      definirTema(tema);
      await criar();
    });

    it('COR: CA-15 rótulos, asterisco e ajudas', () => {
      for (const titulo of titulos()) {
        expect(corDe(titulo, 'color')).toBe(cor('--cor-texto'));
      }
      for (const asterisco of todos('.obrigatorio')) {
        expect(corDe(asterisco, 'color')).toBe(cor('--cor-erro-texto'));
      }
      expect(corDe(elemento('mat-hint'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(elemento('.ajuda'), 'color')).toBe(cor('--cor-texto-suave'));
    });

    it('COR: CA-15 campos em repouso e em hover: borda, texto, placeholder e ícones', async () => {
      for (let i = 0; i < 5; i++) {
        conferirBorda(i, cor('--cor-borda'));
      }
      expect(corDe(elemento('.mat-mdc-select-placeholder'), 'color')).toBe(
        cor('--cor-texto-suave'),
      );
      expect(corDe(observacoes(), 'color', '::placeholder')).toBe(cor('--cor-texto-suave'));
      for (const campo of [email(), data(), desconto(), observacoes()]) {
        expect(corDe(campo, 'color')).toBe(cor('--cor-texto'));
      }
      expect(corDe(elemento('.mat-mdc-select-arrow svg'), 'fill')).toBe(cor('--cor-texto'));
      expect(corDe(calendarioBotao(), 'color')).toBe(cor('--cor-texto-suave'));

      await userEvent.hover(email());
      conferirBorda(CAMPO.email, cor('--cor-borda'));
    });

    it.each(['cliente', 'email', 'data', 'desconto', 'observacoes'] as const)(
      'COR: CA-15 campo %s em foco',
      async (nome) => {
        const alvo = { cliente: combo, email, data, desconto, observacoes }[nome]();

        alvo.focus();
        await fixture.whenStable();

        const campo = todos('mat-form-field')[CAMPO[nome]];
        conferirBorda(CAMPO[nome], cor('--cor-primaria-texto'));
        expect(getComputedStyle(campo).outlineStyle).toBe('solid');
        expect(getComputedStyle(campo).outlineWidth).toBe('2px');
        expect(corDe(campo, 'outline-color')).toBe(cor('--cor-primaria-clara'));
      },
    );

    it('COR: CA-15 campos com erro, em repouso, hover e foco', async () => {
      await preencher(data(), '01/01/2020');
      await preencher(desconto(), '31');
      formulario.markAllAsTouched();
      await fixture.whenStable();

      const mensagens = todos('mat-error');
      expect(mensagens.length).toBe(4);
      for (const mensagem of mensagens) {
        expect(corDe(mensagem, 'color')).toBe(cor('--cor-erro-texto'));
      }
      for (let i = 0; i < 4; i++) {
        conferirBorda(i, cor('--cor-erro'));
      }
      await userEvent.hover(email());
      conferirBorda(CAMPO.email, cor('--cor-erro'));
      email().focus();
      conferirBorda(CAMPO.email, cor('--cor-erro'));
    });

    it('COR: CA-15 interruptor desligado e ligado, sem camada de estado', async () => {
      const chave = elemento('button[role="switch"]');
      expect(trilho(false)).toBe(cor('--cor-borda'));
      expect(marcador()).toBe(branco());

      await userEvent.hover(chave);
      expect(trilho(false)).toBe(cor('--cor-borda'));
      expect(marcador()).toBe(branco());

      await userEvent.click(chave);

      expect(trilho(true)).toBe(marcado());
      expect(marcador()).toBe(sinal());
      expect(getComputedStyle(elemento('.mdc-switch__ripple'), '::after').opacity).toBe('0');
    });

    it('COR: CA-15 (Estados) rádios marcado e desmarcados, inclusive em hover', async () => {
      const [pix, boleto] = todos('mat-radio-button');
      const anel = (r: Element) =>
        corDe(r.querySelector('.mdc-radio__outer-circle')!, 'border-top-color');

      expect(anel(pix)).toBe(marcado());
      expect(corDe(pix.querySelector('.mdc-radio__inner-circle')!, 'background-color')).toBe(
        marcado(),
      );
      expect(anel(boleto)).toBe(cor('--cor-borda'));
      for (const rotulo of todos('mat-radio-button label, mat-checkbox label')) {
        expect(corDe(rotulo, 'color')).toBe(cor('--cor-texto'));
      }
      for (const radio of [boleto, pix]) {
        await userEvent.hover(radio.querySelector('input')!, { force: true });
        expect(anel(radio)).toBe(radio === pix ? marcado() : cor('--cor-borda'));
        conferirCamadaDoRadio(radio);
      }
    });

    it('COR: CA-15 (Estados) caixas marcada e desmarcada, inclusive em hover', async () => {
      const [marcada, desmarcada] = todos('mat-checkbox');
      const fundo = (c: Element) => c.querySelector('.mdc-checkbox__background')!;

      expect(corDe(fundo(marcada), 'background-color')).toBe(marcado());
      expect(corDe(fundo(marcada), 'border-top-color')).toBe(marcado());
      expect(corDe(marcada.querySelector('.mdc-checkbox__checkmark')!, 'color')).toBe(sinal());
      expect(corDe(fundo(desmarcada), 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(fundo(desmarcada), 'background-color')).toBe('rgba(0, 0, 0, 0)');
      for (const item of [marcada, desmarcada]) {
        await userEvent.hover(item.querySelector('input')!, { force: true });
        expect(corDe(fundo(item), 'border-top-color')).toBe(
          item === marcada ? marcado() : cor('--cor-borda'),
        );
        expect(camadaDaCaixa(item)).toBe('0');
      }
    });

    it('COR: CA-15 (Acessibilidade) foco por teclado nos rádios, caixas e interruptor', async () => {
      elemento<HTMLInputElement>('input[type="number"]').focus();
      for (const seletor of ['mat-radio-button', 'mat-checkbox']) {
        await userEvent.tab();
        const alvo = elemento(seletor);
        expect(alvo.contains(document.activeElement)).toBe(true);
        expect(getComputedStyle(alvo).outlineWidth).toBe('2px');
        expect(corDe(alvo, 'outline-color')).toBe(cor('--cor-foco'));
        if (seletor === 'mat-checkbox') {
          expect(camadaDaCaixa(alvo)).toBe('0');
        } else {
          conferirCamadaDoRadio(alvo);
        }
      }
      await userEvent.tab();
      await userEvent.tab();
      const chave = elemento('mat-slide-toggle');
      expect(chave.contains(document.activeElement)).toBe(true);
      expect(getComputedStyle(chave).outlineStyle).toBe('solid');
      expect(corDe(chave, 'outline-color')).toBe(cor('--cor-foco'));
    });

    it('COR: CA-15 (Estados) desabilitado: seleção, ajuda e controles desmarcados', async () => {
      formulario.disable();
      await fixture.whenStable();

      expect(corDe(elemento('.mat-mdc-select-placeholder'), 'color')).toBe(
        cor('--cor-texto-suave'),
      );
      expect(corDe(elemento('.mat-mdc-select-arrow svg'), 'fill')).toBe(cor('--cor-texto'));
      expect(corDe(elemento('mat-hint'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(elemento('.ajuda'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(observacoes(), 'color', '::placeholder')).toBe(cor('--cor-texto-suave'));
      expect(trilho(false)).toBe(cor('--cor-borda'));
      expect(marcador()).toBe(branco());
      const boleto = todos('mat-radio-button')[1];
      expect(corDe(boleto.querySelector('.mdc-radio__outer-circle')!, 'border-top-color')).toBe(
        cor('--cor-borda'),
      );
      const [marcada, desmarcada] = todos('mat-checkbox');
      expect(corDe(marcada.querySelector('.mdc-checkbox__checkmark')!, 'color')).toBe(sinal());
      const fundo = desmarcada.querySelector('.mdc-checkbox__background')!;
      expect(corDe(fundo, 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(fundo, 'background-color')).toBe('rgba(0, 0, 0, 0)');

      formulario.controls.clienteId.setValue('c1');
      formulario.controls.urgente.setValue(true);
      await fixture.whenStable();
      expect(corDe(elemento('.mat-mdc-select-value-text'), 'color')).toBe(cor('--cor-texto'));
      expect(marcador()).toBe(sinal());
    });

    it('COR: CA-15 (Estados) desabilitado mantém as cores do estado normal', async () => {
      await (await interruptor()).check();
      formulario.disable();
      await fixture.whenStable();

      for (let i = 0; i < 5; i++) {
        conferirBorda(i, cor('--cor-borda'));
      }
      expect(corDe(email(), 'color')).toBe(cor('--cor-texto'));
      expect(trilho(true)).toBe(marcado());
      expect(corDe(elemento('.mdc-radio__outer-circle'), 'border-top-color')).toBe(marcado());
      expect(corDe(elemento('.mdc-checkbox__background'), 'background-color')).toBe(marcado());
      expect(corDe(titulos()[0], 'color')).toBe(cor('--cor-texto'));
      expect(corDe(calendarioBotao(), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(elemento('mat-datepicker-toggle'), 'background-color')).toBe('rgba(0, 0, 0, 0)');
    });

    it('COR: CA-15 (Estados) seleção aberta: painel, opção em hover, escolhida e vazia', async () => {
      const texto = (o: Element) => o.querySelector('.mdc-list-item__primary-text')!;
      const select = await selecao();
      await select.clickOptions({ text: 'Mercado Bela Vista' });
      expect(corDe(elemento('.mat-mdc-select-value-text'), 'color')).toBe(cor('--cor-texto'));
      await select.open();
      const [escolhida, outra] = todos('mat-option');
      const painel = elemento('.superficie-sobreposta > *');

      expect(corDe(painel, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(painel, 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(escolhida, 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(texto(escolhida), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      await userEvent.hover(outra);
      expect(corDe(outra, 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(texto(outra), 'color')).toBe(cor('--cor-texto'));

      await select.close();
      fixture.componentRef.setInput('clientes', []);
      await fixture.whenStable();
      await select.open();
      expect(corDe(texto(elemento('mat-option')), 'color')).toBe(cor('--cor-texto'));
    });

    /** Abre o calendário pelo teclado, com "hoje" fixado em 23/12/2026 e o dia 28 escolhido. */
    async function abrirCalendarioPeloTeclado(): Promise<void> {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(HOJE);
      formulario.controls.dataEntrega.setValue(new Date(2026, 11, 28));
      await fixture.whenStable();
      calendarioBotao().focus();
      await userEvent.keyboard('{Enter}');
      await fixture.whenStable();
    }
    const celula = (texto: string) =>
      todos('.mat-calendar-body-cell').find((c) => c.textContent!.trim() === texto)!;
    const numeroDoDia = (texto: string) =>
      celula(texto).querySelector('.mat-calendar-body-cell-content')!;

    it('COR: CA-15 (Estados) calendário: ícone aberto, setas, hoje e dia ativo', async () => {
      const icone = () => elemento('mat-datepicker-toggle mat-icon');
      expect(corDe(icone(), 'color')).toBe(cor('--cor-texto-suave'));

      await abrirCalendarioPeloTeclado();

      expect(corDe(icone(), 'color')).toBe(cor('--cor-primaria-texto'));
      for (const seta of ['.mat-calendar-previous-button', '.mat-calendar-next-button'] as const) {
        expect(corDe(elemento(`${seta} svg`), 'fill')).toBe(cor('--cor-texto'));
      }
      expect(numeroDoDia('23').classList).toContain('mat-calendar-body-today');
      expect(corDe(numeroDoDia('23'), 'border-top-color')).toBe(cor('--cor-primaria-texto'));

      await userEvent.keyboard('{ArrowRight}');
      await fixture.whenStable();

      // O calendário move o foco só depois de redesenhar.
      await expect.poll(() => document.activeElement).toBe(celula('29'));
      expect(corDe(numeroDoDia('29'), 'background-color')).toBe(cor('--cor-superficie-suave'));
      expect(corDe(numeroDoDia('29'), 'color')).toBe(cor('--cor-texto'));
      expect(getComputedStyle(celula('29')).outlineStyle).toBe('solid');
      expect(corDe(celula('29'), 'outline-color')).toBe(cor('--cor-foco'));
    });

    it('COR: CA-15 (Acessibilidade) botão "Fechar calendário" focado por teclado', async () => {
      await abrirCalendarioPeloTeclado();

      await userEvent.tab();

      const fechar = document.activeElement as HTMLElement;
      expect(fechar).toBe(page.getByRole('button', { name: 'Fechar calendário' }).element());
      expect(fechar.getBoundingClientRect().height).toBeGreaterThan(1);
      expect(corDe(fechar, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(fechar, 'color')).toBe(cor('--cor-primaria-texto'));
      expect(corDe(fechar, 'outline-color')).toBe(cor('--cor-foco'));
      expect(
        getComputedStyle(fechar.querySelector('.mat-mdc-button-persistent-ripple')!, '::before')
          .opacity,
      ).toBe('0');
    });

    it('COR: CA-15 (Estados) calendário e seu botão', async () => {
      formulario.controls.dataEntrega.setValue(new Date(2026, 11, 28));
      await fixture.whenStable();
      const botao = elemento('mat-datepicker-toggle');
      expect(corDe(botao, 'background-color')).toBe('rgba(0, 0, 0, 0)');
      await userEvent.hover(calendarioBotao());
      expect(corDe(botao, 'background-color')).toBe(cor('--cor-fundo'));
      expect(getComputedStyle(botao).boxShadow).toBe(`${cor('--cor-borda')} 0px 0px 0px 1px inset`);
      expect(
        getComputedStyle(
          elemento('mat-datepicker-toggle .mat-mdc-button-persistent-ripple'),
          '::before',
        ).opacity,
      ).toBe('0');

      await userEvent.click(calendarioBotao());
      await fixture.whenStable();

      const conteudo = elemento('mat-datepicker-content');
      const dia = (texto: string) =>
        todos('.mat-calendar-body-cell').find((c) => c.textContent!.trim() === texto)!;
      const numero = (texto: string) =>
        dia(texto).querySelector('.mat-calendar-body-cell-content')!;

      expect(corDe(conteudo, 'background-color')).toBe(cor('--cor-superficie'));
      expect(corDe(conteudo, 'border-top-color')).toBe(cor('--cor-borda'));
      expect(corDe(numero('28'), 'background-color')).toBe(cor('--cor-primaria'));
      expect(corDe(numero('28'), 'color')).toBe(cor('--cor-texto-sobre-primaria'));
      expect(corDe(numero('29'), 'color')).toBe(cor('--cor-texto'));
      expect(corDe(numero('22'), 'color')).toBe(cor('--cor-texto-suave'));
      expect(corDe(elemento('.mat-calendar-table-header th'), 'color')).toBe(
        cor('--cor-texto-suave'),
      );
      expect(corDe(elemento('.mat-calendar-period-button'), 'color')).toBe(cor('--cor-texto'));
      await userEvent.hover(dia('29'));
      expect(corDe(numero('29'), 'background-color')).toBe(cor('--cor-superficie-suave'));
    });
  });
});
