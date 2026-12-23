// Testes de cor dos estilos globais: servem de exemplo para os testes COR: dos componentes.
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { page, userEvent } from 'vitest/browser';
import { corDaPaleta, corDe, definirTema, TemaDeTeste } from '../testing/cores';
import { provedoresDeTeste } from '../testing/provedores';

@Component({
  selector: 'app-mostruario',
  imports: [
    MatButtonModule,
    MatButtonToggleModule,
    MatCardModule,
    MatCheckboxModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatPaginatorModule,
    MatRadioModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatTableModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button mat-flat-button>Primário</button>
    <button mat-stroked-button>Secundário</button>
    <button mat-button>Texto</button>
    <button mat-flat-button class="botao-perigo">Perigo</button>
    <button mat-flat-button class="botao-destaque">Destaque</button>
    <button mat-flat-button disabled>Desabilitado</button>
    <button mat-icon-button aria-label="Ícone"><mat-icon>search</mat-icon></button>

    <mat-card appearance="outlined">
      <mat-card-header><mat-card-title>Cartão</mat-card-title></mat-card-header>
      <mat-card-content>Corpo</mat-card-content>
    </mat-card>

    <label for="nome">Nome</label>
    <mat-form-field><input matInput id="nome" /></mat-form-field>
    <mat-form-field class="campo-busca"><input matInput aria-label="Buscar" /></mat-form-field>
    <mat-form-field>
      <mat-select aria-label="Situação" value="a">
        <mat-option value="a">Opção A</mat-option>
        <mat-option value="b">Opção B</mat-option>
      </mat-select>
    </mat-form-field>

    <table mat-table [dataSource]="linhas" aria-label="Exemplo">
      <ng-container matColumnDef="nome">
        <th mat-header-cell *matHeaderCellDef>Nome</th>
        <td mat-cell *matCellDef="let linha">{{ linha }}</td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="colunas"></tr>
      <tr
        mat-row
        *matRowDef="let linha; columns: colunas"
        [attr.aria-selected]="linha === 'b'"
      ></tr>
    </table>
    <mat-paginator [length]="1248" [pageSize]="7" aria-label="Paginação" />

    <mat-checkbox [checked]="true">Caixa</mat-checkbox>
    <mat-radio-group aria-label="Rádio">
      <mat-radio-button value="1" [checked]="true">Um</mat-radio-button>
    </mat-radio-group>
    <mat-slide-toggle [checked]="true">Interruptor</mat-slide-toggle>

    <mat-button-toggle-group aria-label="Período" value="6">
      <mat-button-toggle value="6">6 meses</mat-button-toggle>
      <mat-button-toggle value="12">12 meses</mat-button-toggle>
    </mat-button-toggle-group>
    <mat-chip-listbox aria-label="Categoria" hideSingleSelectionIndicator>
      <mat-chip-option [selected]="true">Todos</mat-chip-option>
      <mat-chip-option>Grãos</mat-chip-option>
    </mat-chip-listbox>

    <button mat-button [matMenuTriggerFor]="menu">Abrir menu</button>
    <mat-menu #menu="matMenu"><button mat-menu-item>Item</button></mat-menu>
  `,
})
class Mostruario {
  readonly linhas = ['a', 'b'];
  readonly colunas = ['nome'];
}

describe.each<TemaDeTeste>(['claro', 'escuro'])('estilos globais no tema %s', (tema) => {
  let fixture: ComponentFixture<Mostruario>;
  let raiz: HTMLElement;
  const cor = (token: Parameters<typeof corDaPaleta>[0]) => corDaPaleta(token, tema);
  const um = (seletor: string): HTMLElement => {
    const elemento = raiz.querySelector<HTMLElement>(seletor) ?? document.querySelector(seletor);
    expect(elemento, seletor).not.toBeNull();
    return elemento as HTMLElement;
  };
  const botao = (nome: string) =>
    page.getByRole('button', { name: nome, exact: true }).element() as HTMLElement;

  beforeEach(async () => {
    definirTema(tema);
    TestBed.configureTestingModule({ providers: [...provedoresDeTeste()] });
    fixture = TestBed.createComponent(Mostruario);
    raiz = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  afterEach(async () => {
    TestBed.inject(MatDialog).closeAll();
    TestBed.inject(MatSnackBar).dismiss();
    await userEvent.unhover(document.body);
    definirTema('claro');
  });

  it('COR: body', () => {
    expect(corDe(document.body, 'background-color')).toBe(cor('--cor-fundo'));
    expect(corDe(document.body, 'color')).toBe(cor('--cor-texto'));
    expect(getComputedStyle(document.body).fontFamily).toContain('Segoe UI');
  });

  it('COR: botões em repouso e desabilitado', () => {
    const esperado = [
      ['Primário', '--cor-primaria', '--cor-texto-sobre-primaria'],
      ['Secundário', '--cor-superficie', '--cor-texto'],
      ['Perigo', '--cor-erro', '--cor-texto-sobre-primaria'],
      ['Destaque', '--cor-destaque', '--cor-texto-sobre-destaque'],
      ['Desabilitado', '--cor-primaria', '--cor-texto-sobre-primaria'],
    ] as const;
    for (const [nome, fundo, texto] of esperado) {
      expect(corDe(botao(nome), 'background-color'), nome).toBe(cor(fundo));
      expect(corDe(botao(nome), 'color'), nome).toBe(cor(texto));
    }
    expect(corDe(botao('Secundário'), 'border-top-color')).toBe(cor('--cor-borda'));
    expect(corDe(botao('Texto'), 'color')).toBe(cor('--cor-primaria-texto'));
    expect(corDe(botao('Ícone'), 'color')).toBe(cor('--cor-texto'));
    expect(getComputedStyle(botao('Desabilitado')).opacity).toBe('0.45');
    expect(getComputedStyle(botao('Primário')).height).toBe('36px');
    expect(botao('Ícone').getBoundingClientRect().width).toBe(32);
  });

  it('COR: hover dos botões', async () => {
    await userEvent.hover(botao('Primário'));
    expect(corDe(botao('Primário'), 'background-color')).toBe(cor('--cor-primaria-escura'));
    await userEvent.hover(botao('Secundário'));
    expect(corDe(botao('Secundário'), 'border-top-color')).toBe(cor('--cor-primaria-texto'));
    expect(corDe(botao('Secundário'), 'color')).toBe(cor('--cor-primaria-texto'));
    await userEvent.hover(botao('Perigo'));
    expect(corDe(botao('Perigo'), 'background-color')).toBe(cor('--cor-erro'));
    await userEvent.hover(botao('Ícone'));
    expect(corDe(botao('Ícone'), 'background-color')).toBe(cor('--cor-fundo'));
    expect(corDe(botao('Ícone'), 'border-top-color')).toBe(cor('--cor-borda'));
  });

  it('COR: foco por teclado', async () => {
    await userEvent.tab();
    const focado = document.activeElement as HTMLElement;
    expect(focado.textContent).toContain('Primário');
    expect(corDe(focado, 'outline-color')).toBe(cor('--cor-foco'));
    expect(getComputedStyle(focado).outlineWidth).toBe('2px');
  });

  it('COR: cartão', () => {
    const cartao = um('mat-card');
    expect(corDe(cartao, 'background-color')).toBe(cor('--cor-superficie'));
    expect(corDe(cartao, 'border-top-color')).toBe(cor('--cor-borda'));
    expect(getComputedStyle(cartao).borderRadius).toBe('10px');
    expect(corDe(um('mat-card-header'), 'border-bottom-color')).toBe(cor('--cor-borda'));
    expect(getComputedStyle(um('mat-card-title')).fontSize).toBe('15px');
    expect(getComputedStyle(um('mat-card-content')).paddingLeft).toBe('18px');
    // Sombra do cartão (valores de specs/decisoes-projeto.md, não lidos dos tokens).
    expect(getComputedStyle(cartao).boxShadow).toBe(
      tema === 'claro'
        ? 'rgba(30, 42, 42, 0.06) 0px 1px 2px 0px, rgba(30, 42, 42, 0.05) 0px 4px 12px 0px'
        : 'rgba(0, 0, 0, 0.3) 0px 1px 2px 0px, rgba(0, 0, 0, 0.25) 0px 4px 12px 0px',
    );
  });

  it('COR: campo (borda, foco e campo de busca)', async () => {
    // A borda é desenhada em partes internas do mat-form-field (permitido só em spec).
    const borda = um('mat-form-field .mdc-notched-outline__leading');
    expect(corDe(borda, 'border-top-color')).toBe(cor('--cor-borda'));
    expect(um('mat-form-field').getBoundingClientRect().height).toBe(36);

    await userEvent.click(um('#nome'));
    expect(corDe(borda, 'border-top-color')).toBe(cor('--cor-primaria-texto'));
    expect(corDe(um('mat-form-field'), 'outline-color')).toBe(cor('--cor-primaria-clara'));
    expect(getComputedStyle(um('#nome')).outlineStyle).toBe('none');

    expect(corDe(um('.campo-busca'), 'background-color')).toBe(cor('--cor-fundo'));
  });

  it('COR: tabela e paginador', () => {
    const cabecalho = um('th[mat-header-cell]');
    expect(corDe(cabecalho, 'background-color')).toBe(cor('--cor-superficie-suave'));
    expect(corDe(cabecalho, 'color')).toBe(cor('--cor-texto-suave'));
    expect(getComputedStyle(cabecalho).fontSize).toBe('12px');
    expect(corDe(um('td[mat-cell]'), 'color')).toBe(cor('--cor-texto'));
    expect(corDe(um('td[mat-cell]'), 'border-bottom-color')).toBe(cor('--cor-borda'));
    expect(getComputedStyle(um('td[mat-cell]')).paddingLeft).toBe('18px');
    expect(corDe(um('tr[aria-selected="true"]'), 'background-color')).toBe(
      cor('--cor-primaria-clara'),
    );
    expect(corDe(um('mat-paginator'), 'background-color')).toBe(cor('--cor-superficie'));
    expect(raiz.textContent).toContain('Mostrando 1 a 7 de 1.248');
  });

  it('COR: caixa, rádio e interruptor marcados', () => {
    const marcado = cor(tema === 'claro' ? '--cor-primaria' : '--cor-primaria-texto');
    expect(corDe(um('mat-checkbox .mdc-checkbox__background'), 'background-color')).toBe(marcado);
    expect(corDe(um('mat-radio-button .mdc-radio__outer-circle'), 'border-top-color')).toBe(
      marcado,
    );
    expect(corDe(um('mat-slide-toggle .mdc-switch__track'), 'background-color', '::after')).toBe(
      marcado,
    );
  });

  it('COR: segmentado e chips', () => {
    expect(corDe(um('mat-button-toggle-group'), 'background-color')).toBe(cor('--cor-fundo'));
    const [ativo, inativo] = Array.from(raiz.querySelectorAll('mat-button-toggle'));
    expect(corDe(ativo, 'background-color')).toBe(cor('--cor-superficie'));
    expect(corDe(ativo.querySelector('button') as Element, 'color')).toBe(cor('--cor-texto'));
    expect(corDe(inativo.querySelector('button') as Element, 'color')).toBe(
      cor('--cor-texto-suave'),
    );

    const [marcado, livre] = Array.from(raiz.querySelectorAll('mat-chip-option'));
    expect(marcado.querySelector('.mat-mdc-chip-graphic')).toBeNull();
    expect(corDe(marcado, 'background-color')).toBe(cor('--cor-primaria'));
    expect(
      corDe(marcado.querySelector('.mdc-evolution-chip__text-label') as Element, 'color'),
    ).toBe(cor('--cor-texto-sobre-primaria'));
    expect(corDe(livre, 'background-color')).toBe(cor('--cor-superficie'));
    expect(corDe(livre.querySelector('.mdc-evolution-chip__text-label') as Element, 'color')).toBe(
      cor('--cor-texto'),
    );
  });

  it('COR: menu e painel do select', async () => {
    await userEvent.click(botao('Abrir menu'));
    const painelMenu = um('.superficie-sobreposta > *');
    expect(corDe(painelMenu, 'background-color')).toBe(cor('--cor-superficie'));
    expect(corDe(painelMenu, 'border-top-color')).toBe(cor('--cor-borda'));
    await userEvent.keyboard('{Escape}');
    await fixture.whenStable();

    await userEvent.click(page.getByRole('combobox', { name: 'Situação' }));
    const marcada = page.getByRole('option', { name: 'Opção A' }).element();
    expect(corDe(marcada, 'background-color')).toBe(cor('--cor-primaria'));
    expect(corDe(marcada.querySelector('.mdc-list-item__primary-text') as Element, 'color')).toBe(
      cor('--cor-texto-sobre-primaria'),
    );
    await userEvent.keyboard('{Escape}');
  });

  it('COR: diálogo e snackbar', async () => {
    TestBed.inject(MatDialog).open(Mostruario);
    TestBed.inject(MatSnackBar).open('Salvo', 'Desfazer');
    await fixture.whenStable();

    expect(corDe(um('.fundo-modal'), 'background-color')).toBe(cor('--cor-sobreposicao'));
    const acao = um('mat-snack-bar-container button');
    expect(corDe(acao, 'color')).toBe(cor('--cor-destaque'));
    expect(corDe(um('mat-snack-bar-container .mdc-snackbar__surface'), 'background-color')).toBe(
      cor('--cor-inversa-fundo'),
    );
    expect(corDe(um('mat-dialog-container .mat-mdc-dialog-surface'), 'background-color')).toBe(
      cor('--cor-superficie'),
    );
  });

  it('usa a fonte de ícones empacotada', () => {
    expect(getComputedStyle(um('mat-icon')).fontFamily).toContain('Material Symbols Outlined');
  });
});
