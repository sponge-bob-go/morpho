import { build } from 'vite';
import { readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Ship a static page; React hydrates the interactive controls after loading.
const root = process.cwd();
const temporaryOutput = path.resolve(root, '.prerender');
if (!temporaryOutput.startsWith(root + path.sep)) throw new Error('Invalid prerender directory');

try {
  await build();
  await build({
    build: { ssr: 'src/entry-server.tsx', outDir: temporaryOutput, emptyOutDir: true },
    ssr: { noExternal: ['gsap', '@gsap/react'] },
  });
  const { render } = await import(
    pathToFileURL(path.join(temporaryOutput, 'entry-server.js')).href
  );
  const output = path.resolve(root, 'dist/index.html');
  const template = await readFile(output, 'utf8');
  await writeFile(output, template.replace('<!--app-html-->', render()), 'utf8');
  console.log('Prerendered the complete page; React will hydrate it in the browser.');
} finally {
  await rm(temporaryOutput, { recursive: true, force: true });
}
