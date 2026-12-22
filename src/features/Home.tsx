import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, normalizeCard, publicView, Purpose, PURPOSE_INFO, PURPOSES, LIMITS } from '../data/models';
import { useActive, useIdentities, useUI } from '../data/store';
import { ProCard } from '../card/ProCard';
import { Field, Icon, Sheet } from '../ui/ui';
import { ShareSheet } from './Share';
import { Present } from './Present';

export function usePublic(c: Card) { return useMemo(() => publicView(normalizeCard(c)), [c]); }
export const orderFor = (c: Card, p: Purpose) => PURPOSE_INFO[p].order.map((id) => c.sections.find((s) => s.id === id)!);

export function Home() {
  const nav = useNavigate(), card = useActive()!, { cards, setActive, patch } = useIdentities();
  const arrival = useUI((s) => s.arrival), [share, setShare] = useState(false), [manage, setManage] = useState(false), [creating, setCreating] = useState(false), [back, setBack] = useState(false), [present, setPresent] = useState(false);
  const pub = usePublic(card);
  useEffect(() => setBack(false), [card.id]);
  useEffect(() => { if (arrival) { const t = setTimeout(() => useUI.setState({ arrival: false }), 2500); return () => clearTimeout(t); } }, [arrival]);
  return (
    <div className="home"><div className="wrap" style={{ width: '100%' }}>
      <h1 className="sr-only">Your cards</h1>
      <div className="scroller" role="group" aria-label="Your identities">
        {cards.map((c) => <button key={c.id} className="chip" aria-current={c.id === card.id} onClick={() => setActive(c.id)}>{c.label}</button>)}
        <button className="chip" onClick={() => setCreating(true)}><Icon n="plus" size={17} />New</button>
      </div>
      <div style={{ display: 'grid', placeItems: 'center', minHeight: 'min(58dvh, 560px)', padding: '30px 0' }} key={card.id} className={arrival ? '' : 'swap'}>
        <ProCard card={pub} flipped={back} onFlip={() => setBack((b) => !b)} enter={arrival} onOpen={() => nav('/profile')} size={card.style.orientation === 'landscape' ? 'min(90vw, 86dvh, 560px)' : card.style.orientation === 'square' ? 'min(108vw, 60dvh, 520px)' : 'min(54dvh, 140vw, 540px)'} />
      </div>
      <div className="bar" style={{ maxWidth: 460, margin: '0 auto' }}>
        <button className="btn" style={{ flex: 1 }} onClick={() => setShare(true)}>Share</button>
        <button className="btn alt" style={{ flex: 1 }} onClick={() => nav('/profile')}>View profile</button>
      </div>
      <div className="bar" style={{ justifyContent: 'center', marginTop: 8 }}>
        <button className="btn text" onClick={() => setBack((b) => !b)}>Turn over</button><button className="btn text" onClick={() => setManage(true)}>Manage card</button><button className="btn text" onClick={() => setPresent(true)}>Present</button>
      </div>
      {present && <Present card={pub} onClose={() => setPresent(false)} />}
      {share && <ShareSheet card={card} onPatch={patch} onClose={() => setShare(false)} />}
      {manage && <Manage card={card} onClose={() => setManage(false)} />}
      {creating && <NewIdentity card={card} onClose={() => setCreating(false)} />}
    </div></div>
  );
}

function PurposePick({ value, set }: { value: Purpose; set: (p: Purpose) => void }) {
  return <div className="opts" role="group" aria-label="Purpose">{PURPOSES.map((p) => <button key={p} type="button" className="opt" aria-pressed={value === p} onClick={() => set(p)}><div className="h3">{PURPOSE_INFO[p].name}</div><div className="small mute">{PURPOSE_INFO[p].blurb}</div></button>)}</div>;
}
function NewIdentity({ card, onClose }: { card: Card; onClose: () => void }) {
  const nav = useNavigate(), dup = useIdentities((s) => s.duplicate), [p, setP] = useState<Purpose>('networking'), [label, setLabel] = useState('');
  const go = () => { dup(card.id, { purpose: p, label: label.trim() || PURPOSE_INFO[p].name, sections: orderFor(card, p) }); onClose(); nav('/studio'); };
  return <Sheet title="New card" onClose={onClose}><form className="stack" onSubmit={(e) => { e.preventDefault(); go(); }}>
    <p className="mute">Starts as a copy of “{card.label}”. Change anything without affecting the original.</p>
    <PurposePick value={p} set={setP} />
    <Field label="Card name" hint="Only you see this."><input className="in" maxLength={LIMITS.label} value={label} onChange={(e) => setLabel(e.target.value)} placeholder={PURPOSE_INFO[p].name} /></Field>
    <button className="btn">Create card</button>
  </form></Sheet>;
}
function Manage({ card, onClose }: { card: Card; onClose: () => void }) {
  const { cards, patch, remove, replaceAll } = useIdentities(), say = useUI((s) => s.say);
  const del = () => { const before = cards; remove(card.id); onClose(); say(`Deleted “${card.label}”`, { label: 'Undo', run: () => replaceAll(before, card.id) }); };
  return <Sheet title="Manage card" onClose={onClose}><div className="stack">
    <Field label="Card name" hint="Only you see this."><input className="in" maxLength={LIMITS.label} value={card.label} onChange={(e) => patch({ label: e.target.value })} /></Field>
    <PurposePick value={card.purpose} set={(purpose) => patch({ purpose })} />
    <button className="btn alt" onClick={() => patch({ sections: orderFor(card, card.purpose) })}>Reorder sections for this purpose</button>
    <button className="btn danger" disabled={cards.length < 2} onClick={del}>Delete this card</button>
    {cards.length < 2 && <p className="small mute">Your only card can't be deleted here. To remove everything, use Settings.</p>}
  </div></Sheet>;
}
