import { CSSProperties, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Card, CONTACT_KEYS, hasContent, hostOf, publicView, SectionId, sectionTitle } from '../data/models';
import { qrUrl, shareUrl } from '../data/codec';
import { summaryText } from '../data/exports';
import { useReduceMotion } from '../data/store';
import { vars } from '../card/theme';
import { ProCard } from '../card/ProCard';
import { projectImages } from './CaseStudy';
import { useCopy } from './Actions';
import { Icon } from '../ui/ui';
import './present.css';

const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

function Code({ card }: { card: Card }) {
  const [svg, setSvg] = useState('');
  useEffect(() => { QRCode.toString(qrUrl(card).url, { type: 'svg', margin: 4, errorCorrectionLevel: 'L' }).then(setSvg).catch(() => setSvg('')); }, [card]);
  return <div className="pr-qr" role="img" aria-label="QR code that opens this profile" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function slidesFor(c: Card): { name: string; body: ReactNode }[] {
  const out: { name: string; body: ReactNode }[] = [{ name: 'Introduction', body: <>
    <div className="pr-card"><ProCard card={c} still size={c.style.orientation === 'landscape' ? 'min(84vw, 52vh, 620px)' : 'min(62vw, 42vh, 420px)'} /></div>
    <h2>{c.tagline || c.name}</h2><p className="pr-sub">{[c.name, c.title, c.company].filter((x) => x && x !== c.tagline).join(', ')}</p></> }];
  const has = (id: SectionId) => hasContent(c, id);
  for (const { id } of c.sections) {
    if (id === 'contact' || id === 'interests' || id === 'links' || !has(id)) continue;
    const title = sectionTitle(c, id);
    if (id === 'intro') out.push({ name: title, body: <><p className="pr-label">{title}</p><p className={c.intro.length > 260 ? 'pr-quote small' : 'pr-quote'}>{c.intro}</p></> });
    else if (id === 'projects') c.projects.forEach((p, i) => out.push({ name: p.name, body: <>
      {projectImages(p)[0] && <img className="pr-img" src={projectImages(p)[0]} alt="" />}
      <p className="pr-label">{title}, {i + 1} of {c.projects.length}</p><h2>{p.name}</h2>{(p.role || p.year) && <p className="pr-sub">{[p.role, p.year].filter(Boolean).join(', ')}</p>}
      <p className="pr-lead">{p.outcome || p.description}</p>{p.url && <p className="pr-sub">{hostOf(p.url)}</p>}</> }));
    else {
      const rows: [string, string][] = id === 'experience' ? c.experience.map((x) => [x.role || x.company, [x.role ? x.company : '', x.period].filter(Boolean).join(', ')])
        : id === 'qualifications' ? c.qualifications.map((x) => [x.name, [x.issuer, x.year].filter(Boolean).join(', ')])
        : id === 'services' ? c.services.map((x) => [x.name, x.description]) : (c as any)[id].map((x: string) => [x, '']);
      chunk(rows, id === 'skills' ? 8 : 4).forEach((part, i) => out.push({ name: title + (i ? `, continued` : ''), body: <>
        <h2>{title}</h2><ul className={id === 'skills' ? 'pr-words' : 'pr-list'}>{part.map(([a, b], j) => <li key={j} style={{ '--i': j } as CSSProperties}><b>{a}</b>{b && <span>{b}</span>}</li>)}</ul></> }));
    }
  }
  const contact = CONTACT_KEYS.filter((k) => c.contact[k]);
  out.push({ name: 'Contact', body: <><h2>Let's talk</h2><p className="pr-sub">{c.name}</p><ul className="pr-contact">{contact.map((k) => <li key={k}>{k === 'website' ? hostOf(c.contact[k]) : c.contact[k]}</li>)}</ul><Code card={c} /><p className="pr-sub">Scan to open the full profile</p></> });
  return out;
}

/** Full-screen walkthrough of the public profile. Private details are never presented. */
export function Present({ card, onClose }: { card: Card; onClose: () => void }) {
  const c = useMemo(() => publicView(card), [card]), slides = useMemo(() => slidesFor(c), [c]);
  const [i, setI] = useState(0), [auto, setAuto] = useState(false), ref = useRef<HTMLDialogElement>(null), start = useRef<number | null>(null);
  const reduce = useReduceMotion() || c.style.motion === 'still', copy = useCopy(), n = slides.length, at = Math.min(i, n - 1);
  const go = useCallback((d: number) => setI((v) => Math.max(0, Math.min(n - 1, v + d))), [n]);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); d.focus(); return () => { d.close(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }; }, []);
  useEffect(() => { if (!auto) return; if (at === n - 1) return setAuto(false); const t = setTimeout(() => go(1), 6000); return () => clearTimeout(t); }, [auto, at, n, go]);
  const full = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch(() => {});
  return (
    <dialog ref={ref} className="present" tabIndex={-1} data-still={reduce} style={vars(c.style)} aria-label={`Presentation: ${c.name}`}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'PageDown') go(1); if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(-1); }}
      onPointerDown={(e) => { start.current = (e.target as HTMLElement).closest('button') ? null : e.clientX; }}
      onPointerUp={(e) => { if (start.current === null) return; const d = e.clientX - start.current; start.current = null; if (Math.abs(d) > 45) { setAuto(false); go(d < 0 ? 1 : -1); } }}>
      <div className="pr-top">
        <div className="pr-dots" aria-hidden="true">{slides.map((_, j) => <i key={j} data-on={j <= at} />)}</div>
        <div className="pr-tools">
          <button type="button" onClick={() => copy(summaryText(c, shareUrl(c)), 'Summary')}>Copy summary</button>
          <button type="button" onClick={() => copy(shareUrl(c).replace('#/c/', '#/p/'), 'Presentation link')}>Copy link</button>
          <span style={{ flex: 1 }} />
          {'requestFullscreen' in document.documentElement && <button type="button" onClick={full}>Full screen</button>}
          <button type="button" className="pr-x" onClick={onClose} aria-label="Close presentation"><Icon n="x" /></button>
        </div>
      </div>
      <div className="pr-stage"><div className="pr-slide" key={at} aria-live="polite" aria-label={`${slides[at].name}, slide ${at + 1} of ${n}`} role="group">{slides[at].body}</div></div>
      <div className="pr-nav">
        <button type="button" onClick={() => { setAuto(false); go(-1); }} disabled={at === 0} aria-label="Previous slide"><Icon n="back" /></button>
        <button type="button" onClick={() => setAuto((a) => !a)} aria-pressed={auto}>{auto ? 'Pause' : 'Play'}</button>
        <span>{at + 1} / {n}</span>
        <button type="button" onClick={() => { setAuto(false); go(1); }} disabled={at === n - 1} aria-label="Next slide"><Icon n="next" /></button>
      </div>
    </dialog>
  );
}
