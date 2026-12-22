import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import { useEffect, useMemo } from 'react';
import { Card, FINISHES, styleFor, TEMPLATE_INFO, TEMPLATES } from '../data/models';
import { qrUrl } from '../data/codec';
import { SAMPLES } from '../data/samples';
import { ProCard } from '../card/ProCard';
import { ContactsView } from './ContactsView';
import { Present } from './Present';
import { seedDemo, useDemo } from './Showcase';
import { BRAND } from './Studio';
import { Icon, Seg } from '../ui/ui';

const STEPS = ['Meet', 'Customise', 'Present', 'Exchange', 'Follow up'] as const;
const OWNER = SAMPLES[2].card, GUEST = SAMPLES[1].card;

/** A walkthrough with fictional people. Everything lives in memory and is discarded on leaving. */
export function Tour() {
  const nav = useNavigate(), demo = useDemo(), [step, setStep] = useState(0), [mine, setMine] = useState<Card>(OWNER), [present, setPresent] = useState(false), [svg, setSvg] = useState('');
  const url = useMemo(() => qrUrl(mine).url, [mine]), saved = demo.contacts.some((c) => c.id === 'r_' + GUEST.shareId);
  useEffect(() => { QRCode.toString(url, { type: 'svg', margin: 4, errorCorrectionLevel: 'L' }).then(setSvg).catch(() => setSvg('')); }, [url]);
  useEffect(() => { seedDemo(); return seedDemo; }, []);
  const style = (p: Partial<Card['style']>) => setMine((c) => ({ ...c, style: { ...c.style, ...p } }));
  const copy = [
    ['You meet someone at a trade show', 'You are Adaeze, who runs a joinery workshop. Show your code: the other person scans it with their phone camera, with no app needed.'],
    ['Make the card yours', 'Try a template, a colour and a finish. The card changes as you tap. Drag across it to move it in the light.'],
    ['Show your work', 'Open the presentation and swipe through projects, achievements and contact details.'],
    ['Take their details', 'Tomasz shares their card with you. Save it to your contacts.'],
    ['Keep the conversation going', 'Open Tomasz below. Add a note, a tag and a follow-up reminder. Only you can see them.']
  ][step];
  return (
    <div className="app">
      <div className="topbar"><button className="ib" aria-label="Leave the tour" onClick={() => nav('/showcase')}><Icon n="x" /></button><span className="small" style={{ fontWeight: 600 }}>Guided tour, fictional people</span></div>
      <div className="main" key={step}><div className="wrap stack fade" style={{ maxWidth: 560 }}>
        <div><p className="small mute">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p><h1 className="h1">{copy[0]}</h1><p className="mute" style={{ marginTop: 8 }}>{copy[1]}</p></div>
        {step === 0 && <><div style={{ display: 'grid', placeItems: 'center' }}><ProCard card={mine} enter size="min(86vw, 440px)" /></div><div className="qr" role="img" aria-label="Demonstration QR code" style={{ width: 'min(60vw, 240px)' }} dangerouslySetInnerHTML={{ __html: svg }} /></>}
        {step === 1 && <><div style={{ display: 'grid', placeItems: 'center', minHeight: 300 }}><ProCard card={mine} size={mine.style.orientation === 'landscape' ? 'min(86vw, 440px)' : 'min(70vw, 360px)'} /></div>
          <div className="scroller" role="group" aria-label="Template">{TEMPLATES.map((t) => <button key={t} className="chip" aria-pressed={mine.style.template === t} onClick={() => setMine((c) => ({ ...c, style: styleFor(t, { finish: c.style.finish, motion: c.style.motion }) }))}>{TEMPLATE_INFO[t].name}</button>)}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>{BRAND.map((b) => <button key={b} className="sw-c" style={{ background: b }} aria-label={`Colour ${b}`} aria-pressed={mine.style.primary === b} onClick={() => style({ primary: b })} />)}</div>
          <Seg label="Material finish" value={mine.style.finish} set={(finish) => style({ finish })} options={FINISHES.map((f) => [f, f[0].toUpperCase() + f.slice(1)] as const)} /></>}
        {step === 2 && <><div style={{ display: 'grid', placeItems: 'center' }}><ProCard card={mine} size="min(86vw, 440px)" /></div><button className="btn alt" onClick={() => setPresent(true)}>Start the presentation</button></>}
        {step === 3 && <><div style={{ display: 'grid', placeItems: 'center' }}><ProCard card={GUEST} enter size="min(86vw, 440px)" /></div><button className="btn alt" disabled={saved} onClick={() => demo.save({ ...GUEST, id: 'r_' + GUEST.shareId })}>{saved ? 'Saved to demo contacts' : 'Save Tomasz to contacts'}</button></>}
        {step === 4 && <ContactsView store={demo} demo />}
      </div></div>
      <div className="dock">{step > 0 && <button className="btn alt" onClick={() => setStep(step - 1)}>Back</button>}{step < STEPS.length - 1 ? <button className="btn" onClick={() => setStep(step + 1)}>Next</button> : <button className="btn" onClick={() => nav('/')}>Make your own</button>}</div>
      {present && <Present card={mine} onClose={() => setPresent(false)} />}
    </div>
  );
}
