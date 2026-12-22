import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useActive, useContacts, useIdentities, useSettings, useUI } from '../data/store';
import { decodeCard } from '../data/codec';
import { canInstall, downloadExport, importData, onInstallChange, promptInstall, resetAll } from '../data/backup';
import { allowGyro } from '../card/useTilt';
import { ProfilePage } from './ProfilePage';
import { ContactsView } from './ContactsView';
import { usePublic } from './Home';
import { ShareSheet } from './Share';
import { Present } from './Present';
import { Icon, Seg, Sheet, Switch } from '../ui/ui';

export const Contacts = () => <div className="wrap"><ContactsView store={useContacts()} /></div>;

export function MyProfile() {
  const card = useActive()!, pub = usePublic(card), nav = useNavigate(), patch = useIdentities((s) => s.patch), [share, setShare] = useState(false), [present, setPresent] = useState(false);
  return <div className="main"><div className="topbar"><button className="ib" aria-label="Back" onClick={() => nav('/')}><Icon n="back" /></button><span className="sp" /><button className="btn text" onClick={() => nav('/studio')}>Edit</button><button className="btn" style={{ minHeight: 42 }} onClick={() => setShare(true)}>Share</button></div><ProfilePage card={pub} onPresent={() => setPresent(true)} note={<p>This is what other people see. Private details and hidden sections are left out.</p>} />{share && <ShareSheet card={card} onPatch={patch} onClose={() => setShare(false)} />}{present && <Present card={pub} onClose={() => setPresent(false)} />}</div>;
}

export function Received({ presenting }: { presenting?: boolean }) {
  const [present, setPresent] = useState(!!presenting);
  const { payload = '' } = useParams(), nav = useNavigate(), card = useMemo(() => decodeCard(payload), [payload]), { contacts, save } = useContacts(), say = useUI((s) => s.say), mine = useIdentities((s) => s.cards.length > 0);
  if (!card) return <div className="main"><div className="wrap stack" style={{ paddingTop: '22vh' }}><h1 className="h1">This link is incomplete</h1><p className="mute">Part of the address may have been cut off when it was sent. Ask for the link again, or scan the code instead.</p><Link className="btn" to="/" style={{ alignSelf: 'flex-start' }}>Go to HoloCard</Link></div></div>;
  const saved = contacts.find((c) => c.id === card.id), same = saved && Date.parse(saved.card.updatedAt) >= Date.parse(card.updatedAt);
  return <div className="main"><ProfilePage card={card} enter onPresent={() => setPresent(true)} note={<p>A snapshot shared with HoloCard, dated {new Date(card.updatedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}. It does not update itself.</p>} />
    <div className="dock"><button className="btn" onClick={() => { if (same) return nav('/contacts'); const r = save(card); say(r === 'added' ? `${card.name} saved to contacts` : `${card.name} updated`, { label: 'View', run: () => nav('/contacts') }); }}>{same ? 'Saved, view contacts' : saved ? 'Update contact' : 'Save contact'}</button><button className="btn alt" onClick={() => nav('/')}>{mine ? 'My card' : 'Create yours'}</button></div>{present && <Present card={card} onClose={() => setPresent(false)} />}</div>;
}

export function Settings() {
  const s = useSettings(), nav = useNavigate(), say = useUI((x) => x.say), file = useRef<HTMLInputElement>(null), inst = useSyncExternalStore(onInstallChange, canInstall), [erase, setErase] = useState(false);
  const restore = async (f?: File) => { if (!f) return; try { const r = importData(await f.text()); say(`Restored ${r.cards} card${r.cards === 1 ? '' : 's'} and ${r.contacts} contact${r.contacts === 1 ? '' : 's'}`); } catch (e) { say(e instanceof SyntaxError ? 'That file is not a HoloCard backup.' : (e as Error).message); } };
  const Row = ({ t, d, run }: { t: string; d?: string; run: () => void }) => <button className="li" onClick={run}><span className="sp"><span className="h3">{t}</span>{d && <span className="small mute" style={{ display: 'block' }}>{d}</span>}</span><span className="mute"><Icon n="next" size={18} /></span></button>;
  return <div className="wrap stack" style={{ '--g': '24px' } as any}><h1 className="h1">Settings</h1>
    <div className="box">{inst && <Row t="Install HoloCard" d="Opens full screen and works offline" run={promptInstall} />}<Row t="View the showcase" d="Five example professionals" run={() => nav('/showcase')} /><Row t="What's planned" d="A preview of possible business features" run={() => nav('/plans')} /></div>
    <section className="stack" style={{ '--g': '10px' } as any}><h2 className="h2">Movement</h2><div className="box"><div className="li"><div className="sp"><div className="h3">Respond to phone tilt</div><div className="small mute">Cards shift slightly as you move your phone</div></div><Switch label="Respond to phone tilt" on={s.gyro} set={async (v) => s.set({ gyro: v && (await allowGyro()) })} /></div><div className="li" style={{ flexDirection: 'column', alignItems: 'stretch' }}><div className="h3">Reduce motion</div><Seg label="Reduce motion" value={s.motion} set={(motion) => s.set({ motion })} options={[['system', 'Match phone'], ['on', 'Always'], ['off', 'Never']]} /></div></div></section>
    <section className="stack" style={{ '--g': '10px' } as any}><h2 className="h2">Your data</h2><p className="mute">Cards, contacts and notes are stored only in this browser. Clearing browser data removes them, so keep a backup.</p><div className="box"><Row t="Save a backup" d="Includes private details and notes, so keep it safe" run={downloadExport} /><Row t="Restore a backup" d="Adds to what is here. Older HoloCard backups work too" run={() => file.current?.click()} /></div><input ref={file} type="file" accept="application/json,.json" hidden aria-label="Backup file" onChange={(e) => { restore(e.target.files?.[0]); e.target.value = ''; }} /><button className="btn danger" style={{ alignSelf: 'flex-start' }} onClick={() => setErase(true)}>Erase everything</button></section>
    {erase && <Sheet title="Erase everything?" onClose={() => setErase(false)}><div className="stack"><p>This permanently deletes every card, contact and note on this device, including data from the previous version. It can't be undone.</p><button className="btn alt" onClick={downloadExport}>Save a backup first</button><button className="btn danger" onClick={() => { resetAll(); nav('/', { replace: true }); }}>Erase everything</button></div></Sheet>}
  </div>;
}

const PLANS = [
  { n: 'Personal', who: 'Everything in HoloCard today', now: true, f: ['Unlimited cards and contacts', 'Five templates, brand kits and the full Studio', 'QR codes, links, contact files and card images', 'Portfolio case studies and presentation mode', 'Notes, tags and follow-up reminders, stored on this device', 'Works offline, no account'] },
  { n: 'Professional', who: 'For consultants and freelancers', f: ['Your own domain, such as cards.yourname.com', 'Cards that update for everyone who saved them', 'Contacts and notes synchronised between devices', 'Short links that can be switched off'] },
  { n: 'Business', who: 'For teams and companies', f: ['Shared branding and locked templates', 'A company directory', 'Cards issued and withdrawn as people join and leave', 'Central administration'] }
];
export function Plans() {
  const nav = useNavigate();
  return <div className="main"><div className="topbar"><button className="ib" aria-label="Back" onClick={() => nav(-1)}><Icon n="back" /></button></div><div className="wrap wide stack" style={{ '--g': '24px' } as any}><h1 className="h1">What's planned</h1><p className="info" style={{ maxWidth: 640 }}><b>This is a preview, not an offer.</b> Only the Personal column exists. The others are ideas under consideration, with no price, no date and nothing to sign up for.</p>
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))' }}>{PLANS.map((p) => <section key={p.n} className={p.now ? 'box' : ''} style={{ padding: 22, borderRadius: 14, border: p.now ? undefined : '1px dashed #A9B1AD' }}><h2 className="h2">{p.n}</h2><p className="mute small">{p.who}</p><p className="small" style={{ fontWeight: 600, margin: '14px 0', color: p.now ? 'var(--accent)' : 'var(--mute)' }}>{p.now ? 'Available now, free' : 'Not available yet'}</p><ul className="stack" style={{ '--g': '10px', listStyle: 'none', margin: 0, padding: 0 } as any}>{p.f.map((x) => <li key={x} style={p.now ? { display: 'flex', gap: 8 } : {}}>{p.now && <Icon n="check" size={20} />}<span>{x}</span></li>)}</ul></section>)}</div></div></div>;
}
