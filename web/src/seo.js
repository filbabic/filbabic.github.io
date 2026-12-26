import { profile } from './config';

export const siteUrl = 'https://filipbabicauthor.com';
export const pages = ['home', 'about', 'contact'];
export const languages = ['en','hr'];
const paths = {
  en: { home:'/', about:'/about/', contact:'/contact/' },
  hr: { home:'/hr/', about:'/hr/o-autoru/', contact:'/hr/kontakt/' },
};
export const pagePath = (lang,page) => paths[lang][page];
export const allRoutes = languages.flatMap(lang => pages.map(page => ({ lang, page, path: pagePath(lang,page) })));
export const routeFromPath = path => allRoutes.find(r=>r.path===path || r.path===path.replace(/index\.html$/,'').replace(/\/?$/,'/'));
export function legacyPath(hash,lang) {
  const match = /^#\/?(home|about|contact)\/?$/.exec(hash);
  return match ? pagePath(lang,match[1]) : null;
}

const metadata = {
  en: {
    home: { title:'Filip Babić | Author of Daughter of Ssareth', description:'Official website of Filip Babić, an author and software developer from Osijek, Croatia. Discover his dark fantasy novel Daughter of Ssareth, and order a signed copy.' },
    about: { title:'About Filip Babić | Croatian Author & Writer', description:'Meet Filip Babić, author of Daughter of Ssareth, a dark fantasy writer and software developer from Osijek, Croatia. Read his biography and explore his work.' },
    contact: { title:'Contact Filip Babić | Author', description:'Contact Filip Babić, author of Daughter of Ssareth, for book enquiries, interviews, collaborations and signed copies.' },
  },
  hr: {
    home: { title:'Filip Babić | Autor romana Daughter of Ssareth', description:'Službena web-stranica Filipa Babića, autora i softverskog inženjera iz Osijeka. Otkrijte roman mračne fantastike Daughter of Ssareth i naručite primjerak s posvetom.' },
    about: { title:'Filip Babić – O autoru | Biografija i knjige', description:'Upoznajte Filipa Babića, autora romana Daughter of Ssareth, pisca mračne fantastike i softverskog inženjera iz Osijeka. Biografija, knjige i projekti.' },
    contact: { title:'Kontakt | Filip Babić – autor', description:'Kontaktirajte Filipa Babića, autora romana Daughter of Ssareth, za pitanja o knjizi, intervjue, suradnje i potpisane primjerke.' },
  }
};

const absolute = path => new URL(path,siteUrl).href;
const id = suffix => siteUrl + '/#' + suffix;
const esc = value => String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function schema(lang,page,assets,description) {
  const url = absolute(pagePath(lang,page));
  const person = {
    '@type':'Person', '@id':id('author'), name:'Filip Babić', alternateName:'Filip Babic',
    url:siteUrl+'/', image:absolute(assets.portrait),
    jobTitle:lang==='hr'?'Autor i softverski inženjer':'Author and software developer',
    sameAs:[profile.linkedin,profile.instagram,profile.publisher].filter(Boolean),
  };
  const website = {'@type':'WebSite','@id':id('website'),url:siteUrl+'/',name:'Filip Babić',alternateName:'Filip Babić Author',publisher:{'@id':id('author')},inLanguage:['en','hr']};
  const book = {'@type':'Book','@id':id('daughter-of-ssareth'), name:'Daughter of Ssareth',url:siteUrl+'/#book-details',image:absolute(assets.book),author:{'@id':id('author')},isbn:'978-953-8567-94-0',bookFormat:'https://schema.org/Paperback',numberOfPages:246,inLanguage:'en',genre:'Dark fantasy',publisher:{'@type':'Organization',name:'Profi&Graf',url:'https://ik-profigraf.com/'},sameAs:profile.bookPurchase};
  const pageNode = {
    '@type':page==='about'?'ProfilePage':page==='contact'?'ContactPage':'WebPage',
    '@id':url+'#webpage',url,name:metadata[lang][page].title,description,inLanguage:lang,
    isPartOf:{'@id':id('website')},about:{'@id':id('author')},
    ...(page==='about'?{mainEntity:{'@id':id('author')}}:page==='home'?{mainEntity:{'@id':id('daughter-of-ssareth')}}:{}),
  };
  return {'@context':'https://schema.org','@graph':[website,person,pageNode,...(page==='home'?[book]:[])]};
}

export function seoHead(lang,page,assets) {
  const { title,description } = metadata[lang][page];
  const url = absolute(pagePath(lang,page));
  const image = absolute(page==='home'?assets.book:assets.portrait);
  const imageAlt = page==='home'?'Daughter of Ssareth — Filip Babić':'Filip Babić';
  const attr = (name,val) => `${name}="${esc(val)}"`;
  const meta = (key,value,property=false) => `<meta data-seo ${attr(property?'property':'name',key)} ${attr('content',value)}>`;
  const alt = (lang,path) => `<link data-seo rel="alternate" hreflang="${lang}" href="${absolute(path)}">`;
  const json = JSON.stringify(schema(lang,page,assets,description)).replace(/</g,'\\u003c');
  return [
    `<title data-seo>${esc(title)}</title>`,
    meta('description',description),meta('robots','index, follow, max-image-preview:large'),meta('author','Filip Babić'),
    `<link data-seo rel="canonical" href="${url}">`,
    ...languages.map(l=>alt(l,pagePath(l,page))),alt('x-default',pagePath('en',page)),
    meta('og:type',page==='about'?'profile':'website',true),meta('og:site_name','Filip Babić',true),
    meta('og:title',title,true),meta('og:description',description,true),meta('og:url',url,true),
    meta('og:image',image,true),meta('og:image:alt',imageAlt,true),meta('og:locale',lang==='hr'?'hr_HR':'en_US',true),
    meta('og:locale:alternate',lang==='hr'?'en_US':'hr_HR',true),
    meta('twitter:card','summary_large_image'),meta('twitter:title',title),meta('twitter:description',description),meta('twitter:image',image),meta('twitter:image:alt',imageAlt),
    `<script data-seo type="application/ld+json">${json}</script>`,
  ].join('\n');
}
export function updateSeoHead(doc,lang,page,assets) {
  doc.documentElement.lang=lang;
  const template=doc.createElement('template');
  template.innerHTML=seoHead(lang,page,assets);
  doc.head.querySelectorAll('[data-seo]').forEach(node=>node.remove());
  doc.head.append(template.content);
}
