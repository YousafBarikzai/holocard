import { ReactNode, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Icon } from './Icon';
import { useUI } from '../data/ui-store';

export function Sheet({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <>
      <div className="sheet-back" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label}>
        <div className="grab" />
        {children}
      </div>
    </>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => onChange(!checked)} />;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="tablist" aria-label={label}>
      {options.map((o) => <button key={o.id} role="tab" aria-selected={value === o.id} onClick={() => onChange(o.id)}>{o.label}</button>)}
    </div>
  );
}

export function TabBar() {
  const tabs = [['/', 'card', 'Card'], ['/studio', 'studio', 'Studio'], ['/vault', 'vault', 'Vault'], ['/me', 'user', 'You']] as const;
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map(([to, icon, label]) => (
        <NavLink key={to} to={to} end={to === '/'}>
          <Icon n={icon} />{label}
        </NavLink>
      ))}
    </nav>
  );
}

export function ToastHost() {
  const t = useUI((s) => s.toast), dismiss = useUI((s) => s.dismissToast);
  useEffect(() => { if (!t) return; const id = setTimeout(dismiss, t.action ? 5200 : 2600); return () => clearTimeout(id); }, [t, dismiss]);
  if (!t) return null;
  return (
    <div className="toast" role="status" key={t.id}>
      <span>{t.text}</span>
      {t.action && <button onClick={() => { t.action!.run(); dismiss(); }}>{t.action.label}</button>}
    </div>
  );
}

export function TopBar({ title, onBack, right }: { title?: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between h-12 mb-2">
      {onBack ? <button className="iconbtn" onClick={onBack} aria-label="Back"><Icon n="back" /></button> : <span className="wordmark">HoloCard</span>}
      {title && <span className="micro">{title}</span>}
      <div className="min-w-[44px] flex justify-end">{right}</div>
    </div>
  );
}
