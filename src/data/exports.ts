import { Card, Contact, hostOf, publicView } from './models';
import { download, toVCard } from './vcard';

/** Spreadsheet cells that begin like a formula are neutralised. */
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) && !/^\+[\d ()-]+$/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;
export function contactsCsv(list: Contact[]): string {
  const head = ['Name', 'Title', 'Company', 'Email', 'Phone', 'Website', 'Location', 'Categories', 'Tags', 'Favourite', 'Saved', 'Next follow-up', 'Private notes'];
  const rows = list.map((c) => { const k = c.card.contact, next = c.followUps.filter((f) => !f.done).sort((a, b) => a.due.localeCompare(b.due))[0];
    return [c.card.name, c.card.title, c.card.company, k.email, k.phone, k.website, k.location, c.categories.join('; '), c.tags.join('; '), c.favourite ? 'Yes' : '', c.savedAt.slice(0, 10), next ? `${next.due} ${next.text}` : '', c.notes.map((n) => `${n.at.slice(0, 10)}: ${n.text}`).join('\n')]; });
  return '\ufeff' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}
export const downloadCsv = (list: Contact[]) => download('holocard-contacts.csv', contactsCsv(list), 'text/csv;charset=utf-8');
export const downloadAllVCards = (list: Contact[]) => download('holocard-contacts.vcf', list.map((c) => toVCard(c.card)).join(''), 'text/vcard;charset=utf-8');

const ics = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
/** An all-day calendar entry with an alarm, so the phone's own calendar does the reminding. */
export function followUpIcs(name: string, text: string, due: string, uid: string, now = new Date()): string {
  const day = due.replace(/-/g, ''), end = new Date(due + 'T00:00:00Z'); end.setUTCDate(end.getUTCDate() + 1);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HoloCard//EN', 'BEGIN:VEVENT', `UID:${uid}@holocard`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${end.toISOString().slice(0, 10).replace(/-/g, '')}`, `SUMMARY:${ics(`Follow up with ${name}`)}`, `DESCRIPTION:${ics(text)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Follow up', 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}

/** A plain-text portfolio summary for an email or message. Public information only. */
export function summaryText(card: Card, link: string): string {
  const c = publicView(card);
  return [[c.name, c.title, c.company].filter(Boolean).join(', '), c.tagline, c.intro,
    c.services.length ? `Services: ${c.services.map((s) => s.name).join(', ')}` : '',
    c.projects.length ? `Selected work:\n${c.projects.slice(0, 4).map((p) => `• ${p.name}${p.outcome || p.description ? ': ' + (p.outcome || p.description) : ''}${p.url ? ` (${hostOf(p.url)})` : ''}`).join('\n')}` : '',
    c.achievements.length ? `Highlights:\n${c.achievements.slice(0, 3).map((a) => '• ' + a).join('\n')}` : '',
    `Full portfolio: ${link}`].filter(Boolean).join('\n\n');
}
export async function copyText(text: string): Promise<boolean> { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } }
