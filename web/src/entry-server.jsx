import React from 'react';
import { renderToString } from 'react-dom/server';
import { App, book, portrait } from './App';
import { allRoutes, seoHead, pagePath, siteUrl } from './seo';
export { allRoutes, pagePath, siteUrl };
export function render(lang, page) {
  return {
    html: renderToString(<App initialRoute={{lang,page}}/>),
    head: seoHead(lang,page,{book,portrait}),
  };
}
