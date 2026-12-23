# Spec: Tela de login

**Status:** concluído
**Seletor:** `app-tela-login`
**Local:** `projeto/src/app/features/login/tela-login/`
**Referência no mockup:** não existe no mockup; definida na fase 2 (cartão centralizado, com as cores e a marca do mockup)
**Base:** Angular Material `mat-card` (`appearance="outlined"`), `mat-form-field` com `matInput`, `mat-icon-button` (mostrar/ocultar senha) e `mat-flat-button`

## Propósito

Autentica o usuário (mock) e o leva à rota pedida ou ao Painel.

## Entradas

Nenhuma (componente de rota). Lê o parâmetro de consulta `retorno`.

## Saídas (eventos)

Nenhuma.

## Estados

| Estado | Quando ocorre | O que é exibido |
|--------|---------------|-----------------|
| Padrão | sempre | Página com fundo `--cor-fundo`, altura mínima da janela, conteúdo centralizado nos dois eixos. Cartão do projeto com largura `min(400px, 92vw)` e padding 28px: marca (logotipo `assets/marca.svg` de 28px + "Lume Estoque" 17px/700 em `--cor-texto`), `h1` "Entrar" (22px/700), subtítulo "Acesse o painel de estoque e pedidos." (`--cor-texto-suave`), campo E-mail * (`type="email"`, `autocomplete="username"`), campo Senha * (`type="password"`, `autocomplete="current-password"`, com botão de ícone no fim do campo) e botão primário "Entrar" com largura total. 16px entre os blocos |
| Senha visível | clique no botão do campo de senha | O campo passa a `type="text"`; ícone `visibility_off` e nome acessível "Ocultar senha". Oculta: ícone `visibility` e nome "Mostrar senha" |
| Erro de campo | campo inválido e tocado, ou tentativa de envio | E-mail vazio: "Informe o e-mail."; formato inválido (mesma regra do formulário de pedido): "Informe um e-mail válido."; senha vazia: "Informe a senha." |
| Carregando | durante `SessaoService.entrar` | Campos e botão desabilitados; botão com o texto "Entrando…" |
| Erro | `entrar` rejeita | Mensagem acima do botão, com `role="alert"`, em `--cor-erro-texto`: "E-mail ou senha inválidos."; campos reabilitados; foco no campo E-mail |
| Vazio | não se aplica | — |
| Desabilitado | só durante o carregamento | — |

## Comportamento

- Envio por clique em "Entrar" ou Enter. Com formulário inválido: marca os campos como tocados, foca o primeiro inválido e não chama o serviço.
- Válido: chama `SessaoService.entrar(email, senha)`. Sucesso: navega para `retorno` se ele começar com "/" e não com "//"; senão, para `/painel`.
- Validação ao sair do campo e ao enviar.

## Interação e acessibilidade

`main` com o formulário de nome acessível "Entrar". Rótulos acima dos campos, associados. Ordem de foco: E-mail, Senha, mostrar/ocultar, Entrar. Foco inicial no campo E-mail ao abrir a tela.

## Responsividade

Cartão com 92% da largura em telas estreitas; sem menu nem barra superior em qualquer largura.

## Dependências

`MatCardModule`, `MatFormFieldModule`, `MatInputModule`, `MatButtonModule`, `MatIconModule`, `ReactiveFormsModule`, `Router`, `ActivatedRoute`, `SessaoService`.

## Critérios de aceite

- **CA-01:** Ao abrir, então aparecem a marca, o título "Entrar", os campos E-mail e Senha e o botão "Entrar".
- **CA-02:** Quando o usuário envia com os campos vazios, então aparecem "Informe o e-mail." e "Informe a senha." e `entrar` não é chamado.
- **CA-03:** Quando o e-mail é "marina@lume" e o campo perde o foco, então aparece "Informe um e-mail válido.".
- **CA-04:** Quando o usuário informa e-mail e senha válidos e envia, então `entrar` é chamado com os dois valores e, ao resolver, o roteador navega para `/painel`.
- **CA-05:** Dado `?retorno=/produtos`, após entrar, então navega para `/produtos`; dado `?retorno=//exemplo.com` ou `?retorno=http://exemplo.com`, navega para `/painel`.
- **CA-06:** Enquanto `entrar` está pendente, então campos e botão estão desabilitados e o botão mostra "Entrando…".
- **CA-07:** Quando `entrar` rejeita, então aparece "E-mail ou senha inválidos." com papel `alert` e os campos voltam a ficar habilitados.
- **CA-08:** Quando o usuário clica em "Mostrar senha", então o campo passa a `type="text"` e o botão a "Ocultar senha"; clicando de novo, volta.
- **CA-09:** `COR:` fundo da página (`--cor-fundo`), cartão (fundo `--cor-superficie`, borda `--cor-borda`), título (`--cor-texto`), subtítulo (`--cor-texto-suave`), botão (fundo `--cor-primaria`, texto branco), mensagem de erro (`--cor-erro-texto`), nos dois temas.

## Fora de escopo

Cadastro, recuperação de senha, "lembrar de mim", autenticação real.

## Suposições

- Durante o carregamento o botão de mostrar/ocultar senha também é desabilitado (faz parte do campo). Ele não recebe opacidade própria, para não somar com a do campo.
- O botão "Entrar" cancela o `mousedown` padrão. Sem isso, o campo perde o foco antes do clique, a mensagem de erro dele desloca o botão e um clique perto da borda se perde (verificado no navegador).
- O asterisco dos rótulos segue o formulário de pedido: `--cor-erro-texto`, oculto de leitores de tela.
- A mensagem "E-mail ou senha inválidos." permanece enquanto o usuário edita os campos e some ao reenviar.
- Depois do sucesso a tela continua em carregamento até ser trocada pela navegação. Um novo envio durante o carregamento é ignorado.
- Senha só com espaços conta como preenchida.
- Em janelas mais baixas que o cartão há 16px de respiro acima e abaixo dele, e a página rola.
- O ícone do botão de senha usa a cor padrão do botão de ícone do projeto (`--cor-texto`) e o tamanho de 18px do tema.
