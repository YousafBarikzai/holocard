import { useEffect, useRef, useState } from 'react';
import { CardProfile } from '../data/models';
import { EDITIONS } from '../editions';
import { HoloCard } from '../card/HoloCard';
import { useReduceMotion } from '../data/store';

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const easeIn = (t: number) => Math.pow(clamp(t), 2.2);
const back = (t: number) => { t = clamp(t); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

interface P { x: number; y: number; r: number; a: number; s: number; ph: number; vx: number; vy: number; bx: number; by: number }

/** ~4.5 second cinematic mint: dust → light beam → typed name → convergence → flash → spinning metal card lands → serial. Skippable. */
export function MintReveal({ card, onDone, cta = 'Enter' }: { card: CardProfile; onDone: () => void; cta?: string }) {
  const reduce = useReduceMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const cardEl = useRef<HTMLDivElement>(null);
  const [chars, setChars] = useState(0);
  const [landed, setLanded] = useState(false);
  const [ready, setReady] = useState(false);
  const name = (card.displayName || 'Your Name').toUpperCase();
  const ed = EDITIONS[card.edition];
  const accent = card.branding.accent;

  useEffect(() => {
    if (reduce) { setChars(name.length); setLanded(true); setReady(true); cardEl.current?.style.setProperty('--pop', '1'); return; }
    const cv = canvas.current!, ctx = cv.getContext('2d')!;
    let w = 0, h = 0; const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const fit = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    fit(); window.addEventListener('resize', fit);
    const N = 110;
    const ps: P[] = Array.from({ length: N }, () => {
      const x = Math.random() * w, y = Math.random() * h;
      return { x, y, bx: x, by: y, r: Math.random() * 1.8 + 0.4, a: Math.random() * 0.6 + 0.25, s: Math.random() * 0.5 + 0.2, ph: Math.random() * 6.28, vx: 0, vy: 0 };
    });
    const t0 = performance.now(); let raf = 0, lastChars = -1, swept = false, vibrated = false, readyFired = false;
    const cx = () => w / 2, cy = () => h * 0.46;
    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const conv = seg(t, 2.0, 2.75), burst = seg(t, 2.75, 3.7);
      for (const p of ps) {
        let x: number, y: number, al = p.a * Math.min(1, t / 0.6);
        if (t < 2.0) { x = p.bx + Math.sin(t * p.s + p.ph) * 18; y = p.by - ((t * 14 * p.s) % h) + Math.cos(t * p.s * 1.3 + p.ph) * 10; if (y < 0) y += h; }
        else if (t < 2.75) { const e = easeIn(conv); const sx = p.bx + Math.sin(2 * p.s + p.ph) * 18, sy = ((p.by - 2 * 14 * p.s) % h + h) % h; x = sx + (cx() - sx) * e; y = sy + (cy() - sy) * e; al *= 1 + e; }
        else { if (!p.vx) { const ang = Math.random() * 6.28, sp = 120 + Math.random() * 380; p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp; } const bt = t - 2.75; x = cx() + p.vx * bt * (1 - bt * 0.12); y = cy() + p.vy * bt * (1 - bt * 0.12); al *= 1 - burst; }
        if (al <= 0.01) continue;
        ctx.beginPath(); ctx.fillStyle = accent; ctx.globalAlpha = Math.min(1, al); ctx.arc(x, y, p.r * (t > 2 && t < 2.8 ? 1.6 : 1), 0, 6.283); ctx.fill();
        if (p.r > 1.5) { ctx.globalAlpha = al * 0.25; ctx.arc(x, y, p.r * 4, 0, 6.283); ctx.fill(); }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

      // light beam: sweeps open at 0.6s, fades by 2.0s
      const b = beam.current;
      if (b) { const g = ease(seg(t, 0.55, 1.35)), f = 1 - seg(t, 1.5, 2.2); b.style.transform = `translateY(-50%) scaleX(${g})`; b.style.opacity = String(f * (0.4 + 0.6 * g)); b.style.height = `${2 + seg(t, 1.0, 1.6) * 40 * (1 - seg(t, 1.7, 2.2))}px`; }
      // typed name 1.2 → 2.0, merges into the centre 2.0 → 2.75
      const n = Math.floor(clamp((t - 1.2) / 0.8) * name.length + (t > 1.2 ? 1 : 0));
      const shown = Math.min(name.length, n); if (shown !== lastChars) { lastChars = shown; setChars(shown); }
      const ti = title.current;
      if (ti) { const m = seg(t, 2.0, 2.75); ti.style.opacity = String(1 - easeIn(m)); ti.style.transform = `translate(-50%,-50%) scale(${1 - m * 0.55})`; ti.style.filter = `blur(${m * 8}px)`; ti.style.letterSpacing = `${0.34 - m * 0.3}em`; }
      // flash
      const fl = flash.current; if (fl) fl.style.opacity = String(t < 2.75 ? 0 : (1 - seg(t, 2.75, 3.25)) * 0.95 * (t > 2.7 ? 1 : 0));
      if (t > 2.72 && !vibrated) { vibrated = true; (navigator as any).vibrate?.([20, 30, 50]); }
      // spotlight
      const sp = spot.current; if (sp) sp.style.opacity = String(ease(seg(t, 2.6, 3.6)));
      // the card
      const c = cardEl.current;
      if (c) {
        const k = seg(t, 2.72, 3.7); const spin = (1 - ease(k)) * 540; const pop = t < 2.72 ? 0.0001 : 0.3 + 0.7 * back(k);
        c.style.setProperty('--spin', `${spin}deg`); c.style.setProperty('--pop', String(pop));
        const rad = (spin * Math.PI) / 180; c.style.setProperty('--mx', String(50 + Math.sin(rad * 0.7) * 48)); c.style.setProperty('--my', String(50 + Math.cos(rad * 0.5) * 30)); c.style.setProperty('--hyp', String(Math.min(1, Math.abs(Math.sin(rad * 0.7)) * 0.9 + (1 - k) * 0.2)));
        if (t > 3.55 && !swept) { swept = true; c.classList.add('is-sweeping'); }
      }
      if (t > 3.75) setLanded(true);
      if (t > 4.2 && !readyFired) { readyFired = true; setReady(true); }
      if (t < 8) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
    // eslint-disable-next-line
  }, [reduce]);

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden bg-black" role="dialog" aria-modal="true" aria-label="Minting your card">
      <div ref={spot} className="absolute inset-0 pointer-events-none" style={{ opacity: 0, background: `radial-gradient(60% 42% at 50% 46%, ${accent}33, transparent 70%), radial-gradient(40% 30% at 50% 46%, ${ed.swatch[0]}22, transparent 70%)` }} />
      <canvas ref={canvas} className="absolute inset-0 w-full h-full" />
      <div ref={beam} className="absolute left-0 right-0 pointer-events-none" style={{ top: '46%', height: 2, transform: 'translateY(-50%) scaleX(0)', opacity: 0, background: `linear-gradient(90deg, transparent, ${accent}, #fff, ${accent}, transparent)`, boxShadow: `0 0 36px 6px ${accent}88` }} />
      <div ref={title} hidden={reduce} className="absolute left-1/2 pointer-events-none text-center whitespace-nowrap font-display font-semibold" style={{ top: '46%', transform: 'translate(-50%,-50%)', fontSize: 'clamp(22px, 7.4vw, 34px)', letterSpacing: '0.34em', textIndent: '0.34em', color: '#fff', textShadow: `0 0 24px ${accent}` }}>
        {name.split('').map((ch, i) => <span key={i} style={{ opacity: i < chars ? 1 : 0, transition: 'opacity .18s, filter .3s', filter: i < chars ? 'none' : 'blur(6px)' }}>{ch === ' ' ? '\u00a0' : ch}</span>)}
      </div>
      <div className="absolute inset-0 flex items-center justify-center" style={{ paddingBottom: 84, pointerEvents: landed ? 'auto' : 'none' }}>
        <HoloCard ref={cardEl} card={card} interactive={landed} idle={landed} width="min(70vw, 300px)" />
      </div>
      <div ref={flash} className="absolute inset-0 pointer-events-none bg-white" style={{ opacity: 0 }} />
      <div className="absolute left-0 right-0 flex flex-col items-center gap-4" style={{ bottom: 'calc(env(safe-area-inset-bottom) + 28px)', opacity: ready ? 1 : 0, transform: ready ? 'none' : 'translateY(12px)', transition: 'all .7s cubic-bezier(.2,.9,.3,1)', pointerEvents: ready ? 'auto' : 'none' }}>
        <div className="micro" style={{ color: '#fff9' }}>{ed.name} · No. {card.serial}</div>
        <button className="btn btn-primary min-w-[200px]" onClick={onDone}>{cta}</button>
      </div>
      <button className="absolute btn btn-quiet" style={{ top: 'calc(env(safe-area-inset-top) + 12px)', right: 12, color: '#fffa' }} onClick={onDone} aria-label="Skip animation">Skip</button>
    </div>
  );
}
