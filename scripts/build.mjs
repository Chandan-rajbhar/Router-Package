import { build } from 'esbuild';
import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const distDir = resolve(root, 'dist');

mkdirSync(distDir, { recursive: true });

const sharedConfig = {
  entryPoints: [resolve(root, 'src/index.js')],
  bundle: true,
  sourcemap: true,
  minify: true,
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  jsx: 'automatic',
  loader: { '.js': 'jsx', '.jsx': 'jsx' },
};

await Promise.all([
  build({
    ...sharedConfig,
    format: 'esm',
    outfile: resolve(distDir, 'index.js'),
  }),
  build({
    ...sharedConfig,
    format: 'cjs',
    outfile: resolve(distDir, 'index.cjs'),
  }),
]);

copyFileSync(resolve(root, 'types/index.d.ts'), resolve(distDir, 'index.d.ts'));

console.log('Build complete: dist/index.js, dist/index.cjs, dist/index.d.ts');
