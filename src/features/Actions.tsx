import { useState } from 'react';
import { Card, hostOf, telHref } from '../data/models';
import { downloadVCard } from '../data/vcard';
import { copyText } from '../data/exports';
import { useUI } from '../data/store';
import { Sheet } from '../ui/ui';

const SOCIAL: [RegExp, string][] = [[/(^|\.)linkedin\.com$/, 'LinkedIn'], [/(^|\.)github\.com$/, 'GitHub'], [/(^|\.)(x|twitter)\.com$/, 'X'], [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)behance\.net$/, 'Behance'], [/(^|\.)dribbble\.com$/, 'Dribbble'], [/(^|\.)youtube\.com$/, 'YouTube'], [/(^|\.)medium\.com$/, 'Medium']];
export const socials = (c: Card) => c.links.flatMap((l) => { const m = l.url.startsWith('https:') && SOCIAL.find(([r]) => r.test(hostOf(l.url))); return m ? [{ name: m[1], url: l.url }] : []; });
export const mailto = (email: string, subject = '', body = '') => `mailto:${email}${subject || body ? `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : ''}`;

export function useCopy() { const say = useUI((s) => s.say); return async (text: string, what: string) => say((await copyText(text)) ? `${what} copied` : 'Copying is blocked by this browser.'); }

/** Expects a public view: it can only ever offer what it is given. */
export function CopySheet({ card: c, onClose }: { card: Card; onClose: () => void }) {
  const copy = useCopy();
  const rows = ([['Name', c.name], ['Title', c.title], ['Company', c.company], ['Email', c.contact.email], ['Phone', c.contact.phone], ['Website', c.contact.website], ['Location', c.contact.location], ...c.links.map((l) => [l.label, l.url])] as [string, string][]).filter((r) => r[1]);
  return <Sheet title="Copy details" onClose={onClose}><div className="box">{rows.map(([k, v], i) => <div className="li" key={i}><div className="sp"><div className="small mute">{k}</div><div style={{ overflowWrap: 'anywhere' }}>{v}</div></div><button className="btn alt" style={{ minHeight: 44 }} aria-label={`Copy ${k.toLowerCase()}`} onClick={() => copy(v, k)}>Copy</button></div>)}</div></Sheet>;
}

/** Website, email, call, social profiles, copy and save. Only approved fields exist on a public view. */
export function SmartActions({ card: c }: { card: Card }) {
  const [copying, setCopying] = useState(false), { email, phone, website } = c.contact, ext = { target: '_blank', rel: 'noopener noreferrer' };
  const primary = email || phone;
  return (
    <>
      <div className="p-actions">
        {email && <a className="cta" href={mailto(email, 'Great to connect', `Hello ${c.preferredName || c.name.split(' ')[0]},\n\n`)}>Email</a>}
        {phone && <a className="cta" href={telHref(phone)}>Call</a>}
        {website && <a className="cta alt" href={website} {...ext}>Website</a>}
        <button className={`cta${primary ? ' alt' : ''}`} onClick={() => downloadVCard(c)}>Save to phone</button>
      </div>
      <div className="p-minor">
        {socials(c).map((s) => <a key={s.url} href={s.url} {...ext}>{s.name}</a>)}
        <button type="button" onClick={() => setCopying(true)}>Copy details</button>
      </div>
      {copying && <CopySheet card={c} onClose={() => setCopying(false)} />}
    </>
  );
}
