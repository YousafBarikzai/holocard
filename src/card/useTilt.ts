import { useEffect, useRef } from 'react';

/* One shared device-orientation listener for the whole app. */
const gyro = { has: false, g: 0, b: 0, bg: 0, bb: 0, ready: false, refs: 0, listening: false };
function onOri(e: DeviceOrientationEvent) {
  if (e.gamma == null || e.beta == null) return;
  gyro.has = true;
  if (!gyro.ready) { gyro.bg = e.gamma; gyro.bb = e.beta; gyro.ready = true; }
  // The neutral pose slowly follows how the phone is held, so only deliberate tilts register.
  gyro.bg += (e.gamma - gyro.bg) * 0.01; gyro.bb += (e.beta - gyro.bb) * 0.01;
  gyro.g = e.gamma; gyro.b = e.beta;
}
function startGyro() {
  if (gyro.listening || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
  window.addEventListener('deviceorientation', onOri, true); gyro.listening = true;
}
function stopGyro() { window.removeEventListener('deviceorientation', onOri, true); gyro.listening = false; gyro.has = false; gyro.ready = false; }
export async function requestGyroPermission(): Promise<boolean> {
  const D: any = (window as any).DeviceOrientationEvent;
  if (D && typeof D.requestPermission === 'function') {
    try { const r = await D.requestPermission(); if (r === 'granted') { startGyro(); return true; } return false; } catch { return false; }
  }
  startGyro(); return true;
}

const clamp = (v: number, a = -1, b = 1) => Math.max(a, Math.min(b, v));

export interface TiltOptions {
  max: number;            // max rotation in degrees
  idle: boolean;          // slow ambient drift when untouched
  gyro: boolean;          // use device motion
  autoplay: boolean;      // scripted motion for demos
  reduce: boolean;        // reduced-motion preference
  holdEnabled: boolean;   // two-second hold secret
  onHoldComplete?: () => void;
  onTap?: () => void;
  onSwipe?: () => void;
}

/** Drives the 3D tilt, foil and glare by writing CSS variables straight to the card element (no React renders per frame). */
export function useTilt(cardEl: React.RefObject<HTMLElement>, sceneEl: React.RefObject<HTMLElement>, o: TiltOptions) {
  const opt = useRef(o); opt.current = o;
  const st = useRef({ x: 0, y: 0, tx: 0, ty: 0, down: false, raf: 0, t0: performance.now(), sx: 0, sy: 0, startT: 0, moved: false, holdAt: 0, holdDone: false, hold: 0, lastX: 0, gyroOn: false });

  const write = () => {
    const el = cardEl.current; if (!el) return;
    const s = st.current, m = opt.current.reduce ? Math.min(opt.current.max, 6) : opt.current.max;
    const hyp = Math.min(1, Math.hypot(s.x, s.y));
    const set = (k: string, v: string) => el.style.setProperty(k, v);
    set('--rx', (-s.y * m).toFixed(2) + 'deg'); set('--ry', (s.x * m).toFixed(2) + 'deg');
    set('--mx', ((s.x * 0.5 + 0.5) * 100).toFixed(1)); set('--my', ((s.y * 0.5 + 0.5) * 100).toFixed(1));
    set('--hyp', hyp.toFixed(3)); set('--tx', (-s.x * 2.2).toFixed(2)); set('--ty', (-s.y * 2.2).toFixed(2));
    set('--sx', (-s.x * 5).toFixed(2)); set('--sy', (-s.y * 4).toFixed(2)); set('--hold', s.hold.toFixed(3));
  };

  const loop = (now: number) => {
    const s = st.current, p = opt.current, t = (now - s.t0) / 1000;
    let gx = 0, gy = 0, source: 'pointer' | 'gyro' | 'auto' | 'idle' | 'none' = 'none';
    if (s.down) { gx = s.tx; gy = s.ty; source = 'pointer'; }
    else if (p.gyro && gyro.has && !p.reduce) { gx = clamp((gyro.g - gyro.bg) / 22); gy = clamp((gyro.b - gyro.bb) / 22); source = 'gyro'; }
    else if (p.autoplay && !p.reduce) { gx = Math.sin(t * 0.9) * 0.75; gy = Math.cos(t * 0.65) * 0.5; source = 'auto'; }
    else if (p.idle && !p.reduce) { gx = Math.sin(t * 0.5) * 0.38; gy = Math.cos(t * 0.37) * 0.26 - 0.05; source = 'idle'; }
    const k = source === 'gyro' ? 0.2 : 0.13;
    s.x += (gx - s.x) * k; s.y += (gy - s.y) * k;
    // two-second hold: visual charge begins at 0.45s, completes at 2.0s
    if (s.down && p.holdEnabled && !s.moved && !s.holdDone) {
      const held = now - s.holdAt;
      s.hold = clamp((held - 450) / 1550, 0, 1);
      if (held >= 2000) { s.holdDone = true; s.hold = 0; p.onHoldComplete?.(); }
    } else s.hold += (0 - s.hold) * 0.2;
    write();
    const settling = Math.abs(gx - s.x) > 0.002 || Math.abs(gy - s.y) > 0.002 || s.hold > 0.004;
    if (s.down || source !== 'none' && source !== 'pointer' || settling) s.raf = requestAnimationFrame(loop);
    else { s.raf = 0; }
  };
  const kick = () => { if (!st.current.raf && !document.hidden) st.current.raf = requestAnimationFrame(loop); };

  useEffect(() => {
    if (o.gyro) { gyro.refs++; startGyro(); }
    const vis = () => { if (!document.hidden) kick(); else if (st.current.raf) { cancelAnimationFrame(st.current.raf); st.current.raf = 0; } };
    document.addEventListener('visibilitychange', vis);
    kick(); write();
    return () => {
      document.removeEventListener('visibilitychange', vis);
      cancelAnimationFrame(st.current.raf); st.current.raf = 0;
      if (o.gyro) { gyro.refs--; if (gyro.refs <= 0) stopGyro(); }
    };
    // eslint-disable-next-line
  }, [o.gyro, o.idle, o.autoplay, o.reduce]);

  const norm = (e: React.PointerEvent) => {
    const r = sceneEl.current!.getBoundingClientRect();
    return { x: clamp(((e.clientX - r.left) / r.width - 0.5) * 2), y: clamp(((e.clientY - r.top) / r.height - 0.5) * 2) };
  };

  return {
    onPointerDown: (e: React.PointerEvent) => {
      const s = st.current; if (e.button > 0) return;
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      const n = norm(e); s.down = true; s.tx = n.x; s.ty = n.y; s.sx = e.clientX; s.sy = e.clientY; s.startT = performance.now(); s.holdAt = s.startT;
      s.moved = false; s.holdDone = false; s.lastX = e.clientX;
      if (opt.current.gyro && !gyro.has) requestGyroPermission();
      kick();
    },
    onPointerMove: (e: React.PointerEvent) => {
      const s = st.current; if (!s.down) { return; }
      const n = norm(e); s.tx = n.x; s.ty = n.y;
      if (Math.hypot(e.clientX - s.sx, e.clientY - s.sy) > 14) s.moved = true;
    },
    onPointerUp: (e: React.PointerEvent) => {
      const s = st.current; if (!s.down) return;
      s.down = false;
      const dt = performance.now() - s.startT, dx = e.clientX - s.sx, dy = e.clientY - s.sy;
      const wasHold = dt > 450 && !s.moved;
      if (!wasHold && !s.holdDone) {
        if (!s.moved && dt < 450) opt.current.onTap?.();
        else if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4 && dt < 600) opt.current.onSwipe?.();
      }
      kick();
    },
    onPointerCancel: () => { st.current.down = false; kick(); }
  };
}
