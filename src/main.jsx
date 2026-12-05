import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import content from './content.json';
import instagramIcon from './assets/instagram.svg';
import behanceIcon from './assets/behance.svg';
import pinterestIcon from './assets/pinterest.svg';
import linkedinIcon from './assets/linkedin.svg';
import mailIcon from './assets/mail.svg';
import whatsappIcon from './assets/whatsapp.svg';
import avatarImage from './assets/avatar.jpg';
import portfolioCover from './assets/portfolio-cover.jpg';
import logoSvg from './assets/logo.svg';
import spades from './assets/icons/spades.svg';
import hearts from './assets/icons/hearts.svg';
import diamonds from './assets/icons/diamonds.svg';
import clubs from './assets/icons/clubs.svg';
import jokers from './assets/icons/jokers.svg';
import './styles.css';

const cardIcons = { spades, hearts, diamonds, clubs, jokers };

const iconFiles = { instagram: instagramIcon, behance: behanceIcon, pinterest: pinterestIcon, linkedin: linkedinIcon, mail: mailIcon, whatsapp: whatsappIcon };
const Icon = ({ name }) => <svg viewBox="0 0 24 24" aria-hidden="true" className="icon"><image href={iconFiles[name]} width="24" height="24" /></svg>;

/* Faint white grid drifting right to left, bent like a CRT screen.
   The cursor light fades it to nothing (see .grid-canvas in styles.css). */
function GridCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d');
    const still = false;
    const S = 56, SPEED = 14, K = 0.08, ZOOM = 1.25;
    let w, h, raf, t0 = performance.now();
    const resize = () => { const d = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); };
    const warp = (x, y) => { const nx = (x - w / 2) / (w / 2), ny = (y - h / 2) / (h / 2); const f = (1 - K * (nx * nx + ny * ny)) * ZOOM; return [w / 2 + nx * (w / 2) * f, h / 2 + ny * (h / 2) * f]; };
    const draw = now => {
      const off = still ? 0 : ((now - t0) / 1000 * SPEED) % S;
      g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 1; g.beginPath();
      const ys = h * 1.3 / 32, xs = w * 1.3 / 40;
      for (let x = -w * 0.15 - off; x < w * 1.15; x += S) for (let i = 0; i <= 32; i++) { const [px, py] = warp(x, -h * 0.15 + i * ys); i ? g.lineTo(px, py) : g.moveTo(px, py); }
      for (let y = -h * 0.15; y < h * 1.15; y += S) for (let i = 0; i <= 40; i++) { const [px, py] = warp(-w * 0.15 + i * xs, y); i ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.stroke();
      if (!still) raf = requestAnimationFrame(draw);
    };
    resize(); addEventListener('resize', resize); raf = requestAnimationFrame(draw);
    return () => { removeEventListener('resize', resize); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={ref} className="grid-canvas" />;
}

/* Fades sections in once, as they scroll into view */
function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } }), { threshold: 0.13, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(n => io.observe(n));
    return () => io.disconnect();
  }, []);
}

/* The cursor light: smooth follow, a glow only (no dot) */
function useCursorLight() {
  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches) return;
    const root = document.documentElement;
    let tx = -999, ty = -999, x = tx, y = ty, raf;
    const move = e => { if (x < -900) { x = e.clientX; y = e.clientY; } tx = e.clientX; ty = e.clientY; };
    const tick = () => { x += (tx - x) * 0.16; y += (ty - y) * 0.16; root.style.setProperty('--cursor-x', x + 'px'); root.style.setProperty('--cursor-y', y + 'px'); raf = requestAnimationFrame(tick); };
    addEventListener('pointermove', move, { passive: true });
    tick();
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
}

function GlowCard({ children, className = '', href, delay = 0 }) {
  const ref = useRef(null);
  const move = e => { const r = ref.current.getBoundingClientRect(); ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`); ref.current.style.setProperty('--my', `${e.clientY - r.top}px`); };
  const shared = { ref, className: `cell glow-card reveal ${className}`, onPointerMove: move, style: { transitionDelay: `${delay}ms` } };
  return href ? <a {...shared} href={href} target="_blank" rel="noreferrer">{children}</a> : <div {...shared}>{children}</div>;
}

function Count({ to, plus }) {
  const [v, setV] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = t => { const p = Math.min((t - t0) / 1200, 1); setV(Math.round(to * (1 - (1 - p) ** 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{v}{plus ? '+' : ''}</span>;
}

/* Balatro-style card: tilts toward the cursor, foil shimmer, springs back */
function PlayingCard({ item, i }) {
  const ref = useRef(null);
  const set = (k, v) => ref.current.style.setProperty(k, v);
  const onMove = e => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    set('--rx', `${(0.5 - y) * 24}deg`); set('--ry', `${(x - 0.5) * 28}deg`); set('--px', `${x * 100}%`); set('--py', `${y * 100}%`);
  };
  const off = () => { ref.current.classList.remove('hot'); set('--rx', '0deg'); set('--ry', '0deg'); };
  return (
    <div className="slot" style={{ '--i': i, '--r': `${(i - 2) * 4}deg`, '--dy': `${Math.abs(i - 2) * 10}px` }}>
      <article ref={ref} className="playing-card" tabIndex={0} onPointerEnter={() => ref.current.classList.add('hot')} onPointerMove={onMove} onPointerLeave={off} onFocus={() => ref.current.classList.add('hot')} onBlur={off}>
        <span className="suit" style={{ '--icon': `url(${JSON.stringify(cardIcons[item.icon])})` }} /><h3>{item.title}</h3><p>{item.text}</p>
        <span className="suit flip" style={{ '--icon': `url(${JSON.stringify(cardIcons[item.icon])})` }} /><i className="foil" /><i className="glare" />
      </article>
    </div>
  );
}

function App() {
  useReveal();
  useCursorLight();
  const { profile, portfolio, links, contact, stats, hand } = content;
  return <>
    <div className="scene" aria-hidden="true"><GridCanvas /><div className="bloom" /><div className="cursor-bloom" /></div>
    <div className="crt-scanlines" aria-hidden="true" /><div className="crt-vignette" aria-hidden="true" />
    <div className="page">
      <header className="hero reveal">
        <div className="avatar-frame"><img src={avatarImage} alt="Abed Al-Hamid" /></div>
        <div className="role">{profile.role} · {profile.since}</div>
        <h1>I design identities, build project, and print ideas.</h1>
        <p className="bio">{profile.bio}</p>
        <nav className="socials" aria-label="Social links">
          {links.map(l => <a key={l.name} href={l.url} aria-label={l.name} target="_blank" rel="noreferrer"><Icon name={l.icon} /></a>)}
        </nav>
      </header>

      <section className="sec reveal"><h2 className="idx"><b>01</b>/The numbers</h2>
        <p className="note">Self-taught means I’ve learned through mistakes and creating designs, practicing and learning with every project.</p>
        <ul className="stats">{stats.map(s => <li key={s.label}><strong>{s.n === 2021 ? 2021 : <Count to={s.n} plus={s.plus} />}</strong><span>{s.label}</span></li>)}</ul>
      </section>

      <section className="sec"><h2 className="idx reveal"><b>02</b>/What I create</h2>
        <div className="hand">{hand.map((c, i) => <PlayingCard key={c.title} item={c} i={i} />)}</div>
        <ul className="chips reveal">{content.print.map(p => <li key={p}>{p}</li>)}</ul>
      </section>

      <section className="sec"><h2 className="idx reveal"><b>03</b>/Find me</h2>
        <main className="bento">
          <GlowCard className="featured full" href={portfolio.url} delay={60}>
            <img className="cover" src={portfolioCover} alt="Portfolio 2026 cover" />
            <div className="caption"><div><h2>{portfolio.title}</h2><p>{portfolio.description}</p></div><div className="tag">VIEW PROJECT ↗</div></div>
          </GlowCard>
          {links.map((l, i) => <GlowCard key={l.name} className={i === 0 ? "accent wide" : i === 2 ? "wide" : ""} href={l.url} delay={100 + i * 50}>
            <Icon name={l.icon} /><div><h2>{l.name}</h2><p>{l.description}</p></div><div className="tag">{l.label} ↗</div></GlowCard>)}
          <GlowCard className="sand contact-card" delay={300}>
            <div><div className="tag">// CONTACT</div><h2 className="section-heading">GET IN TOUCH</h2></div>
            <div className="contact-rows">
              <a className="contact-row" href={contact.whatsapp}><Icon name="whatsapp" /><span>{contact.phone}</span></a>
              <a className="contact-row" href={`mailto:${contact.email}`}><Icon name="mail" /><span>{contact.email}</span></a>
              <a className="contact-row" href={contact.instagram}><Icon name="instagram" /><span>DM me on Instagram</span></a>
            </div>
          </GlowCard>
        </main>
      </section>
      <footer className="reveal"><div className="logo" role="img" aria-label="Abed FX logo" style={{ '--logo': `url(${JSON.stringify(logoSvg)})` }} />Let’s create!</footer>
    </div>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
