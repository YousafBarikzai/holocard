import { CSSProperties, useEffect, useRef, useState } from 'react';
import { CardProfile, hostOf } from '../data/models';
import { EDITIONS } from '../editions';
import { HoloCard } from '../card/HoloCard';
import { Icon } from '../ui/Icon';

/** The card expands into a personal mini-portfolio. Works for your card, a saved card or a demo card. */
export function Portfolio({ card, onClose, snapshot = false }: { card: CardProfile; onClose: () => void; snapshot?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const ac = card.branding.accent;
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
  const has = (a: unknown[]) => a.length > 0;
  return (
    <div ref={ref} className="fixed inset-0 z-[70] overflow-y-auto" style={{ background: '#08080c', animation: 'rise .5s cubic-bezier(.2,.9,.3,1)', '--ac': ac } as CSSProperties} onScroll={(e) => setScrolled((e.target as HTMLElement).scrollTop > 220)} role="dialog" aria-modal="true" aria-label={`${card.displayName}'s portfolio`}>
      <div className="absolute inset-x-0 top-0 h-[520px] pointer-events-none" style={{ background: `radial-gradient(70% 70% at 50% 0%, color-mix(in srgb, ${ac} 28%, transparent), transparent 70%)` }} />
      <div className="sticky top-0 z-20 flex items-center justify-between px-4 h-16" style={{ paddingTop: 'env(safe-area-inset-top)', background: scrolled ? 'rgba(8,8,12,.86)' : 'transparent', backdropFilter: scrolled ? 'blur(16px)' : 'none', transition: 'background .3s' }}>
        <button className="iconbtn" onClick={onClose} aria-label="Close portfolio"><Icon n="back" /></button>
        <span className="font-display font-semibold text-[15px]" style={{ opacity: scrolled ? 1 : 0, transition: 'opacity .3s' }}>{card.displayName}</span>
        <span className="w-11" />
      </div>
      <div className="relative z-10 flex flex-col items-center px-5 -mt-2" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 48px)' }}>
        <HoloCard card={card} idle width="min(54vw, 214px)" />
        <h1 className="font-display font-semibold text-[28px] leading-tight text-center mt-7">{card.displayName}</h1>
        {card.nickname && <div className="micro mt-2" style={{ color: ac }}>“{card.nickname}”</div>}
        {card.tagline && <p className="text-center text-[15px] mt-3 max-w-[340px]" style={{ color: '#b9b7c6' }}>{card.tagline}</p>}
        {has(card.links) && (
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {card.links.map((l) => <a key={l.url} href={l.url} {...ext} className="chip no-underline" style={{ color: 'inherit' }}><Icon n="link" size={15} />{l.label}</a>)}
          </div>
        )}
        <div className="w-full max-w-[520px] flex flex-col gap-9 mt-10">
          {card.bio && <Sec title="About"><p className="text-[16px] leading-[1.6]" style={{ color: '#d6d4e0' }}>{card.bio}</p></Sec>}
          {has(card.skills) && <Sec title="Skills"><div className="flex flex-wrap gap-2">{card.skills.map((s) => <span key={s} className="chip" style={{ borderColor: `color-mix(in srgb, ${ac} 45%, transparent)`, cursor: 'default' }}>{s}</span>)}</div></Sec>}
          {has(card.interests) && <Sec title="Interests"><div className="flex flex-wrap gap-2">{card.interests.map((s) => <span key={s} className="chip" style={{ cursor: 'default', color: '#b9b7c6' }}>{s}</span>)}</div></Sec>}
          {has(card.achievements) && (
            <Sec title="Highlights">
              <ol className="flex flex-col gap-4 list-none p-0 m-0">
                {card.achievements.map((a, i) => (
                  <li key={a} className="flex gap-4 items-baseline"><span className="font-mono text-xs" style={{ color: ac }}>{String(i + 1).padStart(2, '0')}</span><span className="text-[16px] leading-snug">{a}</span></li>
                ))}
              </ol>
            </Sec>
          )}
          {has(card.projects) && (
            <Sec title="Projects">
              <div className="flex flex-col gap-3">
                {card.projects.map((p) => {
                  const inner = (
                    <>
                      <div className="w-12 h-12 rounded-2xl grid place-items-center text-xl flex-none" style={{ background: `color-mix(in srgb, ${ac} 16%, transparent)`, boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${ac} 40%, transparent)` }}>{p.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-display font-semibold text-[17px]">{p.name}</div>
                        {p.description && <div className="text-[14px] mt-1 leading-snug" style={{ color: '#a8a6b6' }}>{p.description}</div>}
                        {p.url && <div className="micro mt-2.5 flex items-center gap-1.5" style={{ color: ac }}>{hostOf(p.url)}<Icon n="out" size={13} /></div>}
                      </div>
                    </>
                  );
                  const cls = 'panel flex gap-4 p-4 no-underline text-inherit';
                  return p.url ? <a key={p.id} href={p.url} {...ext} className={cls} style={{ color: 'inherit' }}>{inner}</a> : <div key={p.id} className={cls}>{inner}</div>;
                })}
              </div>
            </Sec>
          )}
          {!card.bio && !has(card.skills) && !has(card.projects) && !has(card.achievements) && <p className="text-center" style={{ color: 'var(--mute)' }}>This card has no portfolio details yet.</p>}
          <div className="micro text-center pt-2" style={{ lineHeight: 1.8 }}>HC·{card.serial}·{EDITIONS[card.edition].code}<br />{snapshot ? `Snapshot from ${card.mintedAt.slice(0, 10)} · not a live profile` : `Minted ${card.mintedAt.slice(0, 10)}`}</div>
        </div>
      </div>
    </div>
  );
}

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return <section><h2 className="micro mb-4 flex items-center gap-3"><span>{title}</span><span className="flex-1 h-px" style={{ background: 'var(--line)' }} /></h2>{children}</section>;
}
