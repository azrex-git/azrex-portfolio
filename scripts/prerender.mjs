import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' });
try {
  const { render } = await server.ssrLoadModule('/src/entry-server.tsx');
  const file = new URL('../dist/index.html', import.meta.url);
  const template = await readFile(file, 'utf8');
  if (!template.includes('<!--app-html-->')) throw new Error('Missing prerender outlet');
  await writeFile(file, template.replace('<!--app-html-->', () => render()));
  console.log('Pre-rendered portfolio HTML.');
} finally { await server.close(); }
