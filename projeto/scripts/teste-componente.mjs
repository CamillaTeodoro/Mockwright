// Roda só os testes de uma pasta: npm run teste:componente -- shared/ui/etiqueta
// Cobertura própria em coverage/<nome> e checagem de tipos só da pasta (e do que ela importa).
import { spawnSync } from 'node:child_process';
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const [pastaInformada, ...extras] = process.argv.slice(2);
const pasta = (pastaInformada ?? '')
  .replaceAll('\\', '/')
  .replace(/^(\.\/)?(projeto\/)?(src\/)?(app\/)?/, '')
  .replace(/\/+$/, '');

if (!pasta || !existsSync(join(raiz, 'src/app', pasta))) {
  console.error('Uso: npm run teste:componente -- <pasta relativa a src/app>');
  console.error('Ex.: npm run teste:componente -- shared/ui/etiqueta');
  process.exit(1);
}

const nome = pasta.replaceAll('/', '-');
const tsconfig = `tsconfig.teste.${nome}.json`;
const vitestConfig = `vitest.teste.${nome}.config.mjs`;

writeFileSync(
  join(raiz, tsconfig),
  JSON.stringify({
    extends: './tsconfig.spec.json',
    include: ['src/**/*.d.ts', `src/app/${pasta}/**/*.spec.ts`, 'src/testing/*.ts'],
    exclude: ['src/testing/*.spec.ts'],
  }),
);
// Porta própria do servidor do navegador, para execuções simultâneas não se cruzarem.
const porta = await new Promise((resolver) => {
  const sonda = createServer().listen(0, '127.0.0.1', () => {
    const { port } = sonda.address();
    sonda.close(() => resolver(port));
  });
});
// Cache do Vite e do Vitest próprios: o pré-empacotamento compartilhado quebra execuções simultâneas.
const cache = `node_modules/.vite/teste-${nome}`;
writeFileSync(
  join(raiz, vitestConfig),
  `export default {
  plugins: [{ name: 'cache-proprio', enforce: 'post', config: () => ({ cacheDir: '${cache}' }) }],
  test: {
    api: { port: ${porta} },
    fsModuleCache: false,
    coverage: { reportsDirectory: 'coverage/${nome}' },
  },
};
`,
);

let status = 1;
try {
  const resultado = spawnSync(
    process.execPath,
    [
      join(raiz, 'node_modules/@angular/cli/bin/ng.js'),
      'test',
      '--watch=false',
      `--ts-config=${tsconfig}`,
      `--runner-config=${vitestConfig}`,
      `--include=app/${pasta}/**/*.spec.ts`,
      `--coverage-include=src/app/${pasta}/**/*.ts`,
      ...extras,
    ],
    { cwd: raiz, stdio: 'inherit' },
  );
  status = resultado.status ?? 1;
} finally {
  rmSync(join(raiz, tsconfig), { force: true });
  rmSync(join(raiz, vitestConfig), { force: true });
}
process.exit(status);
