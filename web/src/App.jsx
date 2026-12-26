import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, CircleAlert, Copy, Instagram, Linkedin, Mail, Menu, MessageCircle, Phone, RotateCcw, Send, X } from 'lucide-react';
import { profile } from './config';
import { translations } from './translations';
import book from './assets/book.webp';
import abyss from './assets/abyss.webp';
import portrait from './assets/author.webp';
import { pages, pagePath, routeFromPath, legacyPath, updateSeoHead } from './seo';

function SocialLinks({ detailed = false }) {
  const social = [
    { label: 'LinkedIn', url: profile.linkedin, icon: Linkedin },
    { label: 'Instagram', url: profile.instagram, icon: Instagram },
    { label: 'Discord', url: profile.discordUrl, icon: MessageCircle },
  ];
  return <div className={'socials ' + (detailed ? 'detailed' : '')}>
    {social.filter(s => s.url).map(({ label, url, icon: Icon }) => <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}><Icon size={18}/>{detailed && <span>{label}</span>}</a>)}
  </div>;
}
function LanguagePicker({ lang, page, t }) {
  return <div className="language-picker" role="group" aria-label={t.language}>
    <a data-route href={pagePath('en',page)} lang="en" hrefLang="en" aria-label="English" title="English" aria-current={lang==='en'?'true':undefined}>EN</a>
    <a data-route href={pagePath('hr',page)} lang="hr" hrefLang="hr" aria-label="Hrvatski" title="Hrvatski" aria-current={lang==='hr'?'true':undefined}>HR</a>
  </div>;
}
function Header({ page, lang, t }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [page]);
  return <header className="site-header"><div className="nav-shell">
    <a className="brand" data-route href={pagePath(lang,'home')} aria-label={t.homeLabel}><span>Filip Babić<small>{t.brand}</small></span></a>
    <div className="header-actions">
      <nav className={open ? 'nav open' : 'nav'} aria-label={t.navLabel}>
        {pages.map(path => <a key={path} data-route href={pagePath(lang,path)} aria-current={page === path ? 'page' : undefined} onClick={() => setOpen(false)}>{t.nav[path]}</a>)}
        <a className="nav-cta" href={profile.authorOrder} target="_blank" rel="noopener noreferrer">{t.orderNav} <ArrowUpRight size={14}/></a>
      </nav>
      <LanguagePicker lang={lang} page={page} t={t}/>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? t.menuClose : t.menuOpen} aria-expanded={open}>{open ? <X/> : <Menu/>}</button>
    </div>
  </div></header>;
}
function Footer({lang}) {
  return <footer className="site-footer"><div className="footer-inner">
    <a className="brand footer-brand" data-route href={pagePath(lang,'home')}><span>Filip Babić</span></a>
    <p>© {new Date().getFullYear()} Filip Babić</p>
    <SocialLinks/>
  </div></footer>;
}
function OrderActions({ t }) {
  return <div className="ordering">
    <div className="hero-actions"><a className="button primary order-primary" href={profile.authorOrder} target="_blank" rel="noopener noreferrer">{t.order} <ArrowUpRight size={18}/></a><a className="button secondary" href={profile.bookPurchase} target="_blank" rel="noopener noreferrer">{t.publisherOrder} <ArrowUpRight size={16}/></a></div>
    <p className="shipping-note">{t.shipping}</p>
  </div>;
}
function BookSpotlight({ t }) {
  const ref = useRef(null);
  const image = useRef(null);
  const drag = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  function move(e) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (drag.current) {
      setRotation({ x: Math.max(-18, Math.min(18, drag.current.rx - (e.clientY - drag.current.y) * .12)), y: Math.max(-25, Math.min(25, drag.current.ry + (e.clientX - drag.current.x) * .17)) });
    } else if (e.pointerType === 'mouse') {
      const r = ref.current.getBoundingClientRect();
      setRotation({ x: -(e.clientY - r.top - r.height / 2) / r.height * 13, y: (e.clientX - r.left - r.width / 2) / r.width * 19 });
    }
  }
  function release(e) {
    if (drag.current && ref.current.hasPointerCapture(e.pointerId)) ref.current.releasePointerCapture(e.pointerId);
    drag.current = null; setDragging(false);
  }
  const reset = () => setRotation({x:0,y:0});
  return <div className="book-stage">
    <div className="book-halo" aria-hidden="true"/>
    <div className="plate" aria-hidden="true"/>
    <div className={'book-interactive ' + (dragging ? 'dragging' : '')} ref={ref} tabIndex={0} role="group" aria-label={t.bookPreview}
      onPointerMove={move}
      onPointerLeave={() => { if (!drag.current) reset(); }}
      onPointerDown={e => { if (e.button !== 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return; drag.current = { x: e.clientX, y: e.clientY, rx: rotation.x, ry: rotation.y }; ref.current.setPointerCapture(e.pointerId); setDragging(true); }}
      onPointerUp={release} onPointerCancel={release} onLostPointerCapture={() => {drag.current = null; setDragging(false);}}
      onKeyDown={e=>{ if(e.key==='Escape'){reset(); return;} if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){ e.preventDefault(); setRotation(r=>({x:Math.min(18,Math.max(-18,r.x+(e.key==='ArrowUp'?5:e.key==='ArrowDown'?-5:0))),y:Math.min(25,Math.max(-25,r.y+(e.key==='ArrowLeft'?-5:e.key==='ArrowRight'?5:0)))})); }}}>
      <img ref={image} className="hero-book" src={book} fetchPriority="high" alt={t.bookAlt} draggable={false} style={{'--rx': rotation.x+'deg','--ry':rotation.y+'deg'}}/>
    </div>
    <div className="book-controls"><span>{t.explore}</span><button aria-label={t.reset} title={t.reset} onClick={reset}><RotateCcw size={15}/></button></div>
  </div>;
}
function Home({ t, lang }) {
  return <>
    <section className="hero" style={{'--abyss': 'url(' + abyss + ')'}}>
      <div className="hero-content">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"/> {t.heroEyebrow}</div>
          <h1 lang="en">Daughter<br/>of <em>Ssareth</em></h1>
          <p className="hero-hook">{t.hook}</p>
          <OrderActions t={t}/>
          <a className="story-jump" href="#book-details">{t.discover} <ArrowDown size={16}/></a>
          <div className="book-meta"><span>{t.genre}</span><span>{t.pages}</span><span>{t.bookLanguage}</span></div>
        </div>
        <BookSpotlight t={t}/>
      </div>
      <div className="hero-bottom"><span>{t.written}</span><span className="line"/><span>{t.published}</span></div>
    </section>
    <section className="section story-section" id="book-details">
      <div className="section-shell story-grid"><div className="story-art"><img src={book} alt={t.coverAlt} loading="lazy" decoding="async"/><span className="art-glow"/></div>
      <div className="story-copy"><p className="eyebrow"><span className="eyebrow-line"/> {t.bookEyebrow}</p><h2>{t.bookHeading} <em>{t.bookEmphasis}</em></h2><p>{t.synopsis}</p><p>{t.synopsis2}</p>
      <dl className="facts"><div><dt>ISBN</dt><dd>978-953-8567-94-0</dd></div><div><dt>{t.format}</dt><dd>{t.paperback}</dd></div><div><dt>{t.publisher}</dt><dd>Profi&amp;Graf</dd></div></dl><OrderActions t={t}/></div></div>
    </section>
    <section className="section intro-section"><div className="section-shell intro-inner"><div><p className="eyebrow"><span className="eyebrow-line"/> {t.authorEyebrow}</p><h2>{t.introHeading}<br/> <em>{t.introEmphasis}</em></h2></div><div><p>{t.intro}</p><a className="text-link" data-route href={pagePath(lang,'about')}>{t.more} <ArrowRight size={16}/></a></div></div></section>
  </>;
}
function About({ t, lang }) {
  return <main className="interior">
    <section className="interior-banner" style={{'--abyss': 'url(' + abyss + ')'}}><div className="section-shell"><p className="eyebrow"><span className="eyebrow-line"/> {t.aboutEyebrow}</p><h1>{t.aboutHeading} <em>{lang==='hr'?'Filipa Babića.':'Filip Babić.'}</em></h1><p>{t.aboutSub}</p></div></section>
    <section className="section"><div className="section-shell about-grid"><div><p className="eyebrow"><span className="eyebrow-line"/> {t.storyEyebrow}</p><h2>{t.storyHeading} <em>{t.storyEmphasis}</em></h2><figure className="author-portrait"><img src={portrait} alt={t.portraitAlt} loading="lazy" decoding="async"/></figure></div>
      <div className="prose">{t.bio.map((p,i)=><p key={i}>{p}</p>)}<div className="about-social"><h3>{t.online}</h3><SocialLinks detailed/></div><a className="text-link" href={profile.publisher} target="_blank" rel="noopener noreferrer">{t.officialProfile} <ArrowUpRight size={16}/></a></div></div></section>
    <section className="section project-section"><div className="section-shell"><div className="section-heading"><h2>{t.projects}</h2></div><article className="project-card"><div className="project-image"><img src={book} alt={t.coverAlt} loading="lazy" decoding="async"/></div><div><p className="eyebrow">{t.projectGenre}</p><h3 lang="en">Daughter of Ssareth</h3><p>{t.projectDesc}</p><a className="text-link" data-route href={pagePath(lang,'home')}>{t.projectLink} <ArrowRight size={16}/></a><a className="project-order" href={profile.authorOrder} target="_blank" rel="noopener noreferrer">{t.order} <ArrowUpRight size={16}/></a></div></article></div></section>
  </main>;
}
function Contact({ t }) {
  const [status,setStatus] = useState('');
  const [busy,setBusy] = useState(false);
  const [copied,setCopied] = useState(false);
  const configured = /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(profile.formEndpoint);
  const subjectValues = translations.en.subjects;
  async function submit(e) {
    e.preventDefault(); const f = e.currentTarget; const data = new FormData(f);
    if(data.get('_gotcha')) return;
    if(!configured) {
      const subject = data.get('subject') || subjectValues[0];
      const body = t.from + ': ' + data.get('name') + ' (' + data.get('email') + ')\n\n' + data.get('message');
      location.href = 'mailto:' + profile.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      setStatus('info'); return;
    }
    setBusy(true); setStatus('');
    try {
      const response = await fetch(profile.formEndpoint, {method:'POST',headers:{Accept:'application/json'},body:data});
      if(!response.ok) throw new Error('Contact service rejected the message');
      setStatus('success'); f.reset();
    } catch { setStatus('error'); } finally {setBusy(false);}
  }
  async function copyDiscord() {
    try { await navigator.clipboard.writeText(profile.discordUsername); setCopied(true); setTimeout(()=>setCopied(false),2000); } catch { setCopied(false); }
  }
  return <main className="interior"><section className="interior-banner" style={{'--abyss': 'url(' + abyss + ')'}}><div className="section-shell"><p className="eyebrow"><span className="eyebrow-line"/> {t.contactEyebrow}</p><h1>{t.contactHeading} <em>{t.contactEmphasis}</em></h1><p>{t.contactSub}</p></div></section>
    <section className="section contact-section"><div className="section-shell contact-grid"><div className="contact-info"><h2>{t.getInTouch}</h2><p>{t.getInTouchText}</p><div className="contact-person"><img className="contact-avatar" src={portrait} loading="lazy" alt={t.portraitAlt}/><div><strong>{profile.name}</strong><span>{t.authorOf}</span></div></div>
    {profile.email && <a className="contact-item" href={'mailto:' + profile.email}><Mail size={21}/><span><small>{t.email}</small>{profile.email}</span><ArrowUpRight size={15}/></a>}
    {profile.phone && <a className="contact-item" href={'tel:' + profile.phone.replace(/[^+0-9]/g,'')}><Phone size={21}/><span><small>{t.phone}</small>{profile.phone}</span><ArrowUpRight size={15}/></a>}
    {profile.discordUrl && <a className="contact-item" href={profile.discordUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={21}/><span><small>Discord</small>{t.discordProfile}</span><ArrowUpRight size={15}/></a>}
    {profile.discordUsername && <button className="contact-item copy-contact" onClick={copyDiscord} title={t.copyDiscord}><MessageCircle size={21}/><span><small>Discord</small>{profile.discordUsername}</span>{copied?<Check size={17}/>:<Copy size={17}/>}</button>}
    <SocialLinks detailed/></div>
    <form className="contact-form" onSubmit={submit}><h3>{t.messageTitle}</h3><div className="form-two"><label>{t.yourName}<input name="name" autoComplete="name" placeholder={t.namePlaceholder} required maxLength={100}/></label><label>{t.yourEmail}<input name="email" type="email" autoComplete="email" placeholder={t.emailPlaceholder} required maxLength={150}/></label></div><label>{t.subject}<select name="subject" defaultValue={subjectValues[0]}>{t.subjects.map((subject,i)=><option key={i} value={subjectValues[i]}>{subject}</option>)}</select></label><label>{t.message}<textarea name="message" rows={6} placeholder={t.messagePlaceholder} required minLength={5} maxLength={5000}/></label><div className="trap" aria-hidden="true"><label>{t.leaveEmpty}<input name="_gotcha" tabIndex={-1} autoComplete="off"/></label></div><p className="form-note">{configured?t.formNote:t.fallbackNote}</p><button className="button primary" disabled={busy} type="submit">{busy?t.sending:configured?t.send:t.openEmail} <Send size={17}/></button>{status && <p className={'form-status '+status} role="status">{status==='success'?<Check size={18}/>:<CircleAlert size={18}/>} {status==='success'?t.formSuccess:status==='error'?t.formError:t.formInfo}</p>}</form></div></section>
  </main>;
}
export function App({ initialRoute }) {
  const [route,setRoute] = useState(initialRoute);
  const { page, lang } = route;
  const t = translations[lang];
  useEffect(()=>{
    function onNavigate(event) {
      const link = event.target.closest?.('a[data-route]');
      if (!link || event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target) return;
      const next = new URL(link.href, location.href);
      if (next.origin !== location.origin) return;
      const nextRoute = routeFromPath(next.pathname);
      if (!nextRoute) return;
      event.preventDefault();
      if (next.pathname === location.pathname && !location.hash) return;
      const previous = routeFromPath(location.pathname);
      history.pushState(null,'',next.pathname);
      setRoute(nextRoute);
      if (previous?.page !== nextRoute.page) window.scrollTo(0,0);
    }
    function onPop() {
      const next = routeFromPath(location.pathname);
      if (next) setRoute(next);
    }
    function onLegacyHash() {
      const path = legacyPath(location.hash, routeFromPath(location.pathname)?.lang || 'en');
      if (path) { history.replaceState(null,'',path); onPop(); window.scrollTo(0,0); }
    }
    document.addEventListener('click',onNavigate);
    window.addEventListener('popstate',onPop);
    window.addEventListener('hashchange',onLegacyHash);
    return()=>{document.removeEventListener('click',onNavigate);window.removeEventListener('popstate',onPop);window.removeEventListener('hashchange',onLegacyHash);};
  },[]);
  useEffect(()=>{updateSeoHead(document,lang,page,{book,portrait});},[lang,page]);
  return <><a href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus();}} className="skip-link">{t.skip}</a><Header page={page} lang={lang} t={t}/><div id="main-content" tabIndex={-1}>{page==='home'?<main><Home t={t} lang={lang}/></main>:page==='about'?<About t={t} lang={lang}/>:<Contact t={t}/>}</div><Footer lang={lang}/></>;
}
export { book, portrait };
