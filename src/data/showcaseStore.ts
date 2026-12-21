import { create } from 'zustand';
import { CardProfile, VaultEntry, EditionId } from './models';
import { SAMPLE_ME, SAMPLE_VAULT } from './samples';
import { vaultActions } from './store';

/** In-memory only. Never persisted, never mixed with real data. */
interface ShowcaseState {
  me: CardProfile; entries: VaultEntry[]; step: number; secretUnlocked: boolean; flipped: boolean;
  add: (card: CardProfile, source?: VaultEntry['source']) => 'added' | 'updated';
  remove: (id: string) => VaultEntry | undefined; restore: (e: VaultEntry) => void; toggleFav: (id: string) => void;
  replaceAll: (e: VaultEntry[]) => void; clear: () => void;
  setEdition: (e: EditionId) => void; setStep: (n: number) => void; setFlipped: (f: boolean) => void; unlockSecret: () => void; reset: () => void;
}
export const useShowcase = create<ShowcaseState>((set, get) => ({
  me: SAMPLE_ME, entries: SAMPLE_VAULT, step: 0, secretUnlocked: false, flipped: false,
  ...(vaultActions(set, get) as any),
  setEdition: (edition) => set({ me: { ...get().me, edition } }),
  setStep: (step) => set({ step }),
  setFlipped: (flipped) => set({ flipped }),
  unlockSecret: () => set({ secretUnlocked: true, me: { ...get().me, edition: 'singularity' } }),
  reset: () => set({ me: SAMPLE_ME, entries: SAMPLE_VAULT, step: 0, secretUnlocked: false, flipped: false })
}));
