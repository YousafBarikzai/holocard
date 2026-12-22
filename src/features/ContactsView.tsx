import { useMemo, useState } from 'react';
import { Contact, LIMITS, normalizeCard, newId, styleFor, telHref } from '../data/models';
import { decodeCard, payloadFromText } from '../data/codec';
import { downloadVCard } from '../data/vcard';
import { ContactState, useUI } from '../data/store';
import { ProCard } from '../card/ProCard';
import { ProfilePage } from './ProfilePage';
import { Field, Icon, Seg, Sheet } from '../ui/ui';

const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

/** Used by the real collection and by the showcase, each with its own store. */
export function ContactsView({ store: s, demo }: { store: ContactState; demo?: boolean }) {
  const [q, setQ] = useState(''), [filter, setFilter] = useState('all'), [openId, setOpen] = useState<string | null>(null), [adding, setAdding] = useState(false), [cats, setCats] = useState(false);
  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return s.contacts.filter((c) => (filter === 'all' || (filter === 'fav' ? c.favourite : c.categories.includes(filter.slice(4))))).filter((c) => {
      const k = c.card, hay = [k.name, k.preferredName, k.title, k.company, k.contact.location, ...k.skills, ...k.services.map((x) => x.name), ...k.projects.map((x) => x.name), ...c.categories, ...c.notes.map((n) => n.text)].join(' ').toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [s.contacts, q, filter]);
  const open = s.contacts.find((c) => c.id === openId);
  if (open) return <Detail c={open} s={s} onBack={() => setOpen(null)} />;
  return (
    <div className="stack">
      <div className="bar"><h1 className="h1" style={{ flex: 1 }}>{demo ? 'Demo contacts' : 'Contacts'}</h1>{!demo && <button className="btn alt" onClick={() => setAdding(true)}><Icon n="plus" size={18} />Add</button>}</div>
      {s.contacts.length === 0 ? <div className="box" style={{ padding: 24 }}><h2 className="h2">No contacts yet</h2><p className="mute" style={{ marginTop: 8 }}>Open someone's HoloCard link or scan their code, then choose Save contact. You can also add a person by hand. Your notes and categories stay on this device.</p></div> : <>
        <label style={{ position: 'relative', display: 'block' }}><span className="sr-only">Search contacts and notes</span><span className="mute" style={{ position: 'absolute', left: 14, top: 14 }}><Icon n="search" size={20} /></span><input type="search" className="in" style={{ paddingLeft: 44 }} placeholder="Search people, skills or notes" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <div className="scroller" role="group" aria-label="Filter">{[['all', 'Everyone'], ['fav', 'Favourites'], ...s.categories.map((c) => ['cat:' + c, c])].map(([id, l]) => <button key={id} className="chip" aria-pressed={filter === id} onClick={() => setFilter(id)}>{l}</button>)}<button className="chip" onClick={() => setCats(true)}>Edit categories</button></div>
        {list.length === 0 && <p className="mute" style={{ padding: '24px 0' }}>Nobody matches. Try another word or category.</p>}
        <div className="box" hidden={!list.length}>{list.map((c) => (
          <div className="li" key={c.id} style={{ padding: 0, gap: 0 }}>
            <button onClick={() => setOpen(c.id)} style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0 14px 16px', background: 'none', border: 0, textAlign: 'left', cursor: 'pointer' }}>
              <span style={{ width: 92, display: 'grid', placeItems: 'center', flex: 'none' }}><ProCard card={c.card} still size={c.card.style.orientation === 'landscape' ? '92px' : '74px'} /></span>
              <span style={{ minWidth: 0 }}><span className="h3" style={{ display: 'block' }}>{c.card.name}</span><span className="small mute" style={{ display: 'block' }}>{[c.card.title, c.card.company].filter(Boolean).join(', ')}</span>{(c.categories.length > 0 || c.notes.length > 0) && <span className="small" style={{ display: 'block', color: 'var(--accent)' }}>{[...c.categories, c.notes.length ? `${c.notes.length} note${c.notes.length > 1 ? 's' : ''}` : ''].filter(Boolean).join(', ')}</span>}</span>
            </button>
            <button className="ib" style={{ margin: 8 }} aria-pressed={c.favourite} aria-label={`Favourite ${c.card.name}`} onClick={() => s.toggleFav(c.id)}><Icon n="star" fill={c.favourite} size={20} /></button>
          </div>))}</div>
      </>}
      {adding && <Add s={s} onClose={() => setAdding(false)} onDone={(id) => { setAdding(false); setOpen(id); }} />}
      {cats && <Categories s={s} onClose={() => { setCats(false); setFilter('all'); }} />}
    </div>
  );
}

function Detail({ c, s, onBack }: { c: Contact; s: ContactState; onBack: () => void }) {
  const [note, setNote] = useState(''), [cat, setCat] = useState(''), [full, setFull] = useState(false), say = useUI((x) => x.say), k = c.card;
  const del = () => { const gone = s.remove(c.id); onBack(); if (gone) say(`Removed ${k.name}`, { label: 'Undo', run: () => s.restore(gone) }); };
  return (
    <div className="stack fade" style={{ '--g': '26px' } as React.CSSProperties}>
      <div className="bar" style={{ margin: '-6px -10px -10px' }}><button className="ib" onClick={onBack} aria-label="Back to contacts"><Icon n="back" /></button><span className="sp" /><button className="ib" aria-pressed={c.favourite} aria-label="Favourite" onClick={() => s.toggleFav(c.id)}><Icon n="star" fill={c.favourite} /></button></div>
      <div style={{ display: 'grid', placeItems: 'center' }}><ProCard card={k} size={k.style.orientation === 'landscape' ? 'min(88vw, 460px)' : 'min(50dvh, 440px)'} onOpen={() => setFull(true)} /></div>
      <div><h1 className="h1">{k.name}</h1><p className="mute">{[k.title, k.company].filter(Boolean).join(', ')}</p></div>
      <div className="bar" style={{ flexWrap: 'wrap' }}>{k.contact.email && <a className="btn" href={`mailto:${k.contact.email}`}>Email</a>}{k.contact.phone && <a className="btn alt" href={telHref(k.contact.phone)}>Call</a>}<button className="btn alt" onClick={() => setFull(true)}>Full profile</button><button className="btn alt" onClick={() => downloadVCard(k)}>Save to phone</button></div>
      <section className="stack" style={{ '--g': '10px' } as React.CSSProperties}><h2 className="h2">Categories</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{s.categories.map((x) => <button key={x} className="chip" aria-pressed={c.categories.includes(x)} onClick={() => s.toggleCategory(c.id, x)}>{x}</button>)}</div>
        <form className="bar" onSubmit={(e) => { e.preventDefault(); const t = cat.trim(); if (!t) return; s.addCategory(t); if (!c.categories.includes(t)) s.toggleCategory(c.id, s.categories.find((x) => x.toLowerCase() === t.toLowerCase()) ?? t.slice(0, 24)); setCat(''); }}><input className="in" aria-label="New category" maxLength={24} placeholder="New category" value={cat} onChange={(e) => setCat(e.target.value)} /><button className="btn alt">Add</button></form>
      </section>
      <section className="stack" style={{ '--g': '10px' } as React.CSSProperties}><h2 className="h2">Meeting notes</h2><p className="small mute">Private to you. Stored on this device and never shared.</p>
        <form className="stack" style={{ '--g': '8px' } as React.CSSProperties} onSubmit={(e) => { e.preventDefault(); s.addNote(c.id, note); setNote(''); }}><textarea className="in" rows={3} aria-label="New meeting note" maxLength={LIMITS.note} placeholder="Where you met, what you agreed, when to follow up" value={note} onChange={(e) => setNote(e.target.value)} /><button className="btn alt" disabled={!note.trim()} style={{ alignSelf: 'flex-start' }}>Save note</button></form>
        {c.notes.length > 0 && <div className="box">{c.notes.map((n) => <div className="li" key={n.id} style={{ alignItems: 'flex-start' }}><div className="sp"><div className="small mute">{day(n.at)}</div><p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{n.text}</p></div><button className="ib" aria-label={`Delete note from ${day(n.at)}`} onClick={() => s.removeNote(c.id, n.id)}><Icon n="trash" size={19} /></button></div>)}</div>}
      </section>
      <p className="small mute">{c.source === 'manual' ? `Added by hand on ${day(c.savedAt)}.` : `Saved ${day(c.savedAt)}. This is a snapshot dated ${day(k.updatedAt)}, so it will not change when ${k.name} edits their profile. Open a newer link to update it.`}</p>
      <button className="btn danger" style={{ alignSelf: 'flex-start' }} onClick={del}>Remove contact</button>
      {full && <FullProfile onClose={() => setFull(false)}><ProfilePage card={k} /></FullProfile>}
    </div>
  );
}
export function FullProfile({ children, onClose, right }: { children: React.ReactNode; onClose: () => void; right?: React.ReactNode }) {
  return <div className="fade" style={{ position: 'fixed', inset: 0, zIndex: 40, overflowY: 'auto', background: 'var(--surface)' }}><div className="topbar"><button className="ib" onClick={onClose} aria-label="Back"><Icon n="back" /></button><span className="sp" />{right}</div>{children}</div>;
}
function Categories({ s, onClose }: { s: ContactState; onClose: () => void }) {
  const [t, setT] = useState('');
  return <Sheet title="Categories" onClose={onClose}><div className="stack"><div className="box">{s.categories.map((c) => <div className="li" key={c}><span className="sp h3">{c}</span><button className="ib" aria-label={`Delete category ${c}`} onClick={() => s.removeCategory(c)}><Icon n="trash" size={19} /></button></div>)}{!s.categories.length && <div className="li mute">No categories</div>}</div>
    <form className="bar" onSubmit={(e) => { e.preventDefault(); s.addCategory(t); setT(''); }}><input className="in" aria-label="New category" maxLength={24} value={t} onChange={(e) => setT(e.target.value)} placeholder="New category" /><button className="btn">Add</button></form><p className="small mute">Deleting a category keeps the contacts in it.</p></div></Sheet>;
}
function Add({ s, onClose, onDone }: { s: ContactState; onClose: () => void; onDone: (id: string) => void }) {
  const [mode, setMode] = useState<'link' | 'hand'>('link'), [link, setLink] = useState(''), [err, setErr] = useState(''), [f, setF] = useState({ name: '', title: '', company: '', email: '', phone: '' });
  const viaLink = () => { const p = payloadFromText(link), c = p && decodeCard(p); if (!c) return setErr('That is not a complete HoloCard link. Copy the whole address and try again.'); s.save(c); onDone(c.id); };
  const byHand = () => { const id = 'm_' + newId(); const c = normalizeCard({ ...f, id, shareId: id, contact: { email: f.email, phone: f.phone }, publicContact: { email: true, phone: true }, style: styleFor('minimalist') }); if (!c.name) return setErr('Enter a name.'); if (f.email && !c.contact.email) return setErr('Check the email address.'); if (f.phone && !c.contact.phone) return setErr('Check the phone number.'); s.save(c, 'manual'); onDone(id); };
  return <Sheet title="Add a contact" onClose={onClose}><form className="stack" onSubmit={(e) => { e.preventDefault(); mode === 'link' ? viaLink() : byHand(); }}>
    <Seg label="How to add" value={mode} set={(m) => { setMode(m); setErr(''); }} options={[['link', 'From a link'], ['hand', 'By hand']]} />
    {mode === 'link' ? <Field label="HoloCard link"><textarea className="in" rows={3} value={link} onChange={(e) => { setLink(e.target.value); setErr(''); }} placeholder="Paste the link you were sent" /></Field>
      : ([['name', 'Name', 'name'], ['title', 'Title', 'organization-title'], ['company', 'Company', 'organization'], ['email', 'Email', 'email'], ['phone', 'Phone', 'tel']] as const).map(([k, l]) => <Field key={k} label={l}><input className="in" type={k === 'email' ? 'email' : k === 'phone' ? 'tel' : 'text'} autoComplete="off" maxLength={80} value={f[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setErr(''); }} /></Field>)}
    {err && <p role="alert" style={{ color: 'var(--warn)' }}>{err}</p>}
    <button className="btn" formNoValidate>Save contact</button>
  </form></Sheet>;
}
