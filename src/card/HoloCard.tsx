import { CSSProperties, forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { CardProfile, initials } from '../data/models';
import { EDITIONS } from '../editions';
import { useReduceMotion, useSettings } from '../data/store';
import { Emblem } from './Emblem';
import { useTilt } from './useTilt';
import './card.css';

export interface HoloCardProps {
  card: CardProfile;
  flipped?: boolean;
  onFlip?: () => void;
  variant?: 'hero' | 'mini';
  width?: string;            // any CSS length, becomes --cw
  idle?: boolean;
  autoplay?: boolean;
  secret?: boolean;          // enable the two-second hold
  onSecret?: () => void;
  onOpenPortfolio?: () => void;
  interactive?: boolean;
  className?: string;
  style?: CSSProperties;
}

const fmtDate = (iso: string) => iso.slice(0, 10).replace(/-/g, '·');
const nameSize = (n: string) => (n.length <= 12 ? 9.4 : n.length <= 18 ? 7.4 : n.length <= 26 ? 5.8 : 4.8);

export const HoloCard = forwardRef<HTMLDivElement, HoloCardProps>(function HoloCard(
  { card, flipped, onFlip, variant = 'hero', width, idle = false, autoplay = false, secret = false, onSecret, onOpenPortfolio, interactive = true, className = '', style }, ref
) {
  const cardEl = useRef<HTMLDivElement>(null);
  const sceneEl = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => cardEl.current as HTMLDivElement);
  const reduce = useReduceMotion();
  const gyro = useSettings((s) => s.gyro) && variant === 'hero';
  const [inner, setInner] = useState(false);
  const isFlipped = flipped ?? inner;
  const flip = () => { (navigator as any).vibrate?.(8); if (flipped === undefined) setInner((v) => !v); onFlip?.(); };
  const [lift, setLift] = useState(0);
  useEffect(() => { setLift((n) => n + 1); }, [isFlipped]);

  // edition change feedback
  const prevEd = useRef(card.edition);
  const [switching, setSwitching] = useState(false);
  useEffect(() => {
    if (prevEd.current !== card.edition) { prevEd.current = card.edition; setSwitching(true); const t = setTimeout(() => setSwitching(false), 800); return () => clearTimeout(t); }
  }, [card.edition]);

  const handlers = useTilt(cardEl, sceneEl, {
    max: variant === 'mini' ? 16 : 14, idle: idle && variant === 'hero', gyro, autoplay, reduce, holdEnabled: secret,
    onHoldComplete: () => { (navigator as any).vibrate?.([30, 40, 60]); onSecret?.(); }, onTap: flip, onSwipe: flip
  });
  const wrapped = interactive ? {
    ...handlers,
    onPointerDown: (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest('button,a')) return; handlers.onPointerDown(e); },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault()
  } : {};

  const ed = EDITIONS[card.edition];
  const b = card.branding;
  const mono = b.monogram || initials(card.displayName) || '◆';
  const fx = b.effect === 'none' ? 0.25 : b.effect === 'subtle' ? 0.6 : 1;
  const vars = useMemo(() => ({ '--accent': b.accent, '--fx': fx, ...(ed.pattern ? { '--pattern': `url("${ed.pattern}")` } : {}) } as CSSProperties), [b.accent, fx, ed.pattern]);
  const sceneStyle = { ...(width ? { '--cw': width } : {}), ...style } as CSSProperties;

  const Avatar = (
    <div className="f-avatar">
      <div className="ring" />
      <div className="disc">
        {card.avatar.type === 'photo' && card.avatar.value ? <img src={card.avatar.value} alt="" draggable={false} />
          : card.avatar.type === 'emoji' && card.avatar.value ? <span className="f-emoji">{card.avatar.value}</span>
          : <span className="f-mono">{mono}</span>}
      </div>
    </div>
  );

  const Layers = (
    <>
      <div className="hc-material" />
      <div className="hc-ambient"><i className="a1" /><i className="a2" /><i className="a3" /></div>
      <div className="hc-pattern" />
    </>
  );
  const Fx = (
    <>
      <div className="hc-grating" /><div className="hc-foil" /><div className="hc-glare" /><div className="hc-grain" /><div className="hc-sweep" /><div className="hc-flash" /><div className="hc-rim" />
    </>
  );

  return (
    <div
      ref={sceneEl}
      className={`hc-scene ${variant === 'mini' ? 'is-mini' : ''} ${interactive ? '' : 'is-static'} ${className}`}
      style={sceneStyle}
      role={interactive ? 'group' : 'img'} aria-roledescription={interactive ? 'flippable holographic card' : undefined} tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `${card.displayName || 'Your'} HoloCard, ${ed.name} edition. ${isFlipped ? 'Showing the back.' : 'Showing the front.'} Press Enter or Space to flip.` : `${card.displayName || 'Your'} HoloCard, ${ed.name} edition`}
      onKeyDown={(e) => { if (interactive && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(); } }}
      {...wrapped}
    >
      <div className={`hc-lift ${lift > 1 ? 'is-lifting' : ''}`} key={`l${lift}`}>
        <div ref={cardEl} className={`hc-card ${switching ? 'is-switching' : ''}`} data-edition={card.edition} data-flipped={isFlipped} style={vars}>
          <div className="hc-shadow" />
          <div className="hc-flipper">
            {/* FRONT */}
            <div className="hc-face hc-front" aria-hidden={isFlipped}>
              {Layers}
              <div className="f-wm"><Emblem id={b.emblem} stroke={1.2} /></div>
              <div className="f-corner c1" /><div className="f-corner c2" /><div className="f-corner c3" /><div className="f-corner c4" />
              <div className="f-top">
                <span className="f-mark"><Emblem id="prism" stroke={5} />HoloCard</span>
                <span>{ed.name}</span>
              </div>
              {Avatar}
              <div className="f-id">
                <div className="f-name" style={{ fontSize: `calc(var(--u) * ${nameSize(card.displayName)})` }}>{card.displayName || 'Your Name'}</div>
                {card.nickname && <div className="f-nick">“{card.nickname}”</div>}
                {card.tagline && <div className="f-tag">{card.tagline}</div>}
              </div>
              <div className="f-ticks" />
              <div className="f-foot">
                <div className="f-meta">
                  <span>HC·{card.serial}·{ed.code}</span>
                  <span>Minted {fmtDate(card.mintedAt)}</span>
                </div>
                {b.signature && <div className="f-sig">{b.signature}</div>}
              </div>
              <div className="hc-vortex" />
              {Fx}
            </div>
            {/* BACK */}
            <div className="hc-face hc-back" aria-hidden={!isFlipped}>
              {Layers}
              <div className="b-wrap">
                <div className="b-head">
                  <div className="b-av">{card.avatar.type === 'photo' && card.avatar.value ? <img src={card.avatar.value} alt="" draggable={false} /> : card.avatar.type === 'emoji' && card.avatar.value ? card.avatar.value : mono}</div>
                  <div className="b-who"><b>{card.displayName || 'Your Name'}</b>{card.nickname && <em>“{card.nickname}”</em>}</div>
                  <span className="b-code">{ed.code}</span>
                </div>
                {card.bio && <p className="b-bio">{card.bio}</p>}
                {card.skills.length > 0 && <div className="b-sec"><label>Skills</label><div className="chips">{card.skills.slice(0, 5).map((s) => <span key={s}>{s}</span>)}</div></div>}
                {card.interests.length > 0 && <div className="b-sec"><label>Interests</label><div className="chips ghost">{card.interests.slice(0, 4).map((s) => <span key={s}>{s}</span>)}</div></div>}
                {card.projects.length > 0 && (
                  <div className="b-sec"><label>Projects</label>
                    <ul className="b-proj">{card.projects.slice(0, 3).map((p) => <li key={p.id}><i>{p.icon}</i><span>{p.name}</span></li>)}</ul>
                  </div>
                )}
                {!card.bio && !card.skills.length && !card.projects.length && <p className="b-empty">Add a bio, skills and projects in Studio to fill this side.</p>}
                <div className="b-foot">
                  {onOpenPortfolio && <button type="button" className="b-open" onClick={(e) => { e.stopPropagation(); onOpenPortfolio(); }}>Open portfolio<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M8 7h9v9" /></svg></button>}
                </div>
              </div>
              {Fx}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
