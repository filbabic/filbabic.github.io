// Render the same React tree for every language/page at build time.
// Crawlers and readers get real HTML even before JavaScript is loaded.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { allRoutes, render, siteUrl } from '../.ssr/entry-server.js';
const dist = new URL('../dist/',import.meta.url);
const template = await readFile(new URL('index.html',dist),'utf8');
if (!template.includes('<!--seo-head-->') || !template.includes('<div id="root"></div>')) throw new Error('Missing prerender template markers');
for (const {lang,page,path} of allRoutes) {
  const {head,html} = render(lang,page);
  const document = template.replace('<html lang="en">',`<html lang="${lang}">`)
    .replace('<!--seo-head-->',()=>head)
    .replace('<div id="root"></div>',()=>`<div id="root" data-prerendered="true">${html}</div>`);
  const dest = new URL(path.slice(1)+'index.html', dist);
  await mkdir(new URL('./',dest),{recursive:true});
  await writeFile(dest,document);
  console.log('Prerendered '+path);
}
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+allRoutes.map(r=>`  <url><loc>${siteUrl}${r.path}</loc></url>`).join('\n')+'\n</urlset>\n';
await writeFile(new URL('sitemap.xml',dist),sitemap);
await writeFile(new URL('robots.txt',dist),`User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
