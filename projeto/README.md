# Lume Estoque

Angular 22.3.4 (standalone, sem zone.js), Angular Material, Vitest em Chromium real.

## Instalação

O projeto usa um Node 24 local (devDependency `node`). O npm 8 sob Node 20 pula os binários
nativos opcionais, então a instalação deve rodar com Node 24 e npm 11, sem instalar nada no
sistema:

```sh
npx -y -p node@24 -p npm@11 -- npm ci
npm exec playwright install chromium
```

Para reinstalar, apague `node_modules` antes (senão o `node.exe` local fica em uso e a instalação falha
com `EPERM`). Depois disso, todos os comandos são scripts npm e rodam com o Node local (`npm run node:versao`).
Não chame `ng`, `node` ou `npx ng` direto.

## Comandos

| Comando                                          | O que faz                                                                |
| ------------------------------------------------ | ------------------------------------------------------------------------ |
| `npm start`                                      | servidor de desenvolvimento em http://localhost:4200                     |
| `npm run build`                                  | build de produção em `dist/`                                             |
| `npm run lint`                                   | ESLint (angular-eslint)                                                  |
| `npm test`                                       | suíte completa, com cobertura (mínimo 80% de linhas e ramos por arquivo) |
| `npm run teste:componente -- shared/ui/etiqueta` | só os testes da pasta, cobertura em `coverage/shared-ui-etiqueta`        |
| `npm run formatar`                               | Prettier no projeto inteiro                                              |
| `npm run formatar:verificar`                     | confere a formatação sem alterar                                         |

Para formatar só uma pasta: `npm exec prettier -- --write src/app/shared/ui/etiqueta`.
