import { useMemo, useState } from 'react';
import { VaultEntry } from '../data/models';
import { HoloCard } from '../card/HoloCard';
import { EDITIONS } from '../editions';
import { Icon } from '../ui/Icon';
import { Portfolio } from './Portfolio';
import { StageBg } from './Stage';
import { Seg } from '../ui/ui';

export interface VaultViewProps {
  entries: VaultEntry[];
  onFav: (id: string) => void;
  onRemove: (id: string) => void;
  empty?: React.ReactNode;
  header?: React.ReactNode;
  embedded?: boolean;
}

/** Presentational Vault: used by the real Vault tab and by Showcase Mode with different data. */
export function VaultView({ entries, onFav, onRemove, empty, header, embedded }: VaultViewProps) {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'fav'>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [portfolio, setPortfolio] = useState<VaultEntry | null>(null);
  const [flip, setFlip] = useState(false);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return entries.filter((e) => (filter === 'all' || e.favourite) && (!s || [e.card.displayName, e.card.nickname, e.card.tagline, ...e.card.skills, ...e.card.interests, ...e.card.projects.map((p) => p.name)].join(' ').toLowerCase().includes(s)))
      .sort((a, b) => Number(b.favourite) - Number(a.favourite) || b.savedAt.localeCompare(a.savedAt));
  }, [entries, q, filter]);
  const open = entries.find((e) => e.card.id === openId) ?? null;
  const favCount = entries.filter((e) => e.favourite).length;

  return (
    <div className={embedded ? 'flex flex-col gap-4' : 'screen'}>
      {!embedded && <StageBg accent={open?.card.branding.accent ?? '#b48cff'} />}
      <div className="relative z-10 flex flex-col gap-4">
        {header}
        {entries.length === 0 ? empty : (
          <>
            <label className="relative block">
              <span className="sr-only">Search your collection</span>
              <span className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--mute)' }}><Icon n="search" size={18} /></span>
              <input className="input" style={{ paddingLeft: 44 }} type="search" placeholder="Search name, skill, project…" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <Seg label="Filter" value={filter} onChange={setFilter} options={[{ id: 'all', label: `All · ${entries.length}` }, { id: 'fav', label: `Favourites · ${favCount}` }]} />
            {list.length === 0 && <p className="text-center py-10" style={{ color: 'var(--mute)' }}>{filter === 'fav' && !q ? 'Star a card to pin it here.' : 'No cards match your search.'}</p>}
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 justify-items-center pt-2">
              {list.map((e, i) => (
                <div key={e.card.id} className="flex flex-col items-center gap-3 enter" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                  <div className="relative">
                    <HoloCard card={e.card} variant="mini" flipped={false} onFlip={() => { setOpenId(e.card.id); setFlip(false); }} width="min(39vw, 170px)" />
                    <button className="absolute -top-2 -right-2 iconbtn" style={{ width: 38, height: 38, background: e.favourite ? '#f4f2ea' : 'rgba(20,20,26,.85)', color: e.favourite ? '#0a0a0e' : '#fff' }} aria-label={e.favourite ? `Unfavourite ${e.card.displayName}` : `Favourite ${e.card.displayName}`} aria-pressed={e.favourite} onClick={() => onFav(e.card.id)}><Icon n="star" size={17} fill={e.favourite} /></button>
                  </div>
                  <div className="text-center"><div className="text-[14px] font-medium leading-tight">{e.card.displayName}</div><div className="micro mt-1.5">{EDITIONS[e.card.edition].name}</div></div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-[55] flex flex-col items-center" style={{ background: 'rgba(7,7,10,.92)', backdropFilter: 'blur(14px)', animation: 'fade .25s', paddingTop: 'calc(env(safe-area-inset-top) + 12px)' }} role="dialog" aria-modal="true" aria-label={`${open.card.displayName}'s card`}>
          <StageBg accent={open.card.branding.accent} />
          <div className="relative z-10 w-full flex justify-between px-4 h-11 flex-none"><span className="w-11" /><span className="micro self-center">Saved {open.savedAt.slice(0, 10)}</span><button className="iconbtn" onClick={() => setOpenId(null)} aria-label="Close"><Icon n="x" /></button></div>
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-6 min-h-0 w-full">
            <HoloCard card={open.card} idle flipped={flip} onFlip={() => setFlip((f) => !f)} onOpenPortfolio={() => setPortfolio(open)} width="min(76vw, calc(54dvh * 63 / 88), 340px)" />
            <div className="text-center"><div className="font-display text-xl font-semibold">{open.card.displayName}</div>{open.card.tagline && <div className="text-sm mt-1" style={{ color: 'var(--mute)' }}>{open.card.tagline}</div>}</div>
          </div>
          <div className="relative z-10 flex gap-3 px-5 w-full max-w-[460px]" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 22px)' }}>
            <button className="btn btn-ghost" style={{ width: 52, padding: 0 }} aria-pressed={open.favourite} aria-label={open.favourite ? 'Unfavourite' : 'Favourite'} onClick={() => onFav(open.card.id)}><Icon n="star" size={20} fill={open.favourite} /></button>
            <button className="btn btn-primary flex-1" onClick={() => setPortfolio(open)}><Icon n="eye" size={18} />Portfolio</button>
            <button className="btn btn-danger" style={{ width: 52, padding: 0 }} aria-label="Remove from vault" onClick={() => { onRemove(open.card.id); setOpenId(null); }}><Icon n="trash" size={19} /></button>
          </div>
        </div>
      )}
      {portfolio && <Portfolio card={portfolio.card} snapshot onClose={() => setPortfolio(null)} />}
    </div>
  );
}
