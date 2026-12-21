import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CardProfile, ACCENTS, defaultCard, initials } from '../data/models';
import { useMe, useSettings } from '../data/store';
import { useUI } from '../data/ui-store';
import { SAMPLE_ME } from '../data/samples';
import { EDITIONS, EDITION_ORDER } from '../editions';
import { HoloCard } from '../card/HoloCard';
import { StageBg, previewWidth } from './Stage';
import { Field } from '../ui/ui';
import { Icon } from '../ui/Icon';

const SKILLS = ['Design', 'Coding', 'Writing', 'Product', 'Data', 'AI / ML', 'Marketing', 'Photography', 'Leadership', 'Video', 'Music', 'Research'];
const INTERESTS = ['Gaming', 'Travel', 'Fitness', 'Film', 'Reading', 'Startups', 'Art', 'Cooking', 'Climate', 'Space', 'Robotics', 'Music'];

export function MintFlow() {
  const nav = useNavigate();
  const setCard = useMe((s) => s.setCard);
  const setSettings = useSettings((s) => s.set);
  const showReveal = useUI((s) => s.showReveal);
  const existing = useMe((s) => s.card);
  const [step, setStep] = useState(existing ? 1 : 0);
  const [card, setDraft] = useState<CardProfile>(() => existing ?? defaultCard({ displayName: '' }));
  const [customSkill, setCustomSkill] = useState('');
  const [flip, setFlip] = useState(false);

  const upd = (p: Partial<CardProfile>) => setDraft((c) => ({ ...c, ...p }));
  const setName = (n: string) => setDraft((c) => ({ ...c, displayName: n, branding: { ...c.branding, monogram: initials(n), signature: n.trim().split(' ')[0] ?? '' } }));
  const toggle = (k: 'skills' | 'interests', v: string) => setDraft((c) => ({ ...c, [k]: c[k].includes(v) ? c[k].filter((x) => x !== v) : c[k].length < 8 ? [...c[k], v] : c[k] }));
  const canNext = step !== 1 || card.displayName.trim().length > 0;

  const mint = () => {
    const final: CardProfile = { ...card, displayName: card.displayName.trim() || 'Anonymous', mintedAt: new Date().toISOString() };
    setCard(final); setSettings({ onboarded: true });
    showReveal(final, () => { useUI.getState().closeReveal(); nav('/', { replace: true }); });
  };

  if (step === 0) {
    return (
      <div className="screen flex flex-col items-center" style={{ paddingBottom: 28 }}>
        <StageBg accent="#7cf5ff" />
        <div className="relative z-10 flex flex-col items-center w-full h-full">
          <span className="wordmark mt-3">HoloCard</span>
          <div className="flex-1 flex items-center justify-center py-4">
            <HoloCard card={SAMPLE_ME} idle autoplay width="min(66vw, calc(44dvh * 63 / 88))" />
          </div>
          <h1 className="font-display font-semibold text-center leading-[1.05]" style={{ fontSize: 'clamp(32px,9.4vw,42px)' }}>Your identity,<br /><span className="holo-text">minted.</span></h1>
          <p className="text-center text-[15px] leading-relaxed mt-3 max-w-[330px]" style={{ color: 'var(--mute)' }}>A collectible holographic card that is entirely yours. No account. Nothing leaves your phone unless you share it.</p>
          <button className="btn btn-primary w-full max-w-[360px] mt-6" onClick={() => setStep(1)}>Mint your card</button>
          <button className="btn btn-quiet mt-1" onClick={() => nav('/showcase')}><Icon n="play" size={16} />See the demo</button>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col">
      <StageBg accent={card.branding.accent} />
      <div className="relative z-10 flex flex-col h-full" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 12px)' }}>
        <div className="flex items-center justify-between px-5 h-11">
          <button className="iconbtn" aria-label="Back" onClick={() => (step === 1 && !existing ? setStep(0) : existing && step === 1 ? nav('/studio') : setStep(step - 1))}><Icon n="back" /></button>
          <div className="flex gap-2" aria-label={`Step ${step} of 3`}>{[1, 2, 3].map((i) => <span key={i} className="h-1 rounded-full transition-all" style={{ width: i === step ? 28 : 10, background: i <= step ? '#f4f2ea' : 'rgba(255,255,255,.2)' }} />)}</div>
          <span className="w-11" />
        </div>
        <div className="flex justify-center items-center pt-3 pb-5 flex-none" style={{ minHeight: 'calc(30dvh * 1.4)' }}>
          <HoloCard card={card} flipped={flip} onFlip={() => setFlip((f) => !f)} idle width={previewWidth} />
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-4 enter" key={step} style={{ scrollbarWidth: 'none' }}>
          {step === 1 && (
            <div className="flex flex-col gap-4">
              <h2 className="font-display text-2xl font-semibold">Who are you?</h2>
              <Field label="Display name"><input className="input" autoFocus maxLength={32} value={card.displayName} onChange={(e) => setName(e.target.value)} placeholder="Ada Lovelace" autoComplete="off" /></Field>
              <Field label="Nickname (optional)"><input className="input" maxLength={24} value={card.nickname} onChange={(e) => upd({ nickname: e.target.value })} placeholder="The Analyst" autoComplete="off" /></Field>
              <Field label="One-line tagline"><input className="input" maxLength={64} value={card.tagline} onChange={(e) => upd({ tagline: e.target.value })} placeholder="Building things that think" autoComplete="off" /></Field>
            </div>
          )}
          {step === 2 && (
            <div className="flex flex-col gap-5">
              <h2 className="font-display text-2xl font-semibold">Pick your edition</h2>
              <div className="flex gap-5 overflow-x-auto -mx-5 px-7 py-2 pb-3 snap-x" style={{ scrollbarWidth: 'none' }}>
                {EDITION_ORDER.filter((e) => !EDITIONS[e].secret).map((e) => (
                  <button key={e} className="snap-center flex flex-col items-center gap-3 flex-none" onClick={() => upd({ edition: e })} aria-pressed={card.edition === e} aria-label={EDITIONS[e].name}>
                    <div style={{ outline: card.edition === e ? '2px solid #fff' : '2px solid transparent', outlineOffset: 5, borderRadius: 22, transition: 'outline-color .2s' }}>
                      <HoloCard card={{ ...card, edition: e }} variant="mini" interactive={false} width="104px" />
                    </div>
                    <span className="micro" style={{ color: card.edition === e ? '#fff' : undefined }}>{EDITIONS[e].name}</span>
                  </button>
                ))}
              </div>
              <div>
                <div className="micro mb-3">Accent</div>
                <div className="flex gap-3 flex-wrap">{ACCENTS.map((a) => <button key={a} aria-label={`Accent ${a}`} aria-pressed={card.branding.accent === a} onClick={() => setDraft((c) => ({ ...c, branding: { ...c.branding, accent: a } }))} className="w-9 h-9 rounded-full" style={{ background: a, boxShadow: card.branding.accent === a ? '0 0 0 2px #07070a, 0 0 0 4px #fff' : 'inset 0 0 0 1px rgba(255,255,255,.2)' }} />)}</div>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="flex flex-col gap-5">
              <h2 className="font-display text-2xl font-semibold">What are you into?</h2>
              <div><div className="micro mb-3">Skills</div>
                <div className="flex flex-wrap gap-2">
                  {[...new Set([...card.skills, ...SKILLS])].map((s) => <button key={s} className="chip" aria-pressed={card.skills.includes(s)} onClick={() => toggle('skills', s)}>{s}</button>)}
                </div>
                <form className="flex gap-2 mt-3" onSubmit={(e) => { e.preventDefault(); const v = customSkill.trim(); if (v) { toggle('skills', v); setCustomSkill(''); } }}>
                  <input className="input" maxLength={24} placeholder="Add your own" value={customSkill} onChange={(e) => setCustomSkill(e.target.value)} />
                  <button className="iconbtn flex-none" aria-label="Add skill" type="submit"><Icon n="plus" /></button>
                </form>
              </div>
              <div><div className="micro mb-3">Interests</div>
                <div className="flex flex-wrap gap-2">{INTERESTS.map((s) => <button key={s} className="chip" aria-pressed={card.interests.includes(s)} onClick={() => toggle('interests', s)}>{s}</button>)}</div>
              </div>
            </div>
          )}
        </div>
        <div className="px-5 pt-3" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 18px)', background: 'linear-gradient(transparent, #07070a 40%)' }}>
          {step < 3
            ? <button className="btn btn-primary w-full" disabled={!canNext} onClick={() => setStep(step + 1)}>Continue</button>
            : <button className="btn btn-primary w-full" onClick={mint}><Icon n="spark" size={18} />{existing ? 'Re-mint card' : 'Mint my card'}</button>}
        </div>
      </div>
    </div>
  );
}
