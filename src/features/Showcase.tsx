import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { create } from 'zustand';
import { Card } from '../data/models';
import { decodeCard, encodeCard } from '../data/codec';
import { contactActions, ContactState, useReduceMotion, useUI } from '../data/store';
import { SAMPLES } from '../data/samples';
import { ProCard } from '../card/ProCard';
import { ContactsView } from './ContactsView';
import { ProfilePage } from './ProfilePage';
import { ShareSheet } from './Share';
import { StudioEditor } from './Studio';
import { Present } from './Present';
import { Icon } from '../ui/ui';

const seed = () => { const as = (i: number, o: object) => ({ id: 'r_' + SAMPLES[i].card.shareId, card: decodeCard(encodeCard(SAMPLES[i].card))!, savedAt: '2026-11-12T10:00:00Z', favourite: false, categories: [] as string[], tags: [] as string[], notes: [] as any[], followUps: [] as any[], history: [] as any[], source: 'link' as const, ...o });
  return { contacts: [as(0, { favourite: true, categories: ['Client'], tags: ['infrastructure', 'board'], followUps: [{ id: 'f1', text: 'Send the one-page summary', due: '2026-12-07', done: '' }], notes: [{ id: 'n1', at: '2026-11-12T10:00:00Z', text: 'Met after the infrastructure panel. Wants a one-page summary before the board on the 9th.' }] }), as(2, { categories: ['Prospect'], notes: [{ id: 'n2', at: '2026-11-20T15:30:00Z', text: 'Looking for someone to redo the website in spring. Follow up in January.' }] }), as(4, { categories: ['Partner'] })], categories: ['Client', 'Prospect', 'Partner', 'Event'] }; };
/** In memory only: nothing here is persisted or mixed with real cards and contacts. */
export const useDemo = create<ContactState>()((set, get) => ({ ...seed(), ...contactActions(set, get) }));
export const seedDemo = () => useDemo.setState(seed());

export function Showcase() {
  const nav = useNavigate(), demo = useDemo(), say = useUI((s) => s.say), reduce = useReduceMotion();
  const [cards, setCards] = useState<Card[]>(() => SAMPLES.map((s) => s.card)), [i, setI] = useState<number | null>(null), [mode, setMode] = useState<'profile' | 'studio' | 'contacts'>('profile'), [share, setShare] = useState(false), [present, setPresent] = useState(false);
  const c = i === null ? null : cards[i];
  const edit = (p: Partial<Card>) => setCards((l) => l.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const editStyle = (p: object) => setCards((l) => l.map((x, j) => (j === i ? { ...x, style: { ...x.style, ...p } } : x)));
  const pub = useMemo(() => c && decodeCard(encodeCard(c)), [c]);
  const back = () => (mode === 'studio' ? setMode('profile') : mode === 'contacts' ? (setMode('profile'), setI(null)) : c ? setI(null) : (setCards(SAMPLES.map((s) => s.card)), useDemo.setState(seed()), nav(-1)));
  return <div className="app"><div className="topbar"><button className="ib" aria-label="Back" onClick={back}><Icon n="back" /></button><span className="small" style={{ fontWeight: 600 }}>Showcase, fictional examples</span><span className="sp" />{!c && mode !== 'contacts' && <button className="btn text" onClick={() => setMode('contacts')}>Demo contacts</button>}</div>
    {mode === 'contacts' ? <div className="main"><div className="wrap"><ContactsView store={demo} demo /></div></div>
      : c && mode === 'studio' ? <div className="main"><StudioEditor demo card={c} patch={edit} patchStyle={editStyle} dock={<div className="dock"><button className="btn" onClick={() => setMode('profile')}>See the result</button></div>} /></div>
      : c && pub ? <div className="main" key={i}><ProfilePage card={pub} enter onPresent={() => setPresent(true)} /><div className="dock"><button className="btn" onClick={() => setShare(true)}>Share</button><button className="btn alt" onClick={() => setMode('studio')}>Customise</button><button className="btn alt" onClick={() => { demo.save(pub); say('Saved to demo contacts', { label: 'View', run: () => setMode('contacts') }); }}>Save</button></div></div>
      : <div className="main"><div className="wrap wide"><div style={{ maxWidth: 600, marginBottom: 40 }} className="stack"><h1 className="h1">Five professionals, one tool</h1><p className="mute">Open any card to see the profile behind it. You can redesign it, scan its code and save the contact. Nothing here touches your own cards.</p><button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => nav('/showcase/tour')}>Take the guided tour</button></div>
        <div className="show-grid">{cards.map((k, j) => <div key={k.id} className={reduce ? '' : 'fade'} style={{ textAlign: 'center' }}><ProCard card={k} size={k.style.orientation === 'landscape' ? 'min(88vw, 470px)' : 'min(112vw, 480px)'} onOpen={() => { setI(j); setMode('profile'); }} /><div className="bar" style={{ marginTop: 14 }}><span className="mute">{SAMPLES[j].role}</span><span className="sp" /><button className="btn text" aria-label={`Open ${k.name}'s profile`} onClick={() => { setI(j); setMode('profile'); }}>Open profile</button></div></div>)}</div>
        <div className="stack" style={{ alignItems: 'center', marginTop: 48 }}><button className="btn" onClick={() => nav('/')}>Make your own</button></div></div></div>}
    {present && pub && <Present card={pub} onClose={() => setPresent(false)} />}
    {share && c && <ShareSheet card={c} onClose={() => setShare(false)} />}
  </div>;
}
