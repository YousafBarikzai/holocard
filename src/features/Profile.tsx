import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMe, useSettings, useVault, MotionPref } from '../data/store';
import { useUI } from '../data/ui-store';
import { downloadExport, importData, resetAll, canInstall, onInstallChange, promptInstall } from '../data/backup';
import { PrefsList } from './ShareSheet';
import { StageBg } from './Stage';
import { Seg, Sheet, Switch } from '../ui/ui';
import { Icon } from '../ui/Icon';

export function Profile() {
  const nav = useNavigate();
  const card = useMe((s) => s.card)!;
  const { prefs, setPrefs } = useMe();
  const { gyro, motion, unlocked, set } = useSettings();
  const vaultCount = useVault((s) => s.entries.length);
  const { say, showReveal, closeReveal } = useUI();
  const [confirm, setConfirm] = useState(false);
  const [, force] = useState(0);
  useEffect(() => onInstallChange(() => force((n) => n + 1)), []);

  const onImport = async (f?: File) => {
    if (!f) return;
    try { const r = await importData(await f.text()); say(`Imported ${r.me ? 'your card and ' : ''}${r.cards} saved card${r.cards === 1 ? '' : 's'}`); }
    catch (e: any) { say(e?.message?.includes('HoloCard') ? e.message : 'That file could not be imported'); }
  };

  return (
    <div className="screen">
      <StageBg accent={card.branding.accent} />
      <div className="relative z-10 flex flex-col gap-7">
        <div className="flex items-end justify-between h-11"><span className="wordmark">You</span><span className="micro">v1.0</span></div>

        <section className="flex flex-col gap-3">
          <h2 className="micro">Privacy · what a share link contains</h2>
          <p className="text-[13px] leading-relaxed" style={{ color: 'var(--mute)' }}>These are your defaults whenever you share. Your name, avatar emoji or monogram, edition and style are always on the card. Photos never leave this device.</p>
          <PrefsList card={card} prefs={prefs} onChange={setPrefs} />
          <p className="text-[13px] leading-relaxed rounded-2xl p-4" style={{ background: 'rgba(124,245,255,.07)', border: '1px solid rgba(124,245,255,.18)', color: '#cfeff3' }}>Shared links are <b>snapshots</b>. HoloCard has no accounts or servers, so a saved card won't update when its owner changes theirs.</p>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="micro">Experience</h2>
          <div className="panel">
            <div className="row"><div className="flex-1"><div>Device tilt</div><div className="text-xs" style={{ color: 'var(--mute)' }}>Move your phone to catch the light</div></div><Switch checked={gyro} onChange={(v) => set({ gyro: v })} label="Device tilt" /></div>
            <div className="row flex-col !items-stretch gap-3"><div><div>Reduce motion</div><div className="text-xs" style={{ color: 'var(--mute)' }}>Calms animations, follows your phone setting by default</div></div>
              <Seg<MotionPref> label="Reduce motion" value={motion} onChange={(v) => set({ motion: v })} options={[{ id: 'system', label: 'System' }, { id: 'on', label: 'Reduce' }, { id: 'off', label: 'Full' }]} /></div>
            <button className="row w-full text-left" onClick={() => showReveal(card, closeReveal)}><div className="flex-1"><div>Replay the reveal</div><div className="text-xs" style={{ color: 'var(--mute)' }}>Watch your card being minted again</div></div><Icon n="replay" size={20} /></button>
            <div className="row"><div className="flex-1"><div>Secret edition</div><div className="text-xs" style={{ color: 'var(--mute)' }}>{unlocked.includes('singularity') ? 'Singularity unlocked ✓' : 'Hidden. Some cards respond to patience.'}</div></div><Icon n={unlocked.includes('singularity') ? 'spark' : 'lock'} size={20} /></div>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="micro">Demo</h2>
          <button className="panel row w-full text-left" onClick={() => nav('/showcase')}><div className="flex-1"><div className="font-display font-semibold">Showcase Mode</div><div className="text-xs" style={{ color: 'var(--mute)' }}>A guided demo with sample people. Your data is never touched.</div></div><Icon n="play" size={20} /></button>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="micro">Your data · {vaultCount} saved card{vaultCount === 1 ? '' : 's'}</h2>
          <div className="panel">
            {canInstall() && <button className="row w-full text-left" onClick={() => promptInstall()}><div className="flex-1"><div>Install HoloCard</div><div className="text-xs" style={{ color: 'var(--mute)' }}>Add to your home screen, works offline</div></div><Icon n="phone" size={20} /></button>}
            <button className="row w-full text-left" onClick={() => { downloadExport(); say('Backup downloaded'); }}><div className="flex-1"><div>Export backup</div><div className="text-xs" style={{ color: 'var(--mute)' }}>Your card and Vault as a JSON file</div></div><Icon n="down" size={20} /></button>
            <label className="row w-full cursor-pointer"><div className="flex-1"><div>Import backup</div><div className="text-xs" style={{ color: 'var(--mute)' }}>Restore from a HoloCard file</div></div><Icon n="up" size={20} /><input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { onImport(e.target.files?.[0]); e.target.value = ''; }} /></label>
            <button className="row w-full text-left" style={{ color: '#ff9a9a' }} onClick={() => setConfirm(true)}><div className="flex-1"><div>Erase everything</div><div className="text-xs" style={{ color: 'var(--mute)' }}>Deletes your card, Vault and settings</div></div><Icon n="trash" size={20} /></button>
          </div>
        </section>

        <p className="micro text-center leading-loose">No analytics · No accounts · No tracking<br />Everything stays on this device</p>
      </div>
      <Sheet open={confirm} onClose={() => setConfirm(false)} label="Confirm erase">
        <h2 className="font-display text-xl font-semibold mb-2">Erase everything?</h2>
        <p className="mb-6" style={{ color: 'var(--mute)' }}>This permanently removes your card, {vaultCount} saved card{vaultCount === 1 ? '' : 's'} and settings from this device. Export a backup first if you might want them.</p>
        <div className="flex gap-3"><button className="btn btn-ghost flex-1" onClick={() => setConfirm(false)}>Keep</button><button className="btn btn-danger flex-1" onClick={() => { resetAll(); setConfirm(false); nav('/mint', { replace: true }); }}>Erase</button></div>
      </Sheet>
    </div>
  );
}
