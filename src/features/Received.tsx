import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { decodeCard } from '../data/codec';
import { useMe, useVault } from '../data/store';
import { useUI } from '../data/ui-store';
import { EDITIONS } from '../editions';
import { HoloCard } from '../card/HoloCard';
import { StageBg } from './Stage';
import { Portfolio } from './Portfolio';
import { Icon } from '../ui/Icon';

export function Received() {
  const { payload = '' } = useParams();
  const nav = useNavigate();
  const card = useMemo(() => decodeCard(payload), [payload]);
  const entries = useVault((s) => s.entries), add = useVault((s) => s.add);
  const hasMine = !!useMe((s) => s.card);
  const say = useUI((s) => s.say);
  const [flipped, setFlipped] = useState(false);
  const [open, setOpen] = useState(false);
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setTimeout(() => el.current?.classList.add('is-sweeping'), 650); return () => clearTimeout(t); }, []);

  if (!card) {
    return (
      <div className="screen flex flex-col items-center justify-center text-center gap-4">
        <StageBg accent="#ff7a7a" />
        <div className="relative z-10 flex flex-col items-center gap-4 max-w-[320px]">
          <div className="w-14 h-14 rounded-full grid place-items-center" style={{ background: 'rgba(255,120,120,.12)', color: '#ff9a9a' }}><Icon n="x" size={26} /></div>
          <h1 className="font-display text-2xl font-semibold">This card couldn't be opened</h1>
          <p style={{ color: 'var(--mute)' }}>The link looks incomplete or damaged. Ask the sender to share it again, and make sure the whole link was copied.</p>
          <button className="btn btn-primary" onClick={() => nav(hasMine ? '/' : '/mint', { replace: true })}>{hasMine ? 'Back to my card' : 'Make my own card'}</button>
        </div>
      </div>
    );
  }
  const saved = entries.find((e) => e.card.id === card.id);
  const save = () => { const r = add(card, 'link'); say(r === 'added' ? 'Saved to your Vault' : 'Snapshot updated in your Vault'); };

  return (
    <div className="screen flex flex-col items-center" style={{ paddingBottom: 28 }}>
      <StageBg accent={card.branding.accent} />
      <div className="relative z-10 w-full flex items-center justify-between h-11 flex-none">
        <span className="wordmark">HoloCard</span>
        <span className="micro">Shared with you</span>
      </div>
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-6 w-full min-h-0 enter">
        <HoloCard ref={el} card={card} idle flipped={flipped} onFlip={() => setFlipped((f) => !f)} onOpenPortfolio={() => setOpen(true)} width="min(76vw, calc(52dvh * 63 / 88), 340px)" />
        <div className="text-center">
          <div className="font-display text-xl font-semibold">{card.displayName}</div>
          <div className="micro mt-2">{EDITIONS[card.edition].name} edition · snapshot {card.mintedAt.slice(0, 10)}</div>
        </div>
      </div>
      <div className="relative z-10 w-full max-w-[420px] flex flex-col gap-3 flex-none">
        {saved
          ? <button className="btn btn-ghost w-full" onClick={() => nav('/vault')}><Icon n="check" size={18} />In your Vault · open</button>
          : <button className="btn btn-primary w-full" onClick={save}><Icon n="plus" size={18} />Add to my Vault</button>}
        <div className="flex gap-3">
          <button className="btn btn-ghost flex-1" onClick={() => setOpen(true)}><Icon n="eye" size={18} />Portfolio</button>
          <button className="btn btn-ghost flex-1" onClick={() => nav(hasMine ? '/' : '/mint', { replace: true })}>{hasMine ? 'My card' : 'Make mine'}</button>
        </div>
        <p className="text-center text-xs leading-relaxed" style={{ color: 'var(--mute)' }}>This is a snapshot sent in the link, not a live profile. It is only saved if you tap Add.</p>
      </div>
      {open && <Portfolio card={card} snapshot onClose={() => setOpen(false)} />}
    </div>
  );
}
