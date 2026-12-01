// Bundles the piece into one self-contained file, the way Activepieces publishes
// its own pieces: framework and helpers inlined, no runtime dependencies.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/src/index.js',
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'cjs',
  minify: true,
  legalComments: 'none',
});

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const published = {
  name: pkg.name,
  version: pkg.version,
  description: pkg.description,
  author: pkg.author,
  license: pkg.license,
  type: 'commonjs',
  main: './src/index.js',
  dependencies: {},
  files: ['src/index.js', 'package.json', 'README.md', 'LICENSE'],
  homepage: pkg.homepage,
  repository: pkg.repository,
  keywords: pkg.keywords,
  publishConfig: pkg.publishConfig,
};
mkdirSync('dist', { recursive: true });
writeFileSync('dist/package.json', JSON.stringify(published, null, 2) + '\n');
writeFileSync('dist/README.md', readFileSync('README.md'));
writeFileSync('dist/LICENSE', readFileSync('LICENSE'));
