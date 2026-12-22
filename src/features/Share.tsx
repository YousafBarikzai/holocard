import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Card, CONTACT_KEYS, ContactKey, normalizeCard, publicKeys, sectionTitle, SECTION_IDS, SECTION_TITLES } from '../data/models';
import { qrUrl, shareUrl } from '../data/codec';
import { downloadVCard, fileName, toVCard } from '../data/vcard';
import { resize } from '../data/image';
import { useUI } from '../data/store';
import { Seg, Sheet, Switch } from '../ui/ui';
import { CardImages } from './CardImage';

const CONTACT_LABEL: Record<ContactKey, string> = { email: 'Email', phone: 'Phone', website: 'Website', location: 'Location' };
export const needsReview = (c: Card) => !c.reviewed.length || publicKeys(c).some((k) => !c.reviewed.includes(k));
export const confirmed = (c: Card) => ['card', ...publicKeys(c)];
const filled = (c: Card, id: (typeof SECTION_IDS)[number]) => (id === 'intro' ? !!c.intro : id === 'contact' ? CONTACT_KEYS.some((k) => c.contact[k]) : c[id].length > 0);

/** Every item that could become public, with a switch. Nothing is shared until this has been confirmed. */
export function PublicChoices({ card, onPatch }: { card: Card; onPatch: (p: Partial<Card>) => void }) {
  const vis = (id: string) => card.sections.find((s) => s.id === id)!.visible;
  const setVis = (id: string, v: boolean) => onPatch({ sections: card.sections.map((s) => (s.id === id ? { ...s, visible: v } : s)) });
  const contact = CONTACT_KEYS.filter((k) => card.contact[k]), secs = card.sections.filter((s) => s.id !== 'contact' && filled(card, s.id));
  return (
    <div className="box">
      <div className="li"><div className="sp"><div className="h3">Name, title, company and tagline</div><div className="small mute">Always on the card</div></div></div>
      {contact.map((k) => <div className="li" key={k}><div className="sp"><div className="h3">{CONTACT_LABEL[k]}</div><div className="small mute" style={{ overflowWrap: 'anywhere' }}>{card.contact[k]}</div></div>
        <Switch label={`Make ${CONTACT_LABEL[k].toLowerCase()} public`} on={card.publicContact[k] && vis('contact')} set={(v) => onPatch({ publicContact: { ...(vis('contact') ? card.publicContact : { email: false, phone: false, website: false, location: false }), [k]: v }, ...(v ? { sections: card.sections.map((s) => (s.id === 'contact' ? { ...s, visible: true } : s)) } : {}) })} /></div>)}
      {secs.map((s) => <div className="li" key={s.id}><div className="sp"><div className="h3">{sectionTitle(card, s.id)}</div></div><Switch label={`Make ${SECTION_TITLES[s.id].toLowerCase()} public`} on={s.visible} set={(v) => setVis(s.id, v)} /></div>)}
    </div>
  );
}

export function ShareBody({ card: raw, onPatch }: { card: Card; onPatch?: (p: Partial<Card>) => void }) {
  const card = useMemo(() => normalizeCard(raw), [raw]), say = useUI((s) => s.say);
  const unreviewed = !!onPatch && needsReview(card);
  const [editing, setEditing] = useState(unreviewed), [mode, setMode] = useState<'profile' | 'contact'>('profile');
  const [withPhoto, setWithPhoto] = useState(false), [images, setImages] = useState<{ photo?: string; logo?: string }>(), [svg, setSvg] = useState('');
  useEffect(() => {
    let on = true; setImages(undefined);
    if (withPhoto) (async () => { const photo = card.photo ? await resize(card.photo, 128, { q: 0.6 }) : '', logo = card.logo ? await resize(card.logo, 128, { type: 'image/webp', q: 0.7 }) : ''; if (on) setImages({ photo, logo }); })().catch(() => on && setWithPhoto(false));
    return () => { on = false; };
  }, [withPhoto, card.photo, card.logo]);

  const link = useMemo(() => shareUrl(card, images), [card, images]), qr = useMemo(() => qrUrl(card), [card]);
  const qrText = mode === 'profile' ? qr.url : toVCard(card, { compact: true });
  const qrOpts = useMemo(() => ({ margin: 4, errorCorrectionLevel: qrText.length < 350 ? ('M' as const) : ('L' as const), color: { dark: '#000000', light: '#ffffff' } }), [qrText]);
  useEffect(() => { let on = true; QRCode.toString(qrText, { ...qrOpts, type: 'svg' }).then((s) => on && setSvg(s)).catch(() => on && setSvg('')); return () => { on = false; }; }, [qrText, qrOpts]);

  if (editing && onPatch) return (
    <div className="stack">
      <p className="mute">Choose what people can see on “{card.label}”. Anything switched off stays on this device and is left out of the link, the QR code and the contact file.</p>
      <PublicChoices card={card} onPatch={onPatch} />
      <button className="btn" onClick={() => { onPatch({ reviewed: confirmed(card) }); setEditing(false); }}>Confirm and share</button>
    </div>
  );
  const copy = async () => { try { await navigator.clipboard.writeText(link); say('Link copied'); } catch { say('Copying is blocked by this browser. Use Share instead.'); } };
  const native = async () => { try { await navigator.share({ title: card.name, text: [card.name, card.title].filter(Boolean).join(', '), url: link }); } catch { /* closed */ } };
  const savePng = async () => { const a = document.createElement('a'); a.href = await QRCode.toDataURL(qrText, { ...qrOpts, width: 1200 }); a.download = `${fileName(card.name)}-qr.png`; a.click(); };
  const missing = qr.omitted.map((id) => sectionTitle(card, id).toLowerCase());
  return (
    <div className="stack">
      <Seg label="QR code type" value={mode} set={setMode} options={[['profile', 'Profile'], ['contact', 'Phone contact']]} />
      <div className="qr" role="img" aria-label={mode === 'profile' ? `QR code that opens ${card.name}'s profile` : `QR code that adds ${card.name} to a phone's contacts`} dangerouslySetInnerHTML={{ __html: svg }} />
      <p className="small mute" style={{ textAlign: 'center' }}>{mode === 'profile' ? 'Scan with a phone camera to open the profile.' : 'Scan to add these contact details straight to a phone. Works without internet.'}{mode === 'profile' && missing.length > 0 && ` To keep it easy to scan, this code leaves out ${missing.join(', ')}. The link includes everything.`}</p>
      <div className="bar">{'share' in navigator && <button className="btn" style={{ flex: 1 }} onClick={native}>Share link</button>}<button className={`btn${'share' in navigator ? ' alt' : ''}`} style={{ flex: 1 }} onClick={copy}>Copy link</button></div>
      <div className="box">
        <button className="li" onClick={savePng}><span className="sp h3">Save QR code as an image</span></button>
        <button className="li" onClick={() => downloadVCard(card)}><span className="sp"><span className="h3">Download contact file</span><br /><span className="small mute">vCard, opens in any address book</span></span></button>
        {(card.photo || card.logo) && onPatch && <div className="li"><div className="sp"><div className="h3">Include photo and logo in the link</div><div className="small mute">Adds a small copy, which makes the link much longer. Never in the QR code.</div></div><Switch label="Include photo and logo in the link" on={withPhoto} set={setWithPhoto} /></div>}
        {onPatch && <button className="li" onClick={() => setEditing(true)}><span className="sp h3">Change what is public</span></button>}
      </div>
      <CardImages card={card} />
      <p className="info"><b>Links are snapshots.</b> The link itself carries a copy of this profile as it is now. Nothing is uploaded, and later edits do not reach people who already have it. Send a new link when your details change. Anyone holding a link can open it, and it cannot be recalled.</p>
    </div>
  );
}
export const ShareSheet = ({ card, onPatch, onClose }: { card: Card; onPatch?: (p: Partial<Card>) => void; onClose: () => void }) => <Sheet title="Share" onClose={onClose}><ShareBody card={card} onPatch={onPatch} /></Sheet>;
