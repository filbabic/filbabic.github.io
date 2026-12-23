import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronRight, CircleAlert, Copy, ExternalLink, Instagram, Linkedin, Mail, Menu, MessageCircle, Phone, RotateCcw, Send, X } from 'lucide-react';
import { profile } from './config';
import book from './assets/book.webp';
import abyss from './assets/abyss.webp';
import './style.css';

const links = [
  { label: 'Home', path: 'home' },
  { label: 'About', path: 'about' },
  { label: 'Contact', path: 'contact' },
];

function getPage() {
  const page = location.hash.replace(/^#\/?/, '').split('/')[0];
  return links.some(l => l.path === page) ? page : 'home';
}
function SocialLinks({ detailed = false }) {
  const social = [
    { label: 'LinkedIn', url: profile.linkedin, icon: Linkedin },
    { label: 'Instagram', url: profile.instagram, icon: Instagram },
    { label: 'Discord', url: profile.discordUrl, icon: MessageCircle },
  ];
  return <div className={'socials ' + (detailed ? 'detailed' : '')}>
    {social.filter(s => s.url).map(({ label, url, icon: Icon }) => <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}><Icon size={18}/>{detailed && <span>{label}</span>}</a>)}
    {profile.discordUsername && !profile.discordUrl && <a href="https://discord.com/app" target="_blank" rel="noopener noreferrer" aria-label={'Discord: ' + profile.discordUsername} title={'Discord: ' + profile.discordUsername}><MessageCircle size={18}/>{detailed && <span>{profile.discordUsername}</span>}</a>}
  </div>;
}
function Mark() { return <span className="brand-mark" aria-hidden="true">F<span>B</span></span>; }
function Header({ page }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [page]);
  return <header className="site-header"><div className="nav-shell">
    <a className="brand" href="#/home" aria-label="Filip Babić, home"><Mark/><span>Filip Babić<small>AUTHOR &amp; STORYTELLER</small></span></a>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X/> : <Menu/>}</button>
    <nav className={open ? 'nav open' : 'nav'} aria-label="Main navigation">
      {links.map(({ label, path }) => <a key={path} href={'#/' + path} aria-current={page === path ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</a>)}
      <a className="nav-cta" href={profile.bookPurchase} target="_blank" rel="noopener noreferrer">Get the book <ArrowUpRight size={14}/></a>
    </nav>
  </div></header>;
}
function Footer() {
  return <footer className="site-footer"><div className="footer-inner">
    <a className="brand footer-brand" href="#/home"><Mark/><span>Filip Babić</span></a>
    <p>© {new Date().getFullYear()} Filip Babić</p>
    <SocialLinks/>
  </div></footer>;
}
const synopsis = 'Daughter of Ssareth follows Nessta, the last member of the powerful House Ssareth, who is forced into exile after the fall of her homeland and awakens captive and wounded, with only fragmented memories. As she struggles to survive and uncover the truth about her past, she joins forces with unlikely allies and is gradually drawn into a conflict that reaches far beyond her personal tragedy.';
const synopsis2 = 'As the threat of an ancient evil known as The Lobe emerges, Nessta must decide what kind of ruler, ally and person she wants to become in a world where a lost home, a fractured identity and broken trust are not easily restored.';

function BookSpotlight() {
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
    <div className={'book-interactive ' + (dragging ? 'dragging' : '')} ref={ref} tabIndex={0} role="group" aria-label="Interactive book preview. Use arrow keys or drag to tilt; Escape resets."
      onPointerMove={move}
      onPointerLeave={() => { if (!drag.current) reset(); }}
      onPointerDown={e => { if (e.button !== 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return; drag.current = { x: e.clientX, y: e.clientY, rx: rotation.x, ry: rotation.y }; ref.current.setPointerCapture(e.pointerId); setDragging(true); }}
      onPointerUp={release} onPointerCancel={release} onLostPointerCapture={() => {drag.current = null; setDragging(false);}}
      onKeyDown={e=>{ if(e.key==='Escape'){reset(); return;} if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){ e.preventDefault(); setRotation(r=>({x:Math.min(18,Math.max(-18,r.x+(e.key==='ArrowUp'?5:e.key==='ArrowDown'?-5:0))),y:Math.min(25,Math.max(-25,r.y+(e.key==='ArrowLeft'?-5:e.key==='ArrowRight'?5:0)))})); }}}>
      <img ref={image} className="hero-book" src={book} alt="Daughter of Ssareth by Filip Babić, paperback with illustrated edges" draggable={false} style={{'--rx': rotation.x+'deg','--ry':rotation.y+'deg'}}/>
    </div>
    <div className="book-controls"><span>Move or drag to explore</span><button aria-label="Reset book rotation" title="Reset preview" onClick={reset}><RotateCcw size={15}/></button></div>
  </div>;
}
function Home() {
  const goToBook = () => document.getElementById('book-details')?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  return <>
    <section className="hero" style={{'--abyss': 'url(' + abyss + ')'}}>
      <div className="hero-content">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"/> THE DEBUT DARK FANTASY NOVEL</div>
          <h1>Daughter<br/>of <em>Ssareth</em></h1>
          <p className="hero-hook">What remains of us when we lose everything that made us who we are?</p>
          <div className="hero-actions"><a className="button primary" href={profile.bookPurchase} target="_blank" rel="noopener noreferrer">Get the book <ArrowUpRight size={18}/></a><button className="button secondary" onClick={goToBook}>Discover the story <ArrowDown size={16}/></button></div>
          <div className="book-meta"><span>Dark fantasy</span><span>246 pages</span><span>English</span></div>
        </div>
        <BookSpotlight/>
      </div>
      <div className="hero-bottom"><span>Written by Filip Babić</span><span className="line"/><span>Published by Profi&amp;Graf</span></div>
    </section>
    <section className="section story-section" id="book-details">
      <div className="section-shell story-grid"><div className="story-art"><img src={book} alt="Cover artwork of Daughter of Ssareth"/><span className="art-glow"/></div>
      <div className="story-copy"><p className="eyebrow"><span className="eyebrow-line"/> ABOUT THE BOOK</p><h2>Some truths are better left <em>buried.</em></h2><p>{synopsis}</p><p>{synopsis2}</p>
      <dl className="facts"><div><dt>ISBN</dt><dd>978-953-8567-94-0</dd></div><div><dt>Format</dt><dd>Paperback</dd></div><div><dt>Publisher</dt><dd>Profi&amp;Graf</dd></div></dl><a className="text-link" href={profile.bookPurchase} target="_blank" rel="noopener noreferrer">View at the publisher <ArrowUpRight size={16}/></a></div></div>
    </section>
    <section className="section intro-section"><div className="section-shell intro-inner"><div><p className="eyebrow"><span className="eyebrow-line"/> THE AUTHOR</p><h2>Stories born from<br/> <em>imagination.</em></h2></div><div><p>I'm Filip Babić, a writer and software developer from Croatia. My love of storytelling began with tabletop role-playing games and the worlds we create together. <i>Daughter of Ssareth</i> is my first fantasy novel.</p><a className="text-link" href="#/about">More about me <ArrowRight size={16}/></a></div></div></section>
  </>;
}
function About() {
  return <main className="interior">
    <section className="interior-banner" style={{'--abyss': 'url(' + abyss + ')'}}><div className="section-shell"><p className="eyebrow"><span className="eyebrow-line"/> ABOUT</p><h1>Meet <em>Filip Babić.</em></h1><p>Author, software developer, and storyteller from Croatia.</p></div></section>
    <section className="section"><div className="section-shell about-grid"><div><p className="eyebrow"><span className="eyebrow-line"/> MY STORY</p><h2>From the tabletop<br/> to the <em>page.</em></h2><div className="about-monogram" aria-hidden="true"><Mark/></div></div><div className="prose"><p>I'm Filip Babić, an author, software developer and mentor from Osijek, Croatia. I have written technical books and educational content, and have a background in Android development and teaching.</p><p>My fascination with fantasy and horror began long before I started writing fiction. I enjoy creating worlds, exploring their histories, and discovering what happens when characters are faced with impossible choices.</p><p><i>Daughter of Ssareth</i> grew from a tabletop role-playing campaign I ran years ago. What started as a shared adventure with friends became a novel about loss, trust, and the struggle to find oneself in a world shaped by darkness.</p><p>Away from writing and software development, I enjoy tabletop RPGs, card and board games as well as various sports. My wife and I share our home with two cats and a dog.</p><div className="about-social"><h3>Find me online</h3><SocialLinks detailed/></div><a className="text-link" href={profile.publisher} target="_blank" rel="noopener noreferrer">Official publisher profile <ArrowUpRight size={16}/></a></div></div></section>
    <section className="section project-section"><div className="section-shell"><div className="section-heading"><h2>My projects</h2></div><article className="project-card"><div className="project-image"><img src={book} alt="Daughter of Ssareth book cover"/></div><div><p className="eyebrow">FICTION · DARK FANTASY</p><h3>Daughter of Ssareth</h3><p>A lost princess, unlikely allies, and an ancient evil waiting beyond the borders of the known world.</p><a className="text-link" href={profile.bookPurchase} target="_blank" rel="noopener noreferrer">Discover the book <ArrowUpRight size={16}/></a></div></article></div></section>
  </main>;
}
function Contact() {
  const [status,setStatus] = useState({type:'',message:''});
  const [busy,setBusy] = useState(false);
  const [copied,setCopied] = useState(false);
  const configured = /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(profile.formEndpoint);
  async function submit(e) {
    e.preventDefault(); const f = e.currentTarget; const data = new FormData(f);
    if(data.get('_gotcha')) return;
    if(!configured) {
      const subject = data.get('subject') || 'Reader message';
      const body = 'From: ' + data.get('name') + ' (' + data.get('email') + ')\n\n' + data.get('message');
      location.href = 'mailto:' + profile.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      setStatus({ type:'info', message:'Your email app should open with the message ready to send. If it does not, email me directly.' });
      return;
    }
    setBusy(true); setStatus({type:'',message:''});
    try {
      const response = await fetch(profile.formEndpoint, {method:'POST',headers:{Accept:'application/json'},body:data});
      if(!response.ok) throw new Error('Contact service rejected the message');
      setStatus({type:'success',message:'Thank you! Your message has been sent.'}); f.reset();
    } catch { setStatus({type:'error',message:'Your message could not be sent. Please try again or email me directly.'}); } finally {setBusy(false);}
  }
  async function copyDiscord() {
    try { await navigator.clipboard.writeText(profile.discordUsername); setCopied(true); setTimeout(()=>setCopied(false),2000); } catch { setCopied(false); }
  }
  return <main className="interior"><section className="interior-banner" style={{'--abyss': 'url(' + abyss + ')'}}><div className="section-shell"><p className="eyebrow"><span className="eyebrow-line"/> CONTACT</p><h1>Let's <em>talk.</em></h1><p>Questions about the book, interviews, collaborations, or just a hello.</p></div></section>
    <section className="section contact-section"><div className="section-shell contact-grid"><div className="contact-info"><h2>Get in touch</h2><p>I'd love to hear from readers, book communities, and fellow creators.</p><div className="contact-person"><Mark/><div><strong>{profile.name}</strong><span>Author of Daughter of Ssareth</span></div></div>
    {profile.email && <a className="contact-item" href={'mailto:' + profile.email}><Mail size={21}/><span><small>Email</small>{profile.email}</span><ArrowUpRight size={15}/></a>}
    {profile.phone && <a className="contact-item" href={'tel:' + profile.phone.replace(/[^+0-9]/g,'')}><Phone size={21}/><span><small>Phone</small>{profile.phone}</span><ArrowUpRight size={15}/></a>}
    {profile.discordUsername && <button className="contact-item copy-contact" onClick={copyDiscord} title="Copy Discord username"><MessageCircle size={21}/><span><small>Discord</small>{profile.discordUsername}</span>{copied?<Check size={17}/>:<Copy size={17}/>}</button>}
    <SocialLinks detailed/></div>
    <form className="contact-form" onSubmit={submit}><h3>Send a message</h3><div className="form-two"><label>Your name<input name="name" autoComplete="name" placeholder="Name" required maxLength={100}/></label><label>Your email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={150}/></label></div><label>Subject<select name="subject" defaultValue="Reader message"><option>Reader message</option><option>Book enquiry</option><option>Interview / press</option><option>Collaboration</option><option>Other</option></select></label><label>Message<textarea name="message" rows={6} placeholder="Write your message here…" required minLength={5} maxLength={5000}/></label><div className="trap" aria-hidden="true"><label>Leave empty<input name="_gotcha" tabIndex={-1} autoComplete="off"/></label></div><p className="form-note">{configured?'Your name, email and message are sent via Formspree and used to reply to you.':'Your email app will open with your completed message. You can also use the email address provided.'}</p><button className="button primary" disabled={busy} type="submit">{busy?'Sending…':configured?'Send message':'Open email to send'} <Send size={17}/></button>{status.message && <p className={'form-status '+status.type} role="status">{status.type==='success'?<Check size={18}/>:<CircleAlert size={18}/>} {status.message}</p>}</form></div></section>
  </main>;
}
function App() {
  const [page,setPage] = useState(getPage);
  useEffect(()=>{ const onHash=()=>{setPage(getPage());window.scrollTo(0,0);}; window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash);},[]);
  useEffect(()=>{document.title=page==='home'?'Filip Babić | Daughter of Ssareth':page==='about'?'About | Filip Babić':'Contact | Filip Babić';},[page]);
  return <><a href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus();}} className="skip-link">Skip to content</a><Header page={page}/><div id="main-content" tabIndex={-1}>{page==='home'?<main><Home/></main>:page==='about'?<About/>:<Contact/>}</div><Footer/></>;
}
createRoot(document.getElementById('root')).render(<App/>);
