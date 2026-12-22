import { ReactNode, useEffect, useState } from 'react';
import { BACKDROPS, Card, CONTACT_KEYS, ContactKey, CORNERS, FINISHES, FILLS, FONTS, LAYOUTS, LIMITS, MOTIONS, newId, ORIENTATIONS, PORTFOLIOS, safeEmail, safePhone, safeUrl, SECTION_TITLES, SHAPES, Style, styleFor, TEMPLATE_INFO, TEMPLATES, TONES, initials } from '../data/models';
import { applyBrand, useActive, useBrands, useIdentities, useUI } from '../data/store';
import { CardImages } from './CardImage';
import { resize } from '../data/image';
import { ProCard } from '../card/ProCard';
import { FONT_STACK } from '../card/theme';
import { ProfilePage } from './ProfilePage';
import { usePublic } from './Home';
import { Field, Icon, Seg, Switch } from '../ui/ui';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const opts = <T extends string>(l: readonly T[], names: Partial<Record<T, string>> = {}) => l.map((x) => [x, names[x] ?? cap(x)] as const);
export const BRAND = ['#1F2F3F', '#1D5240', '#7A2E3A', '#C8402A', '#2E5AA8', '#4B4480', '#33383D'];

export function StudioEditor({ card, patch, patchStyle, dock, demo }: { card: Card; patch: (p: Partial<Card>) => void; patchStyle: (p: Partial<Style>) => void; dock?: ReactNode; demo?: boolean }) {
  const [tab, setTab] = useState<'details' | 'design' | 'brand' | 'sections'>('design'), [view, setView] = useState<'card' | 'back' | 'profile'>('card'), pub = usePublic(card), o = card.style.orientation;
  return (
    <div className="studio">
      <div className="st-view" aria-label="Live preview" role="region">
        <div className="st-stage">{view === 'profile' ? <div className="st-page" tabIndex={0} aria-label="Profile preview"><div><ProfilePage card={pub} preview /></div></div>
          : <ProCard card={pub} flipped={view === 'back'} onFlip={() => setView(view === 'back' ? 'card' : 'back')} size={o === 'landscape' ? 'min(80vw, 40dvh, 520px)' : o === 'square' ? 'min(31dvh, 440px)' : 'min(27dvh, 480px)'} />}</div>
        <div style={{ width: 'min(300px, 80vw)', padding: '10px 0 12px' }}><Seg label="Preview" value={view} set={setView} options={[['card', 'Front'], ['back', 'Back'], ['profile', 'Profile']]} /></div>
      </div>
      <div className="st-edit">
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--line)' }}><Seg label="Edit" value={tab} set={setTab} options={[['design', 'Design'], ...(demo ? [] : [['brand', 'Brand'] as const]), ['details', 'Details'], ['sections', 'Sections']]} /></div>
        <div className="st-form" key={tab}><div>
          {tab === 'design' && <Design card={card} patch={patch} ps={patchStyle} />}
          {tab === 'brand' && <Brand card={card} patch={patch} />}
          {tab === 'details' && <Details card={card} patch={patch} />}
          {tab === 'sections' && <Sections card={card} patch={patch} ps={patchStyle} />}
        </div></div>
        {dock}
      </div>
    </div>
  );
}
export function Studio() { const card = useActive()!, { patch, patchStyle } = useIdentities(); return <><h1 className="sr-only">Studio</h1><StudioEditor key={card.id} card={card} patch={patch} patchStyle={patchStyle} /></>; }

export function TemplatePicker({ card, set }: { card: Card; set: (s: Style) => void }) {
  return <div className="scroller" role="group" aria-label="Template">{TEMPLATES.map((t) => {
    const st = styleFor(t, { layout: card.style.layout, orientation: card.style.orientation, portfolio: card.style.portfolio, motion: card.style.motion });
    return <button key={t} type="button" className="opt" aria-pressed={card.style.template === t} style={{ width: 188 }} onClick={() => set(st)}><span style={{ display: 'grid', placeItems: 'center', height: 104, marginBottom: 10 }}><ProCard still card={{ ...card, style: { ...st, orientation: 'landscape' } }} size="162px" /></span><span className="h3" style={{ display: 'block' }}>{TEMPLATE_INFO[t].name}</span><span className="small mute" style={{ display: 'block' }}>{TEMPLATE_INFO[t].blurb}</span></button>;
  })}</div>;
}
function Colour({ label, value, set }: { label: string; value: string; set: (v: string) => void }) {
  return <div className="stack" style={{ '--g': '8px' } as any}><span className="h3" style={{ fontSize: 14 }}>{label}</span><div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>{BRAND.map((c) => <button type="button" key={c} className="sw-c" style={{ background: c }} aria-label={`${label} ${c}`} aria-pressed={value === c} onClick={() => set(c)} />)}<label className="chip" style={{ minHeight: 44 }}><input type="color" value={value.toLowerCase()} onChange={(e) => set(e.target.value.toUpperCase())} aria-label={`Custom ${label.toLowerCase()}`} style={{ width: 26, height: 26, border: 0, padding: 0, background: 'none' }} />{value}</label></div></div>;
}
const Group = ({ title, children }: { title: string; children: ReactNode }) => <section className="stack" style={{ '--g': '10px' } as any}><h2 className="h3">{title}</h2>{children}</section>;

function Design({ card, patch, ps }: { card: Card; patch: (p: Partial<Card>) => void; ps: (p: Partial<Style>) => void }) {
  const s = card.style;
  return <div className="stack" style={{ '--g': '28px' } as any}>
    <Group title="Template"><TemplatePicker card={card} set={ps} /></Group>
    <Group title="Photo and logo">
      <Upload label="Professional photograph" value={card.photo} make={(f) => resize(f, 640, { cover: true, q: 0.84 })} set={(photo) => { patch({ photo }); if (photo) ps({ layout: 'photo' }); }} />
      <Upload label="Logo" value={card.logo} make={(f) => resize(f, 480, { type: 'image/webp', q: 0.9 })} set={(logo) => patch({ logo })} />
      <Field label="Monogram" hint={card.logo ? 'Your logo is shown instead while one is set.' : 'Up to three characters.'}><input className="in" style={{ maxWidth: 140 }} maxLength={LIMITS.monogram} value={card.monogram} placeholder={initials(card.name)} onChange={(e) => patch({ monogram: e.target.value })} /></Field>
    </Group>
    <Group title="Card layout"><Seg label="Card layout" value={s.layout} set={(layout) => ps({ layout })} options={opts(LAYOUTS)} />{s.layout === 'photo' && !card.photo && <p className="small mute">Add a photograph to use this layout. Until then the card shows Signature.</p>}
      <Seg label="Card shape" value={s.orientation} set={(orientation) => ps({ orientation })} options={opts(ORIENTATIONS)} /><Seg label="Corners" value={s.corner} set={(corner) => ps({ corner })} options={opts(CORNERS)} /></Group>
    <Group title="Material finish"><Seg label="Material finish" value={s.finish} set={(finish) => ps({ finish })} options={opts(FINISHES)} /><p className="small mute">Changes how the surface catches the light as the card moves.</p></Group>
    <Group title="Background"><Seg label="Background pattern" value={s.backdrop} set={(backdrop) => ps({ backdrop })} options={opts(BACKDROPS)} />
      <Upload label="Background image" value={card.backdropImage} make={(f) => resize(f, 1000, { q: 0.72 })} set={(backdropImage) => patch({ backdropImage })} /><p className="small mute">A wash of the card colour keeps text readable. Your image is not included in shared links.</p></Group>
    <Group title="Brand colours"><Seg label="Background" value={s.tone} set={(tone) => ps({ tone })} options={opts(TONES, { brand: 'Brand colour' })} /><Colour label="Primary" value={s.primary} set={(primary) => ps({ primary })} /><Colour label="Secondary" value={s.secondary} set={(secondary) => ps({ secondary })} /><p className="small mute">Text colours adjust themselves to stay readable.</p></Group>
    <Group title="Typography"><div className="opts">{FONTS.map((f) => { const x = FONT_STACK[f === 'template' ? TEMPLATE_INFO[s.template].font : f]; return <button type="button" key={f} className="opt" aria-pressed={s.font === f} onClick={() => ps({ font: f })}><span style={{ display: 'block', fontFamily: x.display, fontWeight: x.weight, fontStretch: x.stretch, fontSize: 24, lineHeight: 1.2, letterSpacing: x.track }}>{card.name.split(' ')[0] || 'Aa'}</span><span className="small mute">{f === 'template' ? 'Template default' : x.name}</span></button>; })}</div></Group>
    <Group title="Contact buttons"><Seg label="Button shape" value={s.buttonShape} set={(buttonShape) => ps({ buttonShape })} options={opts(SHAPES)} /><Seg label="Button fill" value={s.buttonFill} set={(buttonFill) => ps({ buttonFill })} options={opts(FILLS)} /></Group>
    <Group title="Motion"><Seg label="Animation intensity" value={s.motion} set={(motion) => ps({ motion })} options={[['still', 'Static'], ['subtle', 'Subtle'], ['fluid', 'Expressive']] as const} /><p className="small mute">Static cards never move or animate.</p></Group>
  </div>;
}
function Brand({ card, patch }: { card: Card; patch: (p: Partial<Card>) => void }) {
  const { brands, saveFrom, remove } = useBrands(), say = useUI((x) => x.say), [name, setName] = useState('');
  return <div className="stack" style={{ '--g': '28px' } as any}>
    <Field label="Personal tagline" hint="One line that appears on your profile and the back of your card."><input className="in" maxLength={LIMITS.tagline} value={card.tagline} onChange={(e) => patch({ tagline: e.target.value })} placeholder="Decisions that hold up" /></Field>
    <Group title="Brand kits"><p className="small mute">A kit keeps your logo, photograph, monogram, tagline, colours, typeface and template together, so you can apply them to any card. Stored on this device.</p>
      {brands.length > 0 && <div className="box">{brands.map((b) => <div className="li" key={b.id}><span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: 6, flex: 'none', background: `linear-gradient(135deg, ${b.primary} 50%, ${b.secondary} 50%)` }} /><span className="sp"><span className="h3">{b.name}</span><br /><span className="small mute">{TEMPLATE_INFO[b.template].name}</span></span><button type="button" className="btn alt" style={{ minHeight: 44 }} aria-label={`Apply ${b.name}`} onClick={() => { patch(applyBrand(card, b)); say(`${b.name} applied to ${card.label}`); }}>Apply</button><button type="button" className="ib" aria-label={`Delete ${b.name}`} onClick={() => remove(b.id)}><Icon n="trash" size={19} /></button></div>)}</div>}
      <form className="bar" onSubmit={(e) => { e.preventDefault(); saveFrom(card, name.trim() || card.company || card.label); setName(''); say('Brand kit saved'); }}><input className="in" aria-label="Brand kit name" maxLength={LIMITS.label} value={name} onChange={(e) => setName(e.target.value)} placeholder={card.company || card.label} /><button className="btn alt">Save kit</button></form>
    </Group>
    <Group title="Card images"><p className="small mute">For email signatures, slides or print proofs. Public details only.</p><CardImages card={card} /></Group>
  </div>;
}
function Upload({ label, value, make, set }: { label: string; value: string; make: (f: File) => Promise<string>; set: (v: string) => void }) {
  const say = useUI((s) => s.say);
  return <div className="bar">{value && <img src={value} alt="" style={{ width: 56, height: 56, objectFit: 'contain', borderRadius: 6, background: 'var(--bg)' }} />}<div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 14 }}>{label}</div><div className="small mute">Kept on this device</div></div>{value && <button type="button" className="ib" aria-label={`Remove ${label.toLowerCase()}`} onClick={() => set('')}><Icon n="trash" size={20} /></button>}
    <label className="btn alt" style={{ position: 'relative' }}>{value ? 'Replace' : 'Add'}<input type="file" accept="image/*" aria-label={`${value ? 'Replace' : 'Add'} ${label.toLowerCase()}`} style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', cursor: 'pointer' }} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { set(await make(f)); } catch { say('That image could not be read. Try a JPEG or PNG.'); } }} /></label></div>;
}

/** Text that is only stored once it is valid, so half-typed addresses never reach the card. */
function Checked({ label, value, check, set, type, hint }: { label: string; value: string; check: (s: string) => string; set: (v: string) => void; type: string; hint: string }) {
  const [t, setT] = useState(value), [touched, setTouched] = useState(false), bad = touched && !!t.trim() && !check(t);
  useEffect(() => { if (check(t) !== value) setT(value); }, [value]); // eslint-disable-line
  return <Field label={label}><input className="in" type={type} inputMode={type as any} autoCapitalize="none" maxLength={LIMITS.url} value={t} aria-invalid={bad} onBlur={() => setTouched(true)} onChange={(e) => { setT(e.target.value); set(check(e.target.value)); }} />{bad && <span className="small" style={{ color: 'var(--warn)', fontWeight: 400 }}>{hint}</span>}</Field>;
}
function Details({ card, patch }: { card: Card; patch: (p: Partial<Card>) => void }) {
  const c = (k: ContactKey, v: string) => patch({ contact: { ...card.contact, [k]: v } });
  const T = (k: 'name' | 'title' | 'company' | 'preferredName', label: string, max: number, hint?: string) => <Field label={label} hint={hint}><input className="in" maxLength={max} value={card[k]} onChange={(e) => patch({ [k]: e.target.value })} /></Field>;
  return <div className="stack">
    {T('name', 'Name', LIMITS.name)}{T('title', 'Professional title', LIMITS.title)}{T('company', 'Company', LIMITS.company)}{T('preferredName', 'Preferred name', LIMITS.preferred, 'Optional. What people should call you.')}
    <h2 className="h2" style={{ marginTop: 14 }}>Contact information</h2><p className="small mute">Private until you switch it to public.</p>
    <Checked label="Email" type="email" value={card.contact.email} check={safeEmail} set={(v) => c('email', v)} hint="Check this address." /><Checked label="Phone" type="tel" value={card.contact.phone} check={safePhone} set={(v) => c('phone', v)} hint="Check this number." /><Checked label="Website" type="url" value={card.contact.website} check={(s) => { const x = safeUrl(s); return x.startsWith('https:') ? x : ''; }} set={(v) => c('website', v)} hint="Check this address." />
    <Field label="Location"><input className="in" maxLength={LIMITS.short} value={card.contact.location} onChange={(e) => c('location', e.target.value)} /></Field>
    <div className="box">{CONTACT_KEYS.map((k) => <div className="li" key={k}><span className="sp h3">{cap(k)} is public</span><Switch label={`${cap(k)} is public`} on={card.publicContact[k]} set={(v) => patch({ publicContact: { ...card.publicContact, [k]: v } })} /></div>)}</div>
  </div>;
}

type FieldDef = { k: string; label: string; max: number; long?: boolean; url?: boolean; image?: boolean; gallery?: boolean; study?: boolean };
const LISTS = {
  experience: { add: 'Add a role', max: LIMITS.rows, f: [{ k: 'role', label: 'Role', max: 60 }, { k: 'company', label: 'Company', max: 60 }, { k: 'period', label: 'Dates', max: 32 }, { k: 'description', label: 'What you did', max: LIMITS.desc, long: true }] },
  qualifications: { add: 'Add a qualification', max: LIMITS.rows, f: [{ k: 'name', label: 'Qualification', max: 60 }, { k: 'issuer', label: 'Awarded by', max: 60 }, { k: 'year', label: 'Year', max: 16 }] },
  services: { add: 'Add a service', max: LIMITS.rows, f: [{ k: 'name', label: 'Service', max: 60 }, { k: 'description', label: 'Description', max: LIMITS.desc, long: true }] },
  projects: { add: 'Add a project', max: LIMITS.projects, f: [{ k: 'name', label: 'Project name', max: 60 }, { k: 'description', label: 'Description', max: LIMITS.desc, long: true }, { k: 'url', label: 'Link', max: LIMITS.url, url: true }, { k: 'image', label: 'Cover image', max: 0, image: true },
    { k: 'gallery', label: 'Gallery image', max: 0, gallery: true, study: true }, { k: 'role', label: 'Your role', max: 60, study: true }, { k: 'year', label: 'Year', max: 16, study: true }, { k: 'challenge', label: 'The challenge', max: LIMITS.caseText, long: true, study: true }, { k: 'approach', label: 'The approach', max: LIMITS.caseText, long: true, study: true }, { k: 'outcome', label: 'The outcome', max: LIMITS.caseText, long: true, study: true }] },
  links: { add: 'Add a link', max: LIMITS.links, f: [{ k: 'label', label: 'Label', max: 28 }, { k: 'url', label: 'Address', max: LIMITS.url, url: true }] }
} as Record<string, { add: string; max: number; f: FieldDef[] }>;
const move = <T,>(a: T[], i: number, d: number) => { const x = [...a]; [x[i], x[i + d]] = [x[i + d], x[i]]; return x; };

function Sections({ card, patch, ps }: { card: Card; patch: (p: Partial<Card>) => void; ps: (p: Partial<Style>) => void }) {
  const [open, setOpen] = useState<string | null>(null), S = card.sections;
  return <div className="stack">
    <p className="small mute">Open a section to edit it. Use the arrows to change the order on your profile. Hidden sections stay on this device.</p>
    <div className="box">{S.map((s, i) => { const name = s.title || SECTION_TITLES[s.id], on = open === s.id; return <div key={s.id} style={{ borderTop: i ? '1px solid var(--line)' : 0 }}>
      <div className="bar" style={{ gap: 2, padding: '6px 14px 6px 4px' }}>
        <button type="button" className="ib" disabled={!i} aria-label={`Move ${name} up`} onClick={() => patch({ sections: move(S, i, -1) })}><Icon n="up" size={19} /></button><button type="button" className="ib" style={{ marginLeft: -8 }} disabled={i === S.length - 1} aria-label={`Move ${name} down`} onClick={() => patch({ sections: move(S, i, 1) })}><Icon n="down" size={19} /></button>
        <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : s.id)} className="h3" style={{ flex: 1, minHeight: 48, textAlign: 'left', background: 'none', border: 0, cursor: 'pointer', opacity: s.visible ? 1 : 0.6 }}>{name}</button>
        <Switch label={`Show ${name}`} on={s.visible} set={(v) => patch({ sections: S.map((x) => (x.id === s.id ? { ...x, visible: v } : x)) })} />
      </div>
      {on && <div className="stack" style={{ padding: '6px 16px 20px' }}>
        {s.id === 'contact' ? <p className="small mute">Edit contact information in Details.</p> : s.id === 'intro' ? <Field label="Professional introduction" hint={`${card.intro.length} of ${LIMITS.intro}`}><textarea className="in" rows={6} maxLength={LIMITS.intro} value={card.intro} onChange={(e) => patch({ intro: e.target.value })} /></Field>
          : LISTS[s.id] ? <Rows id={s.id} items={(card as any)[s.id]} set={(v) => patch({ [s.id]: v } as any)} /> : <Words label={name} long={s.id === 'achievements'} items={card[s.id as 'skills']} set={(v) => patch({ [s.id]: v } as any)} />}
        {s.id === 'projects' && <><span className="h3" style={{ fontSize: 14 }}>Portfolio arrangement</span><Seg label="Portfolio arrangement" value={card.style.portfolio} set={(portfolio) => ps({ portfolio })} options={opts(PORTFOLIOS)} /><p className="small mute">Project images and galleries stay on this device. Case study text is included in shared links.</p></>}
        <Field label="Section heading"><input className="in" maxLength={LIMITS.section} value={s.title} placeholder={SECTION_TITLES[s.id]} onChange={(e) => patch({ sections: S.map((x) => (x.id === s.id ? { ...x, title: e.target.value } : x)) })} /></Field>
      </div>}
    </div>; })}</div>
  </div>;
}
function Rows({ id, items, set }: { id: string; items: any[]; set: (v: any[]) => void }) {
  const d = LISTS[id], up = (i: number, k: string, v: string | string[]) => set(items.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const field = (f: FieldDef, x: any, i: number) => {
    if (f.gallery) { const g: string[] = x[f.k] || []; return <div key={f.k} className="stack" style={{ '--g': '8px' } as any}>
      {g.map((src, n) => <Upload key={n} label={`${f.label} ${n + 1}`} value={src} make={(file) => resize(file, 900, { q: 0.7 })} set={(v) => up(i, f.k, v ? g.map((y, m) => (m === n ? v : y)) : g.filter((_, m) => m !== n))} />)}
      {g.length < LIMITS.gallery && <Upload label={`${f.label} ${g.length + 1}`} value="" make={(file) => resize(file, 900, { q: 0.7 })} set={(v) => v && up(i, f.k, [...g, v])} />}</div>; }
    if (f.image) return <Upload key={f.k} label={f.label} value={x[f.k] ?? ''} make={(file) => resize(file, 900, { q: 0.74 })} set={(v) => up(i, f.k, v)} />;
    if (f.url) return <Checked key={f.k} label={f.label} type="url" value={x[f.k] ?? ''} check={safeUrl} set={(v) => up(i, f.k, v)} hint="Enter a full web address, such as example.com" />;
    return <Field key={f.k} label={f.label}>{f.long ? <textarea className="in" rows={3} maxLength={f.max} value={x[f.k] ?? ''} onChange={(e) => up(i, f.k, e.target.value)} /> : <input className="in" maxLength={f.max} value={x[f.k] ?? ''} onChange={(e) => up(i, f.k, e.target.value)} />}</Field>;
  };
  return <>{items.map((x, i) => <div key={x.id ?? i} className="stack" style={{ '--g': '12px', background: 'var(--bg)', borderRadius: 12, padding: 14 } as any}>
    <div className="bar" style={{ gap: 0 }}><span className="small mute" style={{ flex: 1 }}>{i + 1} of {items.length}</span><button type="button" className="ib" disabled={!i} aria-label={`Move item ${i + 1} up`} onClick={() => set(move(items, i, -1))}><Icon n="up" size={18} /></button><button type="button" className="ib" disabled={i === items.length - 1} aria-label={`Move item ${i + 1} down`} onClick={() => set(move(items, i, 1))}><Icon n="down" size={18} /></button><button type="button" className="ib" aria-label={`Delete item ${i + 1}`} onClick={() => set(items.filter((_, j) => j !== i))}><Icon n="trash" size={18} /></button></div>
    {d.f.filter((f) => !f.study).map((f) => field(f, x, i))}
    {d.f.some((f) => f.study) && <details><summary className="h3" style={{ cursor: 'pointer', minHeight: 44, display: 'flex', alignItems: 'center' }}>Case study and gallery</summary><div className="stack" style={{ '--g': '12px' } as any}>{d.f.filter((f) => f.study).map((f) => field(f, x, i))}</div></details>}
  </div>)}{items.length < d.max && <button type="button" className="btn alt" onClick={() => set([...items, { id: newId(), ...Object.fromEntries(d.f.map((f) => [f.k, f.gallery ? [] : ''])) }])}><Icon n="plus" size={18} />{d.add}</button>}</>;
}
export function Words({ label, items, set, long }: { label: string; items: string[]; set: (v: string[]) => void; long?: boolean }) {
  const [t, setT] = useState(''), max = long ? LIMITS.items : LIMITS.chips;
  const add = () => { const v = t.trim(); if (v && !items.includes(v)) set([...items, v]); setT(''); };
  return <div className="stack" style={{ '--g': '10px' } as any}>{items.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{items.map((x) => <button type="button" className="chip" key={x} aria-label={`Remove ${x}`} style={long ? { whiteSpace: 'normal', borderRadius: 12, textAlign: 'left', padding: '8px 14px' } : {}} onClick={() => set(items.filter((y) => y !== x))}>{x}<Icon n="x" size={15} /></button>)}</div>}
    {items.length < max && <div className="bar"><input className="in" aria-label={`Add to ${label}`} maxLength={long ? LIMITS.item : LIMITS.chip} value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} /><button type="button" className="btn alt" onClick={add}>Add</button></div>}</div>;
}
