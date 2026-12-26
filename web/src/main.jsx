import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { legacyPath, routeFromPath } from './seo';
import './style.css';

const route = routeFromPath(location.pathname) || { lang: 'en', page: 'home' };
const legacy = legacyPath(location.hash, route.lang);
if (legacy && legacy !== location.pathname) {
  location.replace(legacy);
} else {
  if (legacy) history.replaceState(null, '', location.pathname);
  const root = document.getElementById('root');
  const app = <App initialRoute={route}/>;
  if (root.dataset.prerendered === 'true') hydrateRoot(root, app);
  else createRoot(root).render(app);
}
