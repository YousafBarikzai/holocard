import { useEffect, useRef } from 'react';
import { useReduceMotion } from '../data/store';

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/** The secret edition's own moment: gravity pulls light inward, a flash swaps the edition, a shockwave announces it. */
export function UnlockSequence({ origin, onUnlocked, onDone }: { origin?: { x: number; y: number }; onUnlocked: () => void; onDone: () => void }) {
  const reduce = useReduceMotion();
  const cv = useRef<HTMLCanvasElement>(null);
  const txt = useRef<HTMLDivElement>(null);
  const wash = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const fired = useRef(false);
  const done = useRef(false);

  useEffect(() => {
    const fire = () => { if (!fired.current) { fired.current = true; onUnlocked(); } };
    if (reduce) { fire(); const id = setTimeout(onDone, 1800); return () => clearTimeout(id); }
    const c = cv.current!, ctx = c.getContext('2d')!; const dpr = Math.min(devicePixelRatio || 1, 2);
    let w = 0, h = 0;
    const fit = () => { w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    fit();
    const ox = origin?.x ?? w / 2, oy = origin?.y ?? h * 0.45;
    const N = 150; const cols = ['#b48cff', '#6ee7ff', '#ffffff', '#ff7ad9'];
    const ps = Array.from({ length: N }, (_, i) => ({ ang: Math.random() * 6.283, rad: 80 + Math.random() * Math.max(w, h) * 0.7, sp: 0.6 + Math.random() * 1.6, r: Math.random() * 1.8 + 0.5, col: cols[i % 4], vx: 0, vy: 0 }));
    const t0 = performance.now(); let raf = 0;
    (navigator as any).vibrate?.([20, 60, 20, 60, 80]);
    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter';
      const pull = seg(t, 0.1, 2.2), boom = seg(t, 2.2, 3.4);
      for (const p of ps) {
        let x: number, y: number, a = 1;
        if (t < 2.2) { const k = Math.pow(pull, 1.7); const r = p.rad * (1 - k) + 2; const ang = p.ang + k * p.sp * 7; x = ox + Math.cos(ang) * r; y = oy + Math.sin(ang) * r * 0.78; a = 0.2 + k * 0.8; }
        else { if (!p.vx) { const an = Math.random() * 6.283, s = 160 + Math.random() * 520; p.vx = Math.cos(an) * s; p.vy = Math.sin(an) * s; } const bt = t - 2.2; x = ox + p.vx * bt; y = oy + p.vy * bt; a = 1 - boom; }
        if (a <= 0.01) continue; ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // event-horizon glow while pulling
      if (t < 2.25) { const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 40 + pull * 120); g.addColorStop(0, `rgba(0,0,0,${pull})`); g.addColorStop(0.55, `rgba(140,90,255,${pull * 0.55})`); g.addColorStop(1, 'rgba(140,90,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, 40 + pull * 120, 0, 6.283); ctx.fill(); }
      // shockwave
      if (t >= 2.2) { const k = seg(t, 2.2, 3.1); ctx.strokeStyle = `rgba(200,170,255,${1 - k})`; ctx.lineWidth = 3 + (1 - k) * 10; ctx.beginPath(); ctx.arc(ox, oy, k * Math.max(w, h) * 0.9, 0, 6.283); ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over';
      if (wash.current) wash.current.style.opacity = String(Math.min(seg(t, 0, 0.5), 1 - seg(t, 3.0, 3.8)) * 0.9);
      if (flash.current) flash.current.style.opacity = String(t < 2.2 ? 0 : (1 - seg(t, 2.2, 2.8)) * (t >= 2.2 ? 1 : 0));
      if (t >= 2.2) fire();
      const tx = txt.current; if (tx) { const k = seg(t, 2.35, 3.0), o = k * (1 - seg(t, 3.6, 4.2)); tx.style.opacity = String(o); tx.style.transform = `translate(-50%,-50%) scale(${0.85 + k * 0.15})`; tx.style.letterSpacing = `${0.5 - k * 0.22}em`; }
      if (t > 4.3) { if (!done.current) { done.current = true; onDone(); } return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', fit);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
    // eslint-disable-next-line
  }, []);

  return (
    <div className="fixed inset-0 z-[110]" role="alertdialog" aria-label="Secret edition unlocking" style={{ touchAction: 'none' }}>
      <div ref={wash} className="absolute inset-0 bg-black" style={{ opacity: 0 }} />
      <canvas ref={cv} className="absolute inset-0 w-full h-full pointer-events-none" />
      <div ref={flash} className="absolute inset-0 pointer-events-none" style={{ opacity: 0, background: 'radial-gradient(circle at 50% 45%, #fff, #d9c6ff 40%, #8a5cff)' }} />
      <div ref={txt} className="absolute left-1/2 text-center pointer-events-none" style={{ top: '18%', opacity: 0, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap' }}>
        <div className="font-display font-semibold" style={{ fontSize: 'clamp(24px,8vw,36px)', color: '#fff', textShadow: '0 0 30px #b48cff, 0 0 60px #6a3dff', textIndent: '0.3em' }}>SINGULARITY</div>
        <div className="micro mt-3" style={{ color: '#d9c6ffcc' }}>Secret edition unlocked</div>
      </div>
      <button className="absolute btn btn-quiet" style={{ top: 'calc(env(safe-area-inset-top) + 12px)', right: 12, color: '#fff8' }} onClick={() => { if (!fired.current) { fired.current = true; onUnlocked(); } if (!done.current) { done.current = true; onDone(); } }}>Skip</button>
    </div>
  );
}
