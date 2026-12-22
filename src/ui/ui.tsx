import { ReactNode, useEffect, useRef } from 'react';
import { useUI } from '../data/store';

const P: Record<string, string> = {
  card: 'M4 6h16v12H4zM7.5 14.5h5M7.5 11h3', code: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 20h6v-2', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c0-3.5 2.8-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.8c2.2.7 3.5 2.4 3.5 5.2',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', up: 'M6 14l6-6 6 6', down: 'M6 10l6 6 6-6',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.9-5.2 2.9 1-5.9-4.3-4.1 5.9-.8z', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4', check: 'M5 12.5l4.5 4.5L19 7.5', share: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7', flip: 'M4 9h13l-3-3M20 15H7l3 3'
};
export const Icon = ({ n, size = 22, fill }: { n: string; size?: number; fill?: boolean }) => <svg viewBox="0 0 24 24" width={size} height={size} fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>;

/** Native dialog: focus trapping, Escape and background inertness come from the browser. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet-in"><div className="bar" style={{ marginBottom: 16 }}><h2 className="h2 sp" style={{ flex: 1 }}>{title}</h2><button className="ib" onClick={onClose} aria-label="Close"><Icon n="x" /></button></div>{children}</div>
    </dialog>
  );
}
export const Switch = ({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) => <button type="button" role="switch" aria-checked={on} aria-label={label} className="sw" onClick={() => set(!on)} />;
export const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => <label className="fld">{label}{children}{hint && <span className="small mute" style={{ fontWeight: 400 }}>{hint}</span>}</label>;
export function Seg<T extends string>({ value, options, set, label }: { value: T; options: readonly (readonly [T, string])[]; set: (v: T) => void; label: string }) {
  return <div className="seg" role="group" aria-label={label}>{options.map(([id, l]) => <button type="button" key={id} aria-pressed={value === id} onClick={() => set(id)}>{l}</button>)}</div>;
}
export function ToastHost() {
  const t = useUI((s) => s.toast), dismiss = useUI((s) => s.dismiss), ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current as any; if (!el) return; el.setAttribute('popover', 'manual');
    if (!t) { try { el.hidePopover?.(); } catch { /* closed */ } return; }
    try { el.hidePopover?.(); } catch { /* closed */ } el.showPopover?.(); // re-enter the top layer, above any open sheet
    const id = setTimeout(dismiss, t.action ? 6000 : 3200); return () => clearTimeout(id);
  }, [t, dismiss]);
  return <div ref={ref} className="toast" role="status">{t && <><span>{t.text}</span>{t.action && <button onClick={() => { t.action!.run(); dismiss(); }}>{t.action.label}</button>}</>}</div>;
}
