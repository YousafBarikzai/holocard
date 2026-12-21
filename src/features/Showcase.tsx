import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShowcase } from '../data/showcaseStore';
import { useUI } from '../data/ui-store';
import { DEFAULT_PREFS, EditionId, SharePrefs } from '../data/models';
import { SAMPLE_INCOMING } from '../data/samples';
import { EDITIONS } from '../editions';
import { HoloCard } from '../card/HoloCard';
import { StageBg } from './Stage';
import { ShareBody } from './ShareSheet';
import { VaultView } from './VaultView';
import { Portfolio } from './Portfolio';
import { Icon } from '../ui/Icon';

const STEPS = [
  { t: 'Reveal', d: 'Every card begins with a cinematic mint.' },
  { t: 'Light', d: 'Drag across the card, or tilt your phone. Foil, glare and shadow follow your finger.' },
  { t: 'Flip', d: 'Tap or swipe the card. The back holds the story.' },
  { t: 'Editions', d: 'Four materials. Each one handles light differently.' },
  { t: 'Secret', d: 'Some editions aren\'t listed. Press and hold the card for two seconds.' },
  { t: 'Portfolio', d: 'Every card expands into a personal portfolio.' },
  { t: 'Share', d: 'A QR code and link carrying a snapshot of the card. No server involved.' },
  { t: 'Vault', d: 'Collect cards from people you meet. Search, favourite, remove.' }
];
const EDS: EditionId[] = ['obsidian', 'aurora', 'chrome', 'gold'];

export function Showcase() {
  const nav = useNavigate();
  const s = useShowcase();
  const { me, step, flipped, secretUnlocked } = s;
  const { showReveal, closeReveal, showUnlock } = useUI();
  const [minted, setMinted] = useState(false);
  const [portfolio, setPortfolio] = useState(false);
  const [prefs, setPrefs] = useState<SharePrefs>(DEFAULT_PREFS);
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => { s.reset(); return () => { useShowcase.getState().reset(); }; /* eslint-disable-next-line */ }, []);

  const go = (n: number) => { s.setStep(Math.max(0, Math.min(STEPS.length - 1, n))); s.setFlipped(n === 2 ? false : false); };
  const mint = () => showReveal(me, () => { closeReveal(); setMinted(true); go(1); });
  const next = () => { if (step === 0 && !minted) mint(); else if (step === STEPS.length - 1) nav('/'); else go(step + 1); };
  const origin = () => { const r = el.current?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined; };
  const doUnlock = () => showUnlock(me, () => s.unlockSecret(), origin());
  const saved = s.entries.some((e) => e.card.id === SAMPLE_INCOMING.id);
  const cardW = 'min(66vw, calc(44dvh * 63 / 88), 320px)';

  return (
    <div className="absolute inset-0 flex flex-col" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <StageBg accent={me.branding.accent} />
      <div className="relative z-10 flex items-center justify-between px-4 h-14 flex-none">
        <button className="iconbtn" onClick={() => nav(-1)} aria-label="Exit showcase"><Icon n="x" /></button>
        <div className="flex items-center gap-2 micro" style={{ color: '#ffd27a' }}><span className="w-1.5 h-1.5 rounded-full" style={{ background: '#ffd27a', boxShadow: '0 0 8px #ffd27a' }} />Showcase · sample data</div>
        <span className="micro w-11 text-right">{step + 1}/{STEPS.length}</span>
      </div>
      <div className="relative z-10 flex gap-1.5 px-5 flex-none" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
        {STEPS.map((_, i) => <button key={i} aria-label={`Go to step ${i + 1}: ${STEPS[i].t}`} onClick={() => (i === 0 || minted || i === step ? go(i) : mint())} className="flex-1 h-6 grid items-center"><span className="h-[3px] rounded-full block transition-all" style={{ background: i <= step ? '#f4f2ea' : 'rgba(255,255,255,.18)' }} /></button>)}
      </div>

      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto flex flex-col items-center px-5 py-3" style={{ scrollbarWidth: 'none' }}><div className="my-auto w-full flex flex-col items-center">
        {step === 0 && !minted && (
          <button onClick={mint} className="flex flex-col items-center gap-5" aria-label="Mint the sample card">
            <div className="rounded-[22px] grid place-items-center" style={{ width: cardW, aspectRatio: '63/88', border: '1.5px dashed rgba(255,255,255,.3)', background: 'radial-gradient(circle at 50% 40%, rgba(124,245,255,.12), transparent 70%)', animation: 'pulse 2.4s ease-in-out infinite' }}>
              <Icon n="spark" size={40} className="opacity-70" />
            </div>
          </button>
        )}
        {(step > 0 || minted) && step !== 6 && step !== 7 && (
          <div className="flex flex-col items-center gap-6">
            <HoloCard ref={el} card={me} idle={step !== 1} autoplay={step === 1} flipped={flipped} onFlip={() => s.setFlipped(!flipped)} secret={step === 4 && !secretUnlocked} onSecret={doUnlock} onOpenPortfolio={() => setPortfolio(true)} width={cardW} />
            {step === 3 && (
              <div className="flex flex-wrap justify-center gap-2 max-w-[340px]">
                {EDS.map((e) => <button key={e} className="chip" aria-pressed={me.edition === e} onClick={() => s.setEdition(e)}>{EDITIONS[e].name}</button>)}
                <button className="chip" aria-pressed={me.edition === 'singularity'} disabled={!secretUnlocked} onClick={() => s.setEdition('singularity')} style={{ opacity: secretUnlocked ? 1 : 0.55 }}>{secretUnlocked ? 'Singularity' : <><Icon n="lock" size={14} />???</>}</button>
              </div>
            )}
          </div>
        )}
        {step === 6 && (
          <div className="w-full max-w-[420px] flex flex-col gap-5 py-2">
            <div className="flex justify-center"><HoloCard card={me} variant="mini" interactive={false} width="min(30vw, 120px)" /></div>
            <ShareBody card={me} prefs={prefs} onPrefs={(p) => setPrefs({ ...prefs, ...p })} />
          </div>
        )}
        {step === 7 && (
          <div className="w-full max-w-[460px] py-2">
            <VaultView embedded entries={s.entries} onFav={s.toggleFav} onRemove={(id) => { s.remove(id); }}
              header={
                <div className="panel p-3 flex items-center gap-4" style={{ borderColor: saved ? 'var(--line)' : 'rgba(143,180,255,.5)' }}>
                  <HoloCard card={SAMPLE_INCOMING} variant="mini" interactive={false} width="58px" />
                  <div className="flex-1 min-w-0"><div className="text-[15px] font-medium truncate">{SAMPLE_INCOMING.displayName}</div><div className="text-xs" style={{ color: 'var(--mute)' }}>{saved ? 'Saved to the demo Vault' : 'shared a card with you'}</div></div>
                  <button className="btn btn-primary" style={{ minHeight: 42, padding: '0 16px' }} disabled={saved} onClick={() => s.add(SAMPLE_INCOMING, 'showcase')}>{saved ? <Icon n="check" size={18} /> : 'Save'}</button>
                </div>
              }
              empty={<p className="text-center py-10" style={{ color: 'var(--mute)' }}>The demo Vault is empty.</p>}
            />
          </div>
        )}
      </div></div>

      <div className="relative z-10 flex-none px-5 pt-3" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 18px)', background: 'linear-gradient(transparent, rgba(7,7,10,.92) 30%)' }}>
        <div className="mb-4 enter" key={step}>
          <div className="font-display text-[22px] font-semibold">{STEPS[step].t}</div>
          <p className="text-[14px] leading-snug mt-1" style={{ color: 'var(--mute)' }}>{STEPS[step].d}</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-ghost" style={{ width: 52, padding: 0 }} aria-label="Previous step" disabled={step === 0} onClick={() => go(step - 1)}><Icon n="back" /></button>
          {step === 0 && minted && <button className="btn btn-ghost" onClick={mint}><Icon n="replay" size={18} />Replay</button>}
          {step === 2 && <button className="btn btn-ghost" onClick={() => s.setFlipped(!flipped)}><Icon n="flip" size={18} />Flip</button>}
          {step === 4 && <button className="btn btn-ghost" onClick={doUnlock}><Icon n={secretUnlocked ? 'replay' : 'spark'} size={18} />{secretUnlocked ? 'Replay' : 'Show me'}</button>}
          {step === 5 && <button className="btn btn-ghost" onClick={() => setPortfolio(true)}><Icon n="eye" size={18} />Open</button>}
          <button className="btn btn-primary flex-1" onClick={next}>{step === 0 && !minted ? 'Mint the card' : step === STEPS.length - 1 ? 'Finish' : 'Next'}{step < STEPS.length - 1 && <Icon n="next" size={18} />}</button>
        </div>
      </div>
      {portfolio && <Portfolio card={me} onClose={() => setPortfolio(false)} />}
    </div>
  );
}
