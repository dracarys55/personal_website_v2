import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { list, slug } from '../src/data/eventList.js';

// GitHub Pages has no rewrites, so each route gets its own index.html and answers 200.
const build = new URL('../build/', import.meta.url);
const index = await readFile(new URL('index.html', build), 'utf8');
for (const route of ['about', 'contact', ...list.map(([, , en]) => `work/${slug(en)}`)]) {
  await mkdir(new URL(`${route}/`, build), { recursive: true });
  await writeFile(new URL(`${route}/index.html`, build), index);
}
await writeFile(new URL('404.html', build), index);
await writeFile(new URL('.nojekyll', build), '');
