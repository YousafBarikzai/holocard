import { CSSProperties, useEffect, useRef, useState } from 'react';
import { hostOf, Project } from '../data/models';
import { Icon } from '../ui/ui';

export const projectImages = (p: Project) => [p.image, ...p.gallery].filter(Boolean);

export function CaseStudy({ project: p, style, onClose }: { project: Project; style: CSSProperties; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), strip = useRef<HTMLDivElement>(null), [at, setAt] = useState(0), imgs = projectImages(p);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  const go = (i: number) => strip.current?.scrollTo({ left: i * strip.current.clientWidth, behavior: 'smooth' });
  const parts = [['The challenge', p.challenge], ['The approach', p.approach], ['The outcome', p.outcome]].filter((x) => x[1]);
  return (
    <dialog ref={ref} className="case" style={style} aria-label={`Case study: ${p.name}`} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); onClose(); }}>
      <div className="case-bar"><span>Case study</span><button type="button" onClick={onClose} aria-label="Close case study"><Icon n="x" /></button></div>
      <article className="case-in">
        <h2>{p.name}</h2>
        {(p.role || p.year) && <p className="case-meta">{[p.role, p.year].filter(Boolean).join(', ')}</p>}
        {p.description && <p className="case-lead">{p.description}</p>}
        {imgs.length > 0 && <figure>
          <div className="strip" ref={strip} tabIndex={0} aria-label={`${imgs.length} images`} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>{imgs.map((s, i) => <img key={i} src={s} alt={`${p.name}, image ${i + 1} of ${imgs.length}`} />)}</div>
          {imgs.length > 1 && <figcaption><button type="button" disabled={at === 0} onClick={() => go(at - 1)} aria-label="Previous image"><Icon n="back" size={20} /></button><span>{at + 1} of {imgs.length}</span><button type="button" disabled={at === imgs.length - 1} onClick={() => go(at + 1)} aria-label="Next image"><Icon n="next" size={20} /></button></figcaption>}
        </figure>}
        {parts.map(([h, t]) => <section key={h}><h3>{h}</h3><p>{t}</p></section>)}
        {p.url && <a className="cta" href={p.url} target="_blank" rel="noopener noreferrer">Visit {hostOf(p.url)}</a>}
      </article>
    </dialog>
  );
}
