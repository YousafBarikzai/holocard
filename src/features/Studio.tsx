import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMe, useSettings } from '../data/store';
import { useUI } from '../data/ui-store';
import { ACCENTS, EMBLEM_IDS, EditionId, Project, newId, safeUrl, LIMITS, hostOf } from '../data/models';
import { EDITIONS, EDITION_ORDER } from '../editions';
import { HoloCard } from '../card/HoloCard';
import { Emblem } from '../card/Emblem';
import { StageBg, previewWidth } from './Stage';
import { Field, Seg } from '../ui/ui';
import { Icon } from '../ui/Icon';

type Tab = 'identity' | 'edition' | 'brand' | 'story' | 'work';
const EMOJI = ['🚀', '🎨', '🧠', '⚡', '🔥', '🌊', '🌙', '🦊', '🐙', '🦉', '🌿', '🎧', '🛠️', '📸', '🎮', '☕', '🧪', '🪐', '🌸', '🏔️', '🎹', '🧩', '🦋', '💎'];
const ICONS = ['✦', '▣', '⌘', '◉', '◆', '❋', '◈', '✺', '🚀', '🎨', '🧪', '📱', '🌐', '🎮', '🤖', '📚'];

function ChipEditor({ label, items, onChange, max = 8, placeholder }: { label: string; items: string[]; onChange: (v: string[]) => void; max?: number; placeholder: string }) {
  const [v, setV] = useState('');
  const add = () => { const t = v.trim().slice(0, LIMITS.chip); if (t && !items.includes(t) && items.length < max) onChange([...items, t]); setV(''); };
  return (
    <div className="flex flex-col gap-3">
      <div className="micro flex justify-between"><span>{label}</span><span>{items.length}/{max}</span></div>
      <div className="flex flex-wrap gap-2">{items.map((s) => <button key={s} className="chip" onClick={() => onChange(items.filter((x) => x !== s))} aria-label={`Remove ${s}`}>{s}<Icon n="x" size={14} /></button>)}</div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <input className="input" maxLength={LIMITS.chip} value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} disabled={items.length >= max} />
        <button className="iconbtn flex-none" type="submit" aria-label={`Add ${label}`} disabled={items.length >= max}><Icon n="plus" /></button>
      </form>
    </div>
  );
}

export function Studio() {
  const nav = useNavigate();
  const card = useMe((s) => s.card)!;
  const { patch, patchBranding, lastSaved } = useMe();
  const unlocked = useSettings((s) => s.unlocked);
  const showReveal = useUI((s) => s.showReveal), closeReveal = useUI((s) => s.closeReveal);
  const [tab, setTab] = useState<Tab>('identity');
  const [flip, setFlip] = useState(false);
  const [openProj, setOpenProj] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [ach, setAch] = useState('');
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } setSaved(true); const t = setTimeout(() => setSaved(false), 1600); return () => clearTimeout(t); }, [lastSaved]);
  const b = card.branding;

  const photo = (f?: File) => {
    if (!f) return;
    const img = new Image(); const url = URL.createObjectURL(f);
    img.onload = () => {
      const s = 256, c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d')!;
      const m = Math.min(img.width, img.height); x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s);
      patch({ avatar: { type: 'photo', value: c.toDataURL('image/jpeg', 0.82) } }); URL.revokeObjectURL(url);
    };
    img.src = url;
  };
  const setProj = (id: string, p: Partial<Project>) => patch({ projects: card.projects.map((x) => x.id === id ? { ...x, ...p } : x) });
  const addProj = () => { if (card.projects.length >= LIMITS.projects) return; const id = newId(); patch({ projects: [...card.projects, { id, name: '', description: '', icon: '✦' }] }); setOpenProj(id); };

  return (
    <div className="absolute inset-0 flex flex-col">
      <StageBg accent={b.accent} />
      <div className="relative z-10 flex flex-col h-full" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 10px)' }}>
        <div className="flex items-center justify-between px-5 h-11 flex-none">
          <span className="wordmark">Studio</span>
          <div className="flex items-center gap-2">
            <span className="micro flex items-center gap-1.5 transition-opacity duration-500" style={{ opacity: saved ? 1 : 0.35, color: saved ? '#7dffb0' : undefined }}><Icon n="check" size={14} />{saved ? 'Saved' : 'Auto-save'}</span>
            <button className="iconbtn" aria-label="Replay reveal" onClick={() => showReveal(card, closeReveal)}><Icon n="replay" size={19} /></button>
          </div>
        </div>
        <div className="flex justify-center items-center flex-none pt-3 pb-6" style={{ minHeight: 'calc(30dvh * 1.42)' }}>
          <HoloCard card={card} flipped={flip} onFlip={() => setFlip((f) => !f)} idle width={previewWidth} />
        </div>
        <div className="flex-1 min-h-0 flex flex-col rounded-t-[28px] border-t" style={{ background: 'rgba(14,14,20,.88)', borderColor: 'var(--line)', backdropFilter: 'blur(18px)' }}>
          <div className="px-4 pt-4 pb-3 flex-none overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            <Seg<Tab> label="Studio sections" value={tab} onChange={setTab} options={[{ id: 'identity', label: 'Identity' }, { id: 'edition', label: 'Edition' }, { id: 'brand', label: 'Brand' }, { id: 'story', label: 'Story' }, { id: 'work', label: 'Work' }]} />
          </div>
          <div className="flex-1 overflow-y-auto px-5 pt-2" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 110px)', scrollbarWidth: 'none' }} key={tab}>
            <div className="flex flex-col gap-5 enter">
              {tab === 'identity' && (<>
                <Field label="Display name"><input className="input" maxLength={32} value={card.displayName} onChange={(e) => patch({ displayName: e.target.value })} /></Field>
                <Field label="Nickname"><input className="input" maxLength={24} value={card.nickname} onChange={(e) => patch({ nickname: e.target.value })} /></Field>
                <Field label="Tagline"><input className="input" maxLength={64} value={card.tagline} onChange={(e) => patch({ tagline: e.target.value })} /></Field>
                <div className="flex flex-col gap-3">
                  <div className="micro">Avatar</div>
                  <Seg label="Avatar type" value={card.avatar.type} onChange={(t) => patch({ avatar: { type: t, value: t === card.avatar.type ? card.avatar.value : '' } })} options={[{ id: 'monogram', label: 'Monogram' }, { id: 'emoji', label: 'Emoji' }, { id: 'photo', label: 'Photo' }]} />
                  {card.avatar.type === 'monogram' && <Field label="Monogram (1–3 letters)"><input className="input" maxLength={3} value={b.monogram} onChange={(e) => patchBranding({ monogram: e.target.value })} style={{ textTransform: 'uppercase', letterSpacing: '.2em' }} /></Field>}
                  {card.avatar.type === 'emoji' && <div className="grid grid-cols-8 gap-2">{EMOJI.map((e) => <button key={e} className="chip justify-center !px-0 text-xl" aria-pressed={card.avatar.value === e} onClick={() => patch({ avatar: { type: 'emoji', value: e } })} aria-label={`Emoji ${e}`}>{e}</button>)}</div>}
                  {card.avatar.type === 'photo' && (
                    <div className="flex flex-col gap-3">
                      <label className="btn btn-ghost cursor-pointer"><Icon n="camera" size={18} />{card.avatar.value ? 'Change photo' : 'Choose a photo'}<input type="file" accept="image/*" className="sr-only" onChange={(e) => photo(e.target.files?.[0])} /></label>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--mute)' }}>Resized to 256px and stored only on this device. Photos are never included in share links.</p>
                    </div>
                  )}
                </div>
              </>)}

              {tab === 'edition' && (<>
                <div className="grid grid-cols-2 gap-4">
                  {EDITION_ORDER.map((e) => {
                    const locked = EDITIONS[e].secret && !unlocked.includes(e);
                    return (
                      <button key={e} disabled={locked} className="flex flex-col items-center gap-3 p-3 rounded-2xl text-center" aria-pressed={card.edition === e} onClick={() => patch({ edition: e as EditionId })}
                        style={{ border: `1px solid ${card.edition === e ? '#fff' : 'var(--line)'}`, background: card.edition === e ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.02)', opacity: locked ? 0.7 : 1 }}>
                        {locked ? (
                          <div className="relative" style={{ width: 96, height: 134, borderRadius: 16, background: 'radial-gradient(circle at 50% 40%,#1a0838,#000)', border: '1px dashed rgba(180,140,255,.5)', display: 'grid', placeItems: 'center', color: '#b48cff' }}><Icon n="lock" size={26} /></div>
                        ) : <HoloCard card={{ ...card, edition: e }} variant="mini" interactive={false} width="96px" />}
                        <div><div className="font-display font-semibold text-[15px]">{locked ? '???' : EDITIONS[e].name}</div><div className="text-xs mt-1 leading-snug" style={{ color: 'var(--mute)' }}>{locked ? 'Hold your card to the light.' : EDITIONS[e].blurb}</div></div>
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-col gap-3"><div className="micro">Effect intensity</div>
                  <Seg label="Effects" value={b.effect} onChange={(v) => patchBranding({ effect: v })} options={[{ id: 'none', label: 'Calm' }, { id: 'subtle', label: 'Subtle' }, { id: 'full', label: 'Full' }]} />
                </div>
              </>)}

              {tab === 'brand' && (<>
                <div className="flex flex-col gap-3"><div className="micro">Accent colour</div>
                  <div className="flex gap-3 flex-wrap items-center">
                    {ACCENTS.map((a) => <button key={a} aria-label={`Accent ${a}`} aria-pressed={b.accent.toLowerCase() === a.toLowerCase()} onClick={() => patchBranding({ accent: a })} className="w-10 h-10 rounded-full" style={{ background: a, boxShadow: b.accent.toLowerCase() === a.toLowerCase() ? '0 0 0 2px #0e0e14, 0 0 0 4px #fff' : 'inset 0 0 0 1px rgba(255,255,255,.2)' }} />)}
                    <label className="w-10 h-10 rounded-full grid place-items-center cursor-pointer relative overflow-hidden" style={{ background: 'conic-gradient(#f66,#fd6,#6f9,#6df,#96f,#f6c,#f66)' }} aria-label="Custom colour"><input type="color" value={b.accent} onChange={(e) => patchBranding({ accent: e.target.value })} className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" /></label>
                  </div>
                </div>
                <div className="flex flex-col gap-3"><div className="micro">Emblem</div>
                  <div className="grid grid-cols-4 gap-3">{EMBLEM_IDS.map((id) => <button key={id} aria-label={`Emblem ${id}`} aria-pressed={b.emblem === id} onClick={() => patchBranding({ emblem: id })} className="aspect-square rounded-2xl grid place-items-center" style={{ border: `1px solid ${b.emblem === id ? '#fff' : 'var(--line)'}`, background: b.emblem === id ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.02)' }}><Emblem id={id} className="w-9 h-9" /></button>)}</div>
                </div>
                <Field label="Signature"><input className="input" maxLength={22} value={b.signature} onChange={(e) => patchBranding({ signature: e.target.value })} placeholder="How you sign off" /></Field>
              </>)}

              {tab === 'story' && (<>
                <Field label={`Biography · ${card.bio.length}/${LIMITS.bio}`}><textarea className="input" rows={4} maxLength={LIMITS.bio} value={card.bio} onChange={(e) => patch({ bio: e.target.value })} placeholder="A few lines about you" /></Field>
                <ChipEditor label="Skills" items={card.skills} onChange={(v) => patch({ skills: v })} placeholder="e.g. Product design" />
                <ChipEditor label="Interests" items={card.interests} onChange={(v) => patch({ interests: v })} placeholder="e.g. Climbing" />
                <div className="flex flex-col gap-3">
                  <div className="micro flex justify-between"><span>Achievements</span><span>{card.achievements.length}/{LIMITS.achievements}</span></div>
                  {card.achievements.map((a, i) => <div key={i} className="panel flex items-center gap-3 p-3 pl-4"><span className="flex-1 text-[15px]">{a}</span><button className="iconbtn" style={{ width: 36, height: 36 }} aria-label={`Remove ${a}`} onClick={() => patch({ achievements: card.achievements.filter((_, j) => j !== i) })}><Icon n="x" size={15} /></button></div>)}
                  <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const t = ach.trim(); if (t && card.achievements.length < LIMITS.achievements) { patch({ achievements: [...card.achievements, t.slice(0, LIMITS.achievement)] }); setAch(''); } }}>
                    <input className="input" maxLength={LIMITS.achievement} value={ach} onChange={(e) => setAch(e.target.value)} placeholder="e.g. Won a hackathon" />
                    <button className="iconbtn flex-none" type="submit" aria-label="Add achievement"><Icon n="plus" /></button>
                  </form>
                </div>
              </>)}

              {tab === 'work' && (<>
                <div className="flex flex-col gap-3">
                  <div className="micro flex justify-between"><span>Projects</span><span>{card.projects.length}/{LIMITS.projects}</span></div>
                  {card.projects.map((p) => (
                    <div key={p.id} className="panel overflow-hidden">
                      <button className="w-full flex items-center gap-3 p-3 text-left" onClick={() => setOpenProj(openProj === p.id ? null : p.id)} aria-expanded={openProj === p.id}>
                        <span className="w-10 h-10 rounded-xl grid place-items-center text-lg" style={{ background: 'rgba(255,255,255,.07)' }}>{p.icon}</span>
                        <span className="flex-1 min-w-0"><span className="block font-medium truncate">{p.name || 'Untitled project'}</span>{p.url && <span className="block text-xs truncate" style={{ color: 'var(--mute)' }}>{hostOf(p.url)}</span>}</span>
                        <Icon n={openProj === p.id ? 'up' : 'next'} size={18} />
                      </button>
                      {openProj === p.id && (
                        <div className="flex flex-col gap-4 p-4 pt-1 enter">
                          <Field label="Name"><input className="input" maxLength={LIMITS.projName} value={p.name} onChange={(e) => setProj(p.id, { name: e.target.value })} /></Field>
                          <Field label="Description"><textarea className="input" rows={2} maxLength={LIMITS.projDesc} value={p.description} onChange={(e) => setProj(p.id, { description: e.target.value })} /></Field>
                          <div className="flex flex-col gap-2"><div className="micro">Icon</div><div className="flex flex-wrap gap-2">{ICONS.map((i) => <button key={i} className="chip justify-center !px-0 w-10" aria-pressed={p.icon === i} onClick={() => setProj(p.id, { icon: i })}>{i}</button>)}</div></div>
                          <Field label="Link (https://…)"><input className="input" inputMode="url" autoCapitalize="none" value={p.url ?? ''} onChange={(e) => setProj(p.id, { url: e.target.value })} onBlur={(e) => { const u = safeUrl(e.target.value); setProj(p.id, { url: u || undefined }); }} placeholder="myapp.com" /></Field>
                          <button className="btn btn-danger" onClick={() => patch({ projects: card.projects.filter((x) => x.id !== p.id) })}><Icon n="trash" size={17} />Remove project</button>
                        </div>
                      )}
                    </div>
                  ))}
                  {card.projects.length < LIMITS.projects && <button className="btn btn-ghost" onClick={addProj}><Icon n="plus" size={18} />Add a project</button>}
                </div>
                <LinksEditor />
              </>)}
              <button className="btn btn-quiet self-center" onClick={() => nav('/me')}>More in settings</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LinksEditor() {
  const card = useMe((s) => s.card)!, patch = useMe((s) => s.patch);
  const [label, setLabel] = useState(''); const [url, setUrl] = useState(''); const [err, setErr] = useState('');
  const add = () => { const u = safeUrl(url); if (!u) { setErr('Enter a valid https link or email'); return; } if (card.links.length >= LIMITS.links) return; patch({ links: [...card.links, { label: label.trim().slice(0, LIMITS.linkLabel) || hostOf(u), url: u }] }); setLabel(''); setUrl(''); setErr(''); };
  return (
    <div className="flex flex-col gap-3">
      <div className="micro flex justify-between"><span>Links</span><span>{card.links.length}/{LIMITS.links}</span></div>
      {card.links.map((l, i) => <div key={l.url} className="panel flex items-center gap-3 p-3 pl-4"><Icon n="link" size={17} /><span className="flex-1 min-w-0"><span className="block text-[15px] truncate">{l.label}</span><span className="block text-xs truncate" style={{ color: 'var(--mute)' }}>{hostOf(l.url)}</span></span><button className="iconbtn" style={{ width: 36, height: 36 }} aria-label={`Remove ${l.label}`} onClick={() => patch({ links: card.links.filter((_, j) => j !== i) })}><Icon n="x" size={15} /></button></div>)}
      {card.links.length < LIMITS.links && (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2"><input className="input" style={{ flex: '0 0 36%' }} maxLength={LIMITS.linkLabel} placeholder="Label" value={label} onChange={(e) => setLabel(e.target.value)} /><input className="input" inputMode="url" autoCapitalize="none" placeholder="github.com/you" value={url} onChange={(e) => { setUrl(e.target.value); setErr(''); }} /></div>
          {err && <div className="text-sm" style={{ color: '#ff9a9a' }}>{err}</div>}
          <button className="btn btn-ghost" onClick={add}><Icon n="plus" size={18} />Add link</button>
        </div>
      )}
    </div>
  );
}
