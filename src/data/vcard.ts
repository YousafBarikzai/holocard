import { Card, publicView } from './models';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
/** RFC 2426: lines are folded at 75 octets, without splitting a character. */
function fold(line: string): string {
  const enc = new TextEncoder(); let out = '', n = 0;
  for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 74) { out += '\r\n '; n = 1; } out += ch; n += b; }
  return out;
}
/** vCard 3.0, the version Android and iOS contacts both import reliably. Public fields only. */
export function toVCard(card: Card, opts: { photo?: boolean; compact?: boolean } = {}): string {
  const c = publicView(card), parts = c.name.split(' '), last = parts.length > 1 ? parts.pop()! : '';
  const l = ['BEGIN:VCARD', 'VERSION:3.0', `N:${esc(last)};${esc(parts.join(' '))};;;`, `FN:${esc(c.name)}`];
  if (c.preferredName) l.push(`NICKNAME:${esc(c.preferredName)}`);
  if (c.company) l.push(`ORG:${esc(c.company)}`);
  if (c.title) l.push(`TITLE:${esc(c.title)}`);
  if (c.contact.phone) l.push(`TEL;TYPE=CELL:${c.contact.phone}`);
  if (c.contact.email) l.push(`EMAIL;TYPE=INTERNET:${c.contact.email}`);
  if (c.contact.website) l.push(`URL:${c.contact.website}`);
  if (c.contact.location) l.push(`ADR;TYPE=WORK:;;;${esc(c.contact.location)};;;`);
  if (!opts.compact) {
    for (const x of c.links) if (x.url.startsWith('https:')) l.push(`URL:${x.url}`);
    if (c.intro) l.push(`NOTE:${esc(c.intro)}`);
    const m = opts.photo ? c.photo.match(/^data:image\/(jpeg|png);base64,(.+)$/) : null;
    if (m) l.push(`PHOTO;ENCODING=b;TYPE=${m[1].toUpperCase()}:${m[2]}`);
  }
  return [...l, 'END:VCARD', ''].map(fold).join('\r\n');
}
export function download(name: string, text: string, type: string) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export const fileName = (s: string) => s.normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'contact';
export const downloadVCard = (c: Card, photo = true) => download(`${fileName(c.name)}.vcf`, toVCard(c, { photo }), 'text/vcard;charset=utf-8');
