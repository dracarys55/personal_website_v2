import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import subsetFont from 'subset-font';

// The full Traditional Chinese weight is several MB. Keep only the characters the copy uses.
const root = new URL('../', import.meta.url);
const source = (script) => readFile(new URL(`node_modules/@fontsource/noto-serif-tc/files/noto-serif-tc-${script}-600-normal.woff2`, root));
let text = '';
for (const folder of ['src/data/', 'src/assets/i18n/']) {
  for (const name of await readdir(new URL(folder, root))) if (name !== 'work.js') text += // work.js is body text only
    await readFile(new URL(folder + name, root), 'utf8');
}
const used = [...new Set(text)];
await mkdir(new URL('src/assets/fonts/', root), { recursive: true });
for (const [script, suffix, chars] of [
  ['chinese-traditional', '', used.filter((char) => char > '\u2e7f')],
  ['latin', '-latin', used.filter((char) => char >= ' ' && char <= '\u206f')],
]) {
  const output = await subsetFont(await source(script), chars.join(''), { targetFormat: 'woff2' });
  await writeFile(new URL(`src/assets/fonts/noto-serif-tc-600${suffix}.woff2`, root), output);
  console.log(`Title font (${script}): ${chars.length} characters, ${Math.round(output.length / 1024)} KB`);
}
