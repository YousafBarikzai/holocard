import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Card, dayKey, LIMITS, normalizeCard, newId, publicView, styleFor } from '../data/models';
import { decodeCard, payloadFromText, qrUrl, shareUrl } from '../data/codec';
import { toVCard } from '../data/vcard';
import { useActive, useContacts, useIdentities, useUI } from '../data/store';
import { mailto, useCopy } from './Actions';
import { confirmed, needsReview, PublicChoices, ShareSheet } from './Share';
import { Field, Icon, Seg, Sheet, Switch } from '../ui/ui';

/** Holds the screen awake while a code is being shown, where the browser allows it. */
function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on) return;
    let lock: any, gone = false;
    const get = async () => { try { lock = await (navigator as any).wakeLock?.request('screen'); if (gone) lock?.release(); } catch { /* not allowed, for example on low battery */ } };
    const back = () => document.visibilityState === 'visible' && get();
    get(); document.addEventListener('visibilitychange', back);
    return () => { gone = true; document.removeEventListener('visibilitychange', back); lock?.release?.().catch(() => {}); };
  }, [on]);
}

export function Network() {
  const raw = useActive()!, { cards, setActive, patch } = useIdentities(), card = useMemo(() => normalizeCard(raw), [raw]), c = useMemo(() => publicView(card), [card]);
  const [mode, setMode] = useState<'profile' | 'contact'>('profile'), [svg, setSvg] = useState(''), [awake, setAwake] = useState(true), [adding, setAdding] = useState(false), [share, setShare] = useState(false);
  const review = needsReview(card), copy = useCopy();
  const qr = useMemo(() => qrUrl(card), [card]), text = mode === 'profile' ? qr.url : toVCard(card, { compact: true });
  useWakeLock(awake && !review);
  useEffect(() => { let on = true; QRCode.toString(text, { type: 'svg', margin: 4, errorCorrectionLevel: text.length < 350 ? 'M' : 'L' }).then((s) => on && setSvg(s)).catch(() => on && setSvg('')); return () => { on = false; }; }, [text]);
  const link = () => shareUrl(card);
  const send = async () => { if ('share' in navigator) { try { await navigator.share({ title: c.name, text: [c.name, c.title].filter(Boolean).join(', '), url: link() }); } catch { /* closed */ } } else copy(link(), 'Link'); };
  return (
    <div className="wrap stack" style={{ maxWidth: 520 }}>
      <h1 className="h1">Networking</h1>
      <div className="scroller" role="group" aria-label="Identity to share">{cards.map((x) => <button key={x.id} className="chip" aria-current={x.id === card.id} onClick={() => setActive(x.id)}>{x.label}</button>)}</div>
      {review ? (
        <div className="stack"><p className="mute">Before showing a code, confirm what people can see on “{card.label}”.</p><PublicChoices card={card} onPatch={patch} /><button className="btn" onClick={() => patch({ reviewed: confirmed(card) })}>Confirm and show code</button></div>
      ) : (
        <div className="stack swap" key={card.id}>
          <div style={{ textAlign: 'center' }}><h2 className="h2">{c.name}</h2><p className="mute">{[c.title, c.company].filter(Boolean).join(', ')}</p>{c.tagline && <p style={{ marginTop: 4 }}>{c.tagline}</p>}</div>
          <div className="qr" role="img" aria-label={mode === 'profile' ? `QR code that opens ${c.name}'s profile` : `QR code that adds ${c.name} to a phone's contacts`} dangerouslySetInnerHTML={{ __html: svg }} />
          <Seg label="QR code type" value={mode} set={setMode} options={[['profile', 'Profile'], ['contact', 'Phone contact']]} />
          <p className="small mute" style={{ textAlign: 'center' }}>{mode === 'profile' ? 'Scan with a phone camera. It opens a snapshot of this profile.' : 'Adds these details straight to a phone, with no internet needed.'}</p>
          <div className="box">{([['Email', c.contact.email], ['Phone', c.contact.phone], ['Website', c.contact.website], ['Location', c.contact.location]] as const).filter((r) => r[1]).map(([k, v]) => <div className="li" key={k}><div className="sp"><div className="small mute">{k}</div><div style={{ overflowWrap: 'anywhere' }}>{v}</div></div><button className="btn alt" style={{ minHeight: 44 }} aria-label={`Copy ${k.toLowerCase()}`} onClick={() => copy(v, k)}>Copy</button></div>)}
            {!c.contact.email && !c.contact.phone && !c.contact.website && !c.contact.location && <div className="li mute">No contact details are public on this card.</div>}</div>
          <div className="bar"><button className="btn" style={{ flex: 1 }} onClick={send}>Send link</button><button className="btn alt" style={{ flex: 1 }} onClick={() => copy(link(), 'Link')}>Copy link</button></div>
          {c.contact.email && <a className="btn alt" href={mailto('', `Contact details for ${c.name}`, `${c.name}\n${link()}`)}>Email my card to someone</a>}
          <button className="btn text" onClick={() => setShare(true)}>More sharing options</button>
          <div className="box"><button className="li" onClick={() => setAdding(true)}><Icon n="plus" /><span className="sp"><span className="h3">Note who you met</span><br /><span className="small mute">Save a name, a note and a follow-up date</span></span></button>
            <div className="li"><div className="sp"><div className="h3">Keep the screen on</div><div className="small mute">While this page is open</div></div><Switch label="Keep the screen on" on={awake} set={setAwake} /></div></div>
        </div>
      )}
      {share && <ShareSheet card={card} onPatch={patch} onClose={() => setShare(false)} />}
      {adding && <Met onClose={() => setAdding(false)} />}
    </div>
  );
}

function Met({ onClose }: { onClose: () => void }) {
  const store = useContacts(), say = useUI((s) => s.say);
  const [f, setF] = useState({ name: '', link: '', email: '', note: '', tag: '', due: '' }), [err, setErr] = useState('');
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setF({ ...f, [k]: e.target.value }); setErr(''); };
  const save = () => {
    let card: Card | null = null, source: 'link' | 'manual' = 'link';
    if (f.link.trim()) { const p = payloadFromText(f.link); card = p ? decodeCard(p) : null; if (!card) return setErr('That is not a complete HoloCard link.'); }
    else {
      const id = 'm_' + newId(); source = 'manual';
      card = normalizeCard({ id, shareId: id, name: f.name, contact: { email: f.email }, publicContact: { email: true }, style: styleFor('minimalist') });
      if (!card.name) return setErr('Enter a name, or paste their link.');
      if (f.email && !card.contact.email) return setErr('Check the email address.');
    }
    store.save(card, source); store.addNote(card.id, f.note); store.addTag(card.id, f.tag);
    if (!useContacts.getState().contacts.find((x) => x.id === card!.id)!.categories.includes('Event') && store.categories.includes('Event')) store.toggleCategory(card.id, 'Event');
    if (f.due) store.addFollowUp(card.id, `Follow up with ${card.name}`, f.due);
    say(`${card.name} saved to contacts`); onClose();
  };
  return <Sheet title="Note who you met" onClose={onClose}><form className="stack" onSubmit={(e) => { e.preventDefault(); save(); }}>
    <Field label="Their name"><input className="in" autoComplete="off" maxLength={LIMITS.name} value={f.name} onChange={set('name')} /></Field>
    <Field label="Their email" hint="Optional"><input className="in" type="email" autoComplete="off" value={f.email} onChange={set('email')} /></Field>
    <Field label="Or paste their HoloCard link" hint="If you paste a link, their own details are used."><input className="in" value={f.link} onChange={set('link')} /></Field>
    <Field label="Note"><textarea className="in" rows={3} maxLength={LIMITS.note} value={f.note} onChange={set('note')} placeholder="Where you met and what you discussed" /></Field>
    <Field label="Tag" hint="Optional, such as the event name"><input className="in" maxLength={LIMITS.tag} value={f.tag} onChange={set('tag')} /></Field>
    <Field label="Follow up on" hint="Optional"><input className="in" type="date" min={dayKey()} value={f.due} onChange={set('due')} /></Field>
    {err && <p role="alert" style={{ color: 'var(--warn)' }}>{err}</p>}
    <p className="small mute">Stored on this device only.</p>
    <button className="btn" formNoValidate>Save to contacts</button>
  </form></Sheet>;
}
