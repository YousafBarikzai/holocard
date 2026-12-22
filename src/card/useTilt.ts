import { PointerEvent as RPE, RefObject, useEffect, useRef } from 'react';

const clamp = (v: number) => Math.max(-1, Math.min(1, v));
/* One device-orientation listener, shared by every card on screen. */
const gyro = { x: 0, y: 0, bg: NaN, bb: 0, subs: new Set<() => void>() };
function onOri(e: DeviceOrientationEvent) {
  if (e.gamma == null || e.beta == null) return;
  if (Number.isNaN(gyro.bg)) { gyro.bg = e.gamma; gyro.bb = e.beta; }
  gyro.bg += (e.gamma - gyro.bg) * 0.012; gyro.bb += (e.beta - gyro.bb) * 0.012; // resting pose follows the hand
  const x = clamp((e.gamma - gyro.bg) / 28), y = clamp((e.beta - gyro.bb) / 28);
  if (Math.abs(x - gyro.x) + Math.abs(y - gyro.y) > 0.004) { gyro.x = x; gyro.y = y; gyro.subs.forEach((f) => f()); }
}
export async function allowGyro(): Promise<boolean> {
  const D = (window as any).DeviceOrientationEvent;
  if (typeof D?.requestPermission !== 'function') return true;
  try { return (await D.requestPermission()) === 'granted'; } catch { return false; }
}

/** Understated depth. Writes CSS variables directly and only runs while something is moving. */
export function useTilt(el: RefObject<HTMLElement>, o: { max: number; gyro: boolean; onTap?: () => void }) {
  const opt = useRef(o); opt.current = o;
  const s = useRef({ x: 0, y: 0, px: 0, py: 0, over: false, raf: 0, sx: 0, sy: 0, moved: false, down: false });
  const frame = () => {
    const c = s.current, g = !c.over && opt.current.gyro, tx = c.over ? c.px : g ? gyro.x : 0, ty = c.over ? c.py : g ? gyro.y : 0;
    c.x += (tx - c.x) * 0.12; c.y += (ty - c.y) * 0.12;
    const n = el.current, m = opt.current.max;
    if (n) { n.style.setProperty('--rx', (-c.y * m).toFixed(2) + 'deg'); n.style.setProperty('--ry', (c.x * m).toFixed(2) + 'deg'); n.style.setProperty('--lx', (50 + c.x * 45).toFixed(1) + '%'); n.style.setProperty('--ly', (40 + c.y * 45).toFixed(1) + '%'); n.style.setProperty('--lift', Math.min(1, Math.hypot(c.x, c.y)).toFixed(2)); }
    c.raf = Math.abs(tx - c.x) + Math.abs(ty - c.y) > 0.003 ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (opt.current.max && !s.current.raf) s.current.raf = requestAnimationFrame(frame); };
  useEffect(() => {
    if (!o.gyro || !o.max) return;
    if (!gyro.subs.size) { gyro.bg = NaN; window.addEventListener('deviceorientation', onOri); }
    gyro.subs.add(kick);
    return () => { gyro.subs.delete(kick); if (!gyro.subs.size) window.removeEventListener('deviceorientation', onOri); };
    // eslint-disable-next-line
  }, [o.gyro, o.max]);
  useEffect(() => () => { cancelAnimationFrame(s.current.raf); s.current.raf = 0; }, []);
  const at = (e: RPE) => { const r = e.currentTarget.getBoundingClientRect(); s.current.px = clamp(((e.clientX - r.left) / r.width - 0.5) * 2); s.current.py = clamp(((e.clientY - r.top) / r.height - 0.5) * 2); };
  const leave = () => { s.current.over = false; s.current.down = false; kick(); };
  return {
    onPointerDown: (e: RPE) => { const c = s.current; c.down = true; c.moved = false; c.sx = e.clientX; c.sy = e.clientY; c.over = true; at(e); kick(); },
    onPointerMove: (e: RPE) => { const c = s.current; if (e.pointerType !== 'mouse' && !c.down) return; c.over = true; at(e); if (Math.hypot(e.clientX - c.sx, e.clientY - c.sy) > 10) c.moved = true; kick(); },
    onPointerUp: (e: RPE) => { const c = s.current; const tap = c.down && !c.moved && !(e.target as HTMLElement).closest('a,button'); c.down = false; if (e.pointerType !== 'mouse') leave(); if (tap) opt.current.onTap?.(); },
    onPointerLeave: leave, onPointerCancel: leave
  };
}
