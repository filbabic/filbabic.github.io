// Keep a ready-to-serve build at the existing Pages root.
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = new URL('../../', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
await mkdir(new URL('assets/', root), { recursive: true });
await cp(new URL('assets/', dist), new URL('assets/', root), { recursive: true });
for (const name of ['index.html', 'favicon.svg']) await cp(new URL(name, dist), new URL(name, root));
await cp(new URL('licenses/', dist), new URL('licenses/', root), { recursive: true });
await writeFile(new URL('.nojekyll', root), '');
console.log('Published static build to: ' + fileURLToPath(root));
