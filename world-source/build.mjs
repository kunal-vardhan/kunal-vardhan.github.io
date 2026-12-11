import { build } from 'esbuild';
import { copyFile, mkdir, readFile, writeFile, readdir, unlink } from 'node:fs/promises';
await mkdir('../world-assets', { recursive: true });
for (const name of await readdir('../world-assets')) if (/\.js(?:\.LEGAL\.txt)?$/.test(name)) await unlink('../world-assets/' + name);
const font = JSON.parse(await readFile('node_modules/three/examples/fonts/gentilis_regular.typeface.json', 'utf8'));
font.glyphs = Object.fromEntries(Object.entries(font.glyphs).filter(([c]) => c.codePointAt(0) >= 32 && c.codePointAt(0) <= 126));
await writeFile('../world-assets/gentilis-regular.json', JSON.stringify(font));
await copyFile('node_modules/three/examples/fonts/LICENSE', '../world-assets/FONT-LICENSE.txt');
await build({
  entryPoints: ['entry.jsx'], bundle: true, splitting: true, format: 'esm',
  target: 'es2022', outdir: '../world-assets', entryNames: 'world-entry',
  chunkNames: '[name]-[hash]', minify: true, legalComments: 'linked',
  define: { 'process.env.NODE_ENV': '"production"' }, metafile: true,
}).then(async result => {
  const { writeFile } = await import('node:fs/promises');
  await writeFile('build-meta.json', JSON.stringify(result.metafile, null, 2));
  console.log('Built Words in Space:', Object.keys(result.metafile.outputs).join(', '));
});
