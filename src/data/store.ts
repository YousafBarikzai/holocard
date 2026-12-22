import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { blankCard, Brand, Card, clean, Contact, isDay, LIMITS, newId, normalizeBrand, normalizeCard, normalizeContact, Style } from './models';
import { contactFromV1, fromV1 } from './legacy';

export const KEYS = { identities: 'hc.identities.v2', contacts: 'hc.contacts.v2', settings: 'hc.settings.v2', brands: 'hc.brands.v1' };
export const LEGACY_KEYS = { me: 'hc.me.v1', vault: 'hc.vault.v1', settings: 'hc.settings.v1' };

/** v1 data is read once to seed v2 and deliberately left in place, so nothing is lost by upgrading. */
export const readLegacy = (key: string): any => { try { return JSON.parse(localStorage.getItem(key) ?? 'null')?.state ?? null; } catch { return null; } };

/* A full disk must never crash the editor: report it instead. */
let warned = false;
const storage = createJSONStorage(() => ({
  getItem: (k) => localStorage.getItem(k), removeItem: (k) => localStorage.removeItem(k),
  setItem: (k, v) => { try { localStorage.setItem(k, v); warned = false; } catch { if (!warned) { warned = true; setTimeout(() => useUI.getState().say('Storage is full, so this change is not saved. Remove a photo or project image.')); } } }
}));

interface Toast { id: number; text: string; action?: { label: string; run: () => void } }
export const useUI = create<{ toast: Toast | null; arrival: boolean; say: (text: string, action?: Toast['action']) => void; dismiss: () => void }>((set) => ({
  toast: null, arrival: false, say: (text, action) => set({ toast: { id: Date.now() + Math.random(), text, action } }), dismiss: () => set({ toast: null })
}));

interface IdentityState {
  cards: Card[]; activeId: string;
  add: (c: Card) => void; setActive: (id: string) => void; remove: (id: string) => void;
  patch: (p: Partial<Card>) => void; patchStyle: (p: Partial<Style>) => void; duplicate: (id: string, over: Partial<Card>) => void; replaceAll: (cards: Card[], activeId?: string) => void;
}
const seedCards = (): { cards: Card[]; activeId: string } => {
  const m = readLegacy(LEGACY_KEYS.me); if (!m?.card?.displayName) return { cards: [], activeId: '' };
  const c = fromV1(m.card, m.prefs); return { cards: [c], activeId: c.id };
};
export const useIdentities = create<IdentityState>()(persist((set, get) => {
  const edit = (fn: (c: Card) => Card) => set({ cards: get().cards.map((c) => (c.id === get().activeId ? { ...fn(c), updatedAt: new Date().toISOString() } : c)) });
  return {
    ...seedCards(),
    add: (c) => set({ cards: [...get().cards, c], activeId: c.id }),
    setActive: (activeId) => set({ activeId }),
    remove: (id) => { const cards = get().cards.filter((c) => c.id !== id); set({ cards, activeId: get().activeId === id ? cards[0]?.id ?? '' : get().activeId }); },
    patch: (p) => edit((c) => ({ ...c, ...p })), patchStyle: (p) => edit((c) => ({ ...c, style: { ...c.style, ...p } })),
    duplicate: (id, over) => { const src = get().cards.find((c) => c.id === id) ?? blankCard(); const c = { ...structuredClone(src), ...over, id: newId(), shareId: newId(), reviewed: [], updatedAt: new Date().toISOString() }; set({ cards: [...get().cards, c], activeId: c.id }); },
    replaceAll: (cards, activeId) => set({ cards, activeId: cards.some((c) => c.id === activeId) ? activeId! : cards[0]?.id ?? '' })
  };
}, { name: KEYS.identities, version: 2, storage, partialize: ({ cards, activeId }) => ({ cards, activeId }),
  // Stored cards from earlier releases gain any new fields with safe defaults.
  merge: (saved: any, now) => (Array.isArray(saved?.cards) ? { ...now, cards: saved.cards.map(normalizeCard), activeId: saved.activeId } : now) }));
export const useActive = () => useIdentities((s) => s.cards.find((c) => c.id === s.activeId) ?? s.cards[0]) as Card | undefined;

export const DEFAULT_CATEGORIES = ['Client', 'Prospect', 'Partner', 'Event'];
export interface ContactState {
  contacts: Contact[]; categories: string[];
  save: (card: Card, source?: Contact['source']) => 'added' | 'updated'; remove: (id: string) => Contact | undefined; restore: (c: Contact) => void;
  toggleFav: (id: string) => void; toggleCategory: (id: string, cat: string) => void; addCategory: (cat: string) => void; removeCategory: (cat: string) => void;
  addTag: (id: string, tag: string) => void; removeTag: (id: string, tag: string) => void;
  addFollowUp: (id: string, text: string, due: string) => void; toggleFollowUp: (id: string, f: string) => void; removeFollowUp: (id: string, f: string) => void;
  addNote: (id: string, text: string) => void; removeNote: (id: string, note: string) => void; replaceAll: (contacts: Contact[], categories: string[]) => void;
}
export const contactActions = (set: (p: Partial<ContactState>) => void, get: () => ContactState): Omit<ContactState, 'contacts' | 'categories'> => {
  const edit = (id: string, fn: (c: Contact) => Partial<Contact>) => set({ contacts: get().contacts.map((c) => (c.id === id ? { ...c, ...fn(c) } : c)) });
  return {
    save: (card, source = 'link') => {
      const id = card.id, now = new Date().toISOString(), old = get().contacts.find((c) => c.id === id);
      if (old) { edit(id, (c) => ({ card, history: old.card.updatedAt === card.updatedAt ? c.history : [{ at: now, text: 'Card updated from a newer link' }, ...c.history] })); return 'updated'; }
      set({ contacts: [{ id, card, savedAt: now, favourite: false, categories: [], tags: [], notes: [], followUps: [], history: [], source }, ...get().contacts] }); return 'added';
    },
    remove: (id) => { const c = get().contacts.find((x) => x.id === id); set({ contacts: get().contacts.filter((x) => x.id !== id) }); return c; },
    restore: (c) => set({ contacts: [c, ...get().contacts.filter((x) => x.id !== c.id)] }),
    toggleFav: (id) => edit(id, (c) => ({ favourite: !c.favourite })),
    toggleCategory: (id, cat) => edit(id, (c) => ({ categories: c.categories.includes(cat) ? c.categories.filter((x) => x !== cat) : [...c.categories, cat] })),
    addCategory: (cat) => { const t = clean(cat, 24); if (t && !get().categories.some((c) => c.toLowerCase() === t.toLowerCase())) set({ categories: [...get().categories, t] }); },
    removeCategory: (cat) => set({ categories: get().categories.filter((c) => c !== cat), contacts: get().contacts.map((c) => ({ ...c, categories: c.categories.filter((x) => x !== cat) })) }),
    addTag: (id, tag) => { const t = clean(tag, LIMITS.tag); if (t) edit(id, (c) => (c.tags.length >= LIMITS.tags || c.tags.some((x) => x.toLowerCase() === t.toLowerCase()) ? {} : { tags: [...c.tags, t] })); },
    removeTag: (id, tag) => edit(id, (c) => ({ tags: c.tags.filter((x) => x !== tag) })),
    addFollowUp: (id, text, due) => { const t = clean(text, LIMITS.item); if (t && isDay(due)) edit(id, (c) => ({ followUps: [...c.followUps, { id: newId(), text: t, due, done: '' }] })); },
    toggleFollowUp: (id, f) => edit(id, (c) => { const x = c.followUps.find((y) => y.id === f); if (!x) return {}; const done = x.done ? '' : new Date().toISOString();
      return { followUps: c.followUps.map((y) => (y.id === f ? { ...y, done } : y)), history: done ? [{ at: done, text: `Followed up: ${x.text}` }, ...c.history] : c.history.filter((h) => h.at !== x.done) }; }),
    removeFollowUp: (id, f) => edit(id, (c) => ({ followUps: c.followUps.filter((y) => y.id !== f) })),
    addNote: (id, text) => { const t = text.trim().slice(0, LIMITS.note); if (t) edit(id, (c) => ({ notes: [{ id: newId(), text: t, at: new Date().toISOString() }, ...c.notes] })); },
    removeNote: (id, note) => edit(id, (c) => ({ notes: c.notes.filter((n) => n.id !== note) })),
    replaceAll: (contacts, categories) => set({ contacts, categories })
  };
};
export const useContacts = create<ContactState>()(persist((set, get) => ({
  contacts: (readLegacy(LEGACY_KEYS.vault)?.entries ?? []).map(contactFromV1).filter((c: Contact) => c.card.name), categories: DEFAULT_CATEGORIES, ...contactActions(set, get)
}), { name: KEYS.contacts, version: 2, storage, partialize: ({ contacts, categories }) => ({ contacts, categories }) as ContactState,
  merge: (saved: any, now) => (Array.isArray(saved?.contacts) ? { ...now, contacts: saved.contacts.map(normalizeContact), categories: Array.isArray(saved.categories) ? saved.categories : now.categories } : now) }));

/** Reusable brand settings, stored on this device and applied to any card. */
export const useBrands = create<{ brands: Brand[]; saveFrom: (c: Card, name: string) => void; remove: (id: string) => void; replaceAll: (b: Brand[]) => void }>()(persist((set, get) => ({
  brands: [],
  saveFrom: (c, name) => set({ brands: [...get().brands, normalizeBrand({ id: newId(), name, logo: c.logo, photo: c.photo, monogram: c.monogram, tagline: c.tagline, primary: c.style.primary, secondary: c.style.secondary, font: c.style.font, tone: c.style.tone, template: c.style.template })] }),
  remove: (id) => set({ brands: get().brands.filter((b) => b.id !== id) }),
  replaceAll: (brands) => set({ brands })
}), { name: KEYS.brands, version: 1, storage, merge: (saved: any, now) => (Array.isArray(saved?.brands) ? { ...now, brands: saved.brands.map(normalizeBrand) } : now) }));
export const applyBrand = (card: Card, b: Brand): Partial<Card> => ({ logo: b.logo || card.logo, photo: b.photo || card.photo, monogram: b.monogram || card.monogram, tagline: b.tagline || card.tagline, style: { ...card.style, template: b.template, primary: b.primary, secondary: b.secondary, font: b.font, tone: b.tone } });

export type MotionPref = 'system' | 'on' | 'off';
const ls = readLegacy(LEGACY_KEYS.settings);
export const useSettings = create<{ gyro: boolean; motion: MotionPref; set: (p: { gyro?: boolean; motion?: MotionPref }) => void }>()(persist((set) => ({
  gyro: ls?.gyro !== false, motion: ['on', 'off'].includes(ls?.motion) ? ls.motion : 'system', set: (p) => set(p)
}), { name: KEYS.settings, version: 2, storage, partialize: ({ gyro, motion }) => ({ gyro, motion }) as any }));

const mq = matchMedia('(prefers-reduced-motion: reduce)');
export function useReduceMotion(): boolean {
  const sys = useSyncExternalStore((f) => { mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }, () => mq.matches);
  const m = useSettings((s) => s.motion);
  return m === 'on' || (m === 'system' && sys);
}

/* Write the migrated copy immediately, so it is stored even if the person changes nothing. */
if (!localStorage.getItem(KEYS.identities) && useIdentities.getState().cards.length) useIdentities.setState({});
if (!localStorage.getItem(KEYS.contacts) && useContacts.getState().contacts.length) useContacts.setState({});
