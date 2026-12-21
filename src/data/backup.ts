import { normalizeCard, CardProfile, VaultEntry, DEFAULT_PREFS } from './models';
import { useMe, useVault, useSettings } from './store';

export function exportData(): string {
  const me = useMe.getState(), vault = useVault.getState(), st = useSettings.getState();
  return JSON.stringify({ app: 'holocard', version: 1, exportedAt: new Date().toISOString(), me: me.card, prefs: me.prefs, vault: vault.entries, settings: { gyro: st.gyro, motion: st.motion, unlocked: st.unlocked } }, null, 2);
}

export function downloadExport() {
  const blob = new Blob([exportData()], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `holocard-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function importData(text: string): { me: boolean; cards: number } {
  const d = JSON.parse(text);
  if (!d || d.app !== 'holocard' || typeof d.version !== 'number') throw new Error('Not a HoloCard backup file');
  let me = false, cards = 0;
  if (d.me && typeof d.me === 'object') { useMe.getState().setCard(normalizeCard(d.me)); me = true; }
  if (d.prefs && typeof d.prefs === 'object') useMe.getState().setPrefs(Object.fromEntries(Object.keys(DEFAULT_PREFS).map((k) => [k, d.prefs[k] !== false])));
  if (Array.isArray(d.vault)) {
    for (const e of d.vault.slice(0, 500)) {
      const card: CardProfile = normalizeCard(e?.card);
      if (!card.displayName) continue;
      useVault.getState().add(card, 'import'); cards++;
      if (e.favourite) { const cur = useVault.getState().entries.find((x: VaultEntry) => x.card.id === card.id); if (cur && !cur.favourite) useVault.getState().toggleFav(card.id); }
    }
  }
  const s = d.settings;
  if (s && typeof s === 'object') {
    if (Array.isArray(s.unlocked) && s.unlocked.includes('singularity')) useSettings.getState().unlock('singularity');
    if (typeof s.gyro === 'boolean') useSettings.getState().set({ gyro: s.gyro });
    if (['system', 'on', 'off'].includes(s.motion)) useSettings.getState().set({ motion: s.motion });
  }
  if (me) useSettings.getState().set({ onboarded: true });
  return { me, cards };
}

export function resetAll() {
  useMe.getState().clear(); useVault.getState().clear(); useSettings.getState().reset();
  ['hc.me.v1', 'hc.vault.v1', 'hc.settings.v1'].forEach((k) => localStorage.removeItem(k));
}

/* PWA install prompt */
let deferred: any = null; const subs = new Set<() => void>();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; subs.forEach((f) => f()); });
  window.addEventListener('appinstalled', () => { deferred = null; subs.forEach((f) => f()); });
}
export const canInstall = () => !!deferred;
export const onInstallChange = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export async function promptInstall(): Promise<boolean> { if (!deferred) return false; deferred.prompt(); const r = await deferred.userChoice; deferred = null; subs.forEach((f) => f()); return r.outcome === 'accepted'; }
