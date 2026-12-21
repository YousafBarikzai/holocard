import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CardProfile, SharePrefs, DEFAULT_PREFS, VaultEntry, EditionId, Branding, normalizeCard } from './models';

interface MeState {
  card: CardProfile | null;
  prefs: SharePrefs;
  lastSaved: number;
  setCard: (c: CardProfile) => void;
  patch: (p: Partial<CardProfile>) => void;
  patchBranding: (b: Partial<Branding>) => void;
  setPrefs: (p: Partial<SharePrefs>) => void;
  clear: () => void;
}
export const useMe = create<MeState>()(persist((set, get) => ({
  card: null, prefs: DEFAULT_PREFS, lastSaved: 0,
  setCard: (card) => set({ card, lastSaved: Date.now() }),
  patch: (p) => { const c = get().card; if (c) set({ card: normalizeCardLoose({ ...c, ...p }), lastSaved: Date.now() }); },
  patchBranding: (b) => { const c = get().card; if (c) set({ card: normalizeCardLoose({ ...c, branding: { ...c.branding, ...b } }), lastSaved: Date.now() }); },
  setPrefs: (p) => set({ prefs: { ...get().prefs, ...p } }),
  clear: () => set({ card: null, prefs: DEFAULT_PREFS })
}), { name: 'hc.me.v1', version: 1, partialize: (s) => ({ card: s.card, prefs: s.prefs }) }));

/** While typing we keep text as-is (only length/shape guarded) so spaces and partial words survive. */
function normalizeCardLoose(c: CardProfile): CardProfile {
  const n = normalizeCard(c);
  return { ...n, displayName: String(c.displayName ?? '').replace(/[<>]/g, '').slice(0, 32), nickname: String(c.nickname ?? '').replace(/[<>]/g, '').slice(0, 24),
    tagline: String(c.tagline ?? '').replace(/[<>]/g, '').slice(0, 64), bio: String(c.bio ?? '').replace(/[<>]/g, '').slice(0, 280),
    branding: { ...n.branding, monogram: String(c.branding.monogram ?? '').replace(/[<>]/g, '').toUpperCase().slice(0, 3), signature: String(c.branding.signature ?? '').replace(/[<>]/g, '').slice(0, 22) },
    projects: c.projects.slice(0, 6).map((p) => ({ ...p, url: p.url ? p.url : undefined })), links: c.links.slice(0, 6) };
}

interface VaultState {
  entries: VaultEntry[];
  add: (card: CardProfile, source?: VaultEntry['source']) => 'added' | 'updated';
  remove: (id: string) => VaultEntry | undefined;
  restore: (e: VaultEntry) => void;
  toggleFav: (id: string) => void;
  replaceAll: (e: VaultEntry[]) => void;
  clear: () => void;
}
export const vaultActions = (set: any, get: any): Omit<VaultState, 'entries'> => ({
  add: (card, source = 'link') => {
    const ex = get().entries.find((e: VaultEntry) => e.card.id === card.id);
    if (ex) { set({ entries: get().entries.map((e: VaultEntry) => e.card.id === card.id ? { ...e, card, savedAt: new Date().toISOString() } : e) }); return 'updated'; }
    set({ entries: [{ card, savedAt: new Date().toISOString(), favourite: false, source }, ...get().entries] }); return 'added';
  },
  remove: (id) => { const e = get().entries.find((x: VaultEntry) => x.card.id === id); set({ entries: get().entries.filter((x: VaultEntry) => x.card.id !== id) }); return e; },
  restore: (e) => set({ entries: [e, ...get().entries.filter((x: VaultEntry) => x.card.id !== e.card.id)].sort((a: VaultEntry, b: VaultEntry) => b.savedAt.localeCompare(a.savedAt)) }),
  toggleFav: (id) => set({ entries: get().entries.map((e: VaultEntry) => e.card.id === id ? { ...e, favourite: !e.favourite } : e) }),
  replaceAll: (entries) => set({ entries }),
  clear: () => set({ entries: [] })
});
export const useVault = create<VaultState>()(persist((set, get) => ({ entries: [], ...vaultActions(set, get) }), { name: 'hc.vault.v1', version: 1 }));

export type MotionPref = 'system' | 'on' | 'off';
interface SettingsState {
  gyro: boolean; motion: MotionPref; unlocked: EditionId[]; onboarded: boolean;
  set: (p: Partial<Pick<SettingsState, 'gyro' | 'motion' | 'onboarded'>>) => void;
  unlock: (id: EditionId) => void;
  reset: () => void;
}
export const useSettings = create<SettingsState>()(persist((set, get) => ({
  gyro: true, motion: 'system', unlocked: [], onboarded: false,
  set: (p) => set(p),
  unlock: (id) => { if (!get().unlocked.includes(id)) set({ unlocked: [...get().unlocked, id] }); },
  reset: () => set({ gyro: true, motion: 'system', unlocked: [], onboarded: false })
}), { name: 'hc.settings.v1', version: 1 }));

export function useReduceMotion(): boolean {
  const m = useSettings((s) => s.motion);
  if (m === 'on') return true;
  if (m === 'off') return false;
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
