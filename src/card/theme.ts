import { CSSProperties } from 'react';
import { FontId, Style, TemplateId, TEMPLATE_INFO } from '../data/models';

type RGB = [number, number, number];
const rgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const toHex = (c: RGB) => '#' + c.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
const lum = (h: string) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * t) as RGB); };
const DARK = '#15181B', LIGHT = '#FBFBF9';
export const inkOn = (bg: string) => (contrast(DARK, bg) >= contrast(LIGHT, bg) ? DARK : LIGHT);
/** Any brand colour stays legible: nudge it toward the ink until it passes. */
export const ensure = (c: string, bg: string, min = 4.5) => { let out = c; for (let i = 1; contrast(out, bg) < min && i <= 20; i++) out = mix(c, inkOn(bg), i / 20); return out; };

const PAPER: Record<TemplateId, [string, string]> = { executive: ['#F6F6F3', '#191D22'], creative: ['#F7F1EF', '#211C1D'], technology: ['#F1F4F6', '#171C22'], entrepreneur: ['#FFFFFF', '#141B18'], minimalist: ['#FFFFFF', '#1A1B1D'] };
export const FONT_STACK: Record<Exclude<FontId, 'template'>, { name: string; display: string; body: string; weight: number; track: string; w: number; stretch: string }> = {
  serif: { name: 'Classic serif', display: "'Newsreader',Georgia,serif", body: "'Instrument Sans',system-ui,sans-serif", weight: 400, track: '-.018em', w: 0.48, stretch: 'normal' },
  sans: { name: 'Modern sans', display: "'Instrument Sans',system-ui,sans-serif", body: "'Instrument Sans',system-ui,sans-serif", weight: 500, track: '-.02em', w: 0.54, stretch: 'normal' },
  expressive: { name: 'Expressive', display: "'Bricolage',system-ui,sans-serif", body: "'Instrument Sans',system-ui,sans-serif", weight: 700, track: '-.035em', w: 0.55, stretch: 'normal' },
  technical: { name: 'Technical', display: "'Space Grotesk',system-ui,sans-serif", body: "'Space Grotesk',system-ui,sans-serif", weight: 500, track: '-.03em', w: 0.57, stretch: 'normal' },
  grotesk: { name: 'Strong grotesk', display: "'Archivo',system-ui,sans-serif", body: "'Archivo',system-ui,sans-serif", weight: 700, track: '-.02em', w: 0.66, stretch: '115%' }
};
export const fontOf = (s: Style) => FONT_STACK[s.font === 'template' ? TEMPLATE_INFO[s.template].font : s.font];

export function palette(s: Style) {
  const [light, dark] = PAPER[s.template];
  const bg = s.tone === 'brand' ? s.primary : s.tone === 'dark' ? dark : light, ink = inkOn(bg);
  const accent = ensure(s.tone === 'brand' ? s.secondary : s.primary, bg);
  const btn = s.tone === 'brand' ? ink : ensure(s.primary, bg, 3);
  return { bg, ink, mute: ensure(mix(ink, bg, 0.34), bg, 4.6), line: mix(ink, bg, 0.82), soft: mix(ink, bg, 0.94), accent, primary: s.primary, onPrimary: inkOn(s.primary), secondary: s.secondary, onSecondary: inkOn(s.secondary), btn, onBtn: inkOn(btn), btnSoft: mix(btn, bg, 0.86), btnText: ensure(btn, mix(btn, bg, 0.86)) };
}
/** The page keeps a calm reading surface: brand-toned cards get a light page with a brand header. */
export const pageStyle = (s: Style): Style => (s.tone === 'brand' ? { ...s, tone: 'light' } : s);

export function vars(s: Style): CSSProperties {
  const p = palette(s), f = fontOf(s);
  return { '--c-bg': p.bg, '--c-ink': p.ink, '--c-mute': p.mute, '--c-line': p.line, '--c-soft': p.soft, '--c-accent': p.accent, '--c-primary': p.primary, '--c-on-primary': p.onPrimary, '--c-secondary': p.secondary, '--c-on-secondary': p.onSecondary,
    '--c-btn': p.btn, '--c-on-btn': p.onBtn, '--c-btn-soft': p.btnSoft, '--c-btn-text': p.btnText, '--f-display': f.display, '--f-body': f.body, '--f-weight': f.weight, '--f-track': f.track, '--f-stretch': f.stretch } as CSSProperties;
}
/** Break a name into the two most balanced lines. */
export function twoLines(name: string): string[] {
  const w = name.split(' '); if (w.length < 2) return [name];
  let best = [name], score = Infinity;
  for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < score) { score = m; best = [a, b]; } }
  return best;
}
export const fit = (lines: string[], avail: number, max: number, charW: number) => Math.min(max, avail / (Math.max(1, ...lines.map((l) => l.length)) * charW));
