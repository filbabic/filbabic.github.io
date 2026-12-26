// Keep a ready-to-serve build at the existing Pages root.
// Do not modify CNAME, the author's historical PDF or unrelated root files.
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = new URL('../../', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
for (const name of ['assets/', 'licenses/', 'about/', 'contact/', 'hr/', 'index.html', 'favicon.svg', 'favicon.png', 'favicon.ico', 'sitemap.xml', 'robots.txt']) {
  await cp(new URL(name, dist), new URL(name, root), {recursive:name.endsWith('/')});
}
await writeFile(new URL('.nojekyll', root), '');
console.log('Published static build to: ' + fileURLToPath(root));
