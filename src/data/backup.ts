import { Contact, normalizeCard, clean, newId, LIMITS } from './models';
import { contactFromV1, fromV1 } from './legacy';
import { DEFAULT_CATEGORIES, KEYS, LEGACY_KEYS, useContacts, useIdentities, useSettings } from './store';
import { download } from './vcard';

export const exportData = () => {
  const { cards, activeId } = useIdentities.getState(), { contacts, categories } = useContacts.getState(), { gyro, motion } = useSettings.getState();
  return JSON.stringify({ app: 'holocard', version: 2, exportedAt: new Date().toISOString(), cards, activeId, contacts, categories, settings: { gyro, motion } }, null, 2);
};
export const downloadExport = () => download(`holocard-backup-${new Date().toISOString().slice(0, 10)}.json`, exportData(), 'application/json');

export function normalizeContact(e: any): Contact {
  const card = normalizeCard(e?.card), id = clean(e?.id, 40) || card.id;
  return { id, card: { ...card, id }, savedAt: isNaN(Date.parse(e?.savedAt)) ? new Date().toISOString() : e.savedAt, favourite: !!e?.favourite, source: e?.source === 'manual' ? 'manual' : 'import',
    categories: (Array.isArray(e?.categories) ? e.categories : []).map((c: unknown) => clean(c, 24)).filter(Boolean),
    notes: (Array.isArray(e?.notes) ? e.notes : []).map((n: any) => ({ id: newId(), text: String(n?.text ?? '').slice(0, LIMITS.note), at: isNaN(Date.parse(n?.at)) ? new Date().toISOString() : n.at })).filter((n: any) => n.text) };
}
/** Restores v1 and v2 backups. Merges: matching items are replaced, everything else is kept. */
export function importData(text: string): { cards: number; contacts: number } {
  const d = JSON.parse(text);
  if (d?.app !== 'holocard') throw new Error('This is not a HoloCard backup.');
  if (d.version !== 1 && d.version !== 2) throw new Error('This backup comes from a newer version of HoloCard.');
  const list = (v: any) => (Array.isArray(v) ? v.slice(0, 1000) : []);
  const cards = (d.version === 1 ? (d.me ? [fromV1(d.me, d.prefs)] : []) : list(d.cards).map(normalizeCard)).filter((c) => c.name);
  const contacts: Contact[] = (d.version === 1 ? list(d.vault).map(contactFromV1) : list(d.contacts).map(normalizeContact)).filter((c) => c.card.name);
  const I = useIdentities.getState(), C = useContacts.getState();
  if (cards.length) I.replaceAll([...I.cards.filter((c) => !cards.some((n) => n.id === c.id)), ...cards], d.activeId ?? cards[0].id);
  C.replaceAll([...contacts, ...C.contacts.filter((c) => !contacts.some((n) => n.id === c.id))],
    [...new Set([...(C.categories.length ? C.categories : DEFAULT_CATEGORIES), ...list(d.categories).map((c) => clean(c, 24)).filter(Boolean), ...contacts.flatMap((c) => c.categories)])]);
  return { cards: cards.length, contacts: contacts.length };
}
export function resetAll() {
  useIdentities.getState().replaceAll([]); useContacts.getState().replaceAll([], DEFAULT_CATEGORIES); useSettings.getState().set({ gyro: true, motion: 'system' });
  [...Object.values(KEYS), ...Object.values(LEGACY_KEYS)].forEach((k) => localStorage.removeItem(k));
}

let deferred: any = null; const subs = new Set<() => void>(); const emit = () => subs.forEach((f) => f());
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; emit(); });
window.addEventListener('appinstalled', () => { deferred = null; emit(); });
export const canInstall = () => !!deferred;
export const onInstallChange = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export async function promptInstall() { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; emit(); }
