import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const directory = fileURLToPath(dist);
const worker = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8');
const files = (await readdir(directory, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name !== 'sw.js')
  .map((entry) => relative(directory, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
  .sort();
const hash = createHash('sha256').update(worker);
for (const file of files) {
  hash.update(file).update(await readFile(new URL(file, dist)));
}
const version = hash.digest('hex').slice(0, 20);
const urls = files.map((file) => '/' + file);

await writeFile(
  new URL('sw.js', dist),
  `const CACHE = 'restovant-pwa-${version}';\nconst PRECACHE = ${JSON.stringify(urls)};\n\n${worker}`,
);
