import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { blankCard, LIMITS, Purpose, PURPOSE_INFO, styleFor, TEMPLATE_INFO } from '../data/models';
import { useContacts, useIdentities, useUI } from '../data/store';
import { SAMPLES } from '../data/samples';
import { ProCard } from '../card/ProCard';
import { TemplatePicker } from './Studio';
import { Field, Icon } from '../ui/ui';

export function Welcome() {
  const nav = useNavigate(), s = SAMPLES[0].card, saved = useContacts((x) => x.contacts.length);
  return <div className="main"><div className="wrap wide" style={{ minHeight: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
    <div className="wordmark">HoloCard</div>
    <div style={{ flex: 1, display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 40, padding: '36px 0' }}>
      <ProCard card={s} enter size="min(86vw, 62dvh, 560px)" />
      <div style={{ maxWidth: 520, textAlign: 'center' }} className="stack"><h1 className="h1">A business card that opens into your whole practice</h1><p className="mute">Design it once, then share it with a code or a link. No account, and your details stay on this device.</p>
        <button className="btn" onClick={() => nav('/start')}>Create your card</button><button className="btn text" onClick={() => nav('/showcase')}>See five examples</button>{saved > 0 && <button className="btn text" onClick={() => nav('/contacts')}>Your saved contacts</button>}</div>
    </div></div></div>;
}
export function Start() {
  const nav = useNavigate(), add = useIdentities((s) => s.add), [step, setStep] = useState(0), [c, setC] = useState(() => blankCard()), purpose: Purpose = c.purpose;
  const finish = () => { add({ ...blankCard(), ...c, label: PURPOSE_INFO[purpose].name, sections: PURPOSE_INFO[purpose].order.map((id) => ({ id, visible: true, title: '' })) }); useUI.setState({ arrival: true }); nav('/', { replace: true }); };
  return <div className="main"><div className="wrap">
    <div className="bar" style={{ margin: '-6px -10px 18px' }}><button className="ib" aria-label="Back" onClick={() => (step ? setStep(0) : nav(-1))}><Icon n="back" /></button><span className="mute small">Step {step + 1} of 2</span></div>
    {step === 0 ? <form className="stack fade" onSubmit={(e) => { e.preventDefault(); if (c.name.trim()) setStep(1); }}><h1 className="h1">What goes on your card?</h1>
      <Field label="Name"><input className="in" autoFocus autoComplete="name" maxLength={LIMITS.name} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></Field>
      <Field label="Professional title"><input className="in" autoComplete="organization-title" maxLength={LIMITS.title} value={c.title} onChange={(e) => setC({ ...c, title: e.target.value })} /></Field>
      <Field label="Company"><input className="in" autoComplete="organization" maxLength={LIMITS.company} value={c.company} onChange={(e) => setC({ ...c, company: e.target.value })} /></Field>
      <p className="small mute">Only your name is needed. You can add everything else later.</p><button className="btn" disabled={!c.name.trim()}>Continue</button></form>
      : <div className="stack fade" style={{ '--g': '24px' } as any}><h1 className="h1">Choose a starting point</h1><div style={{ display: 'grid', placeItems: 'center' }}><ProCard card={c} size="min(86vw, 460px)" /></div><p className="mute" style={{ textAlign: 'center' }}>{TEMPLATE_INFO[c.style.template].name}. {TEMPLATE_INFO[c.style.template].blurb}.</p><TemplatePicker card={c} set={(style) => setC({ ...c, style: { ...styleFor(style.template), ...style } })} /><button className="btn" onClick={finish}>Create card</button></div>}
  </div></div>;
}
