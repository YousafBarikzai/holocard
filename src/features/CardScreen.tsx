import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMe, useSettings } from '../data/store';
import { useUI } from '../data/ui-store';
import { HoloCard } from '../card/HoloCard';
import { StageBg } from './Stage';
import { ShareSheet } from './ShareSheet';
import { Icon } from '../ui/Icon';

export function CardScreen() {
  const nav = useNavigate();
  const card = useMe((s) => s.card)!;
  const prefs = useMe((s) => s.prefs), setPrefs = useMe((s) => s.setPrefs), patch = useMe((s) => s.patch);
  const unlocked = useSettings((s) => s.unlocked), unlock = useSettings((s) => s.unlock);
  const showUnlock = useUI((s) => s.showUnlock), say = useUI((s) => s.say);
  const [share, setShare] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [hint, setHint] = useState(true);
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setTimeout(() => setHint(false), 7000); return () => clearTimeout(t); }, []);
  const secretOpen = !unlocked.includes('singularity');

  const onSecret = () => {
    const r = el.current?.getBoundingClientRect();
    showUnlock(card, () => { unlock('singularity'); patch({ edition: 'singularity' }); say('Singularity is now in your Studio'); }, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
  };

  return (
    <div className="screen flex flex-col items-center" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 100px)' }}>
      <StageBg accent={card.branding.accent} />
      <div className="relative z-10 w-full flex items-center justify-between h-11 flex-none">
        <span className="wordmark">HoloCard</span>
        <button className="btn btn-quiet" style={{ minHeight: 40 }} onClick={() => setFlipped((f) => !f)} aria-label="Flip card"><Icon n="flip" size={18} /></button>
      </div>
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full gap-7 min-h-0">
        <HoloCard ref={el} card={card} idle secret={secretOpen} onSecret={onSecret} flipped={flipped} onFlip={() => setFlipped((f) => !f)} onOpenPortfolio={() => nav('/portfolio')} width="min(80vw, calc(58dvh * 63 / 88), 360px)" />
        <div className="micro text-center transition-opacity duration-1000" style={{ opacity: hint ? 0.85 : 0 }} aria-hidden={!hint}>Tilt your phone or drag · tap to flip</div>
      </div>
      <div className="relative z-10 flex items-center justify-center gap-3 w-full flex-none">
        <button className="btn btn-primary flex-1 max-w-[190px]" onClick={() => setShare(true)}><Icon n="share" size={18} />Share</button>
        <button className="btn btn-ghost flex-1 max-w-[190px]" onClick={() => nav('/portfolio')}><Icon n="eye" size={18} />Portfolio</button>
      </div>
      <ShareSheet open={share} onClose={() => setShare(false)} card={card} prefs={prefs} onPrefs={setPrefs} />
    </div>
  );
}
