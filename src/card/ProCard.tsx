import { CSSProperties, useMemo, useRef, useState } from 'react';
import { Card, CONTACT_KEYS, hostOf, initials } from '../data/models';
import { useReduceMotion, useSettings } from '../data/store';
import { fit, fontOf, twoLines, vars } from './theme';
import { useTilt } from './useTilt';
import './card.css';

const u = (n: number) => `calc(var(--u) * ${n.toFixed(2)})`;
/** Card width in units of the long edge. */
const WIDTH = { landscape: 100, portrait: 62, square: 80 };

function Mark({ c }: { c: Card }) {
  return c.logo ? <img className="mark-logo" src={c.logo} alt="" draggable={false} /> : <span className="mark-mono">{c.monogram || initials(c.name)}</span>;
}
function Name({ lines, size }: { lines: string[]; size: number }) {
  return <div className="nm" style={{ fontSize: u(size) }}>{lines.map((l, i) => <span className="ln" key={i}><span style={{ '--i': i } as CSSProperties}>{l}</span></span>)}</div>;
}

function Front({ c }: { c: Card }) {
  const s = c.style, w = fontOf(s).w, land = s.orientation !== 'portrait', W = WIDTH[s.orientation], sq = s.orientation === 'square', name = c.name || 'Your name', two = twoLines(name);
  const layout = s.layout === 'photo' && !c.photo ? 'signature' : s.layout;
  const title = c.title && <div className="ti">{c.title}</div>, company = c.company && <div className="co">{c.company}</div>;
  const best = (avail: number, max: number) => { const one = fit([name], avail, max, w), dbl = fit(two, avail, max, w); return dbl > one * 1.25 ? { lines: two, size: dbl } : { lines: [name], size: one }; };

  if (layout === 'photo') {
    const n = best(sq ? 38 : land ? 50 : 51, land && !sq ? 7.4 : 7.6);
    return <div className="f f-photo"><img className="ph" src={c.photo} alt="" draggable={false} /><div className="tx"><Mark c={c} /><div className="grow" /><Name {...n} />{title}{company}</div></div>;
  }
  if (layout === 'centred') {
    const n = best(W - (land ? 18 : 12), land ? 9 : 8);
    return <div className="f f-centred"><Mark c={c} /><div><Name {...n} />{title}</div>{company || <span />}</div>;
  }
  switch (s.template) {
    case 'creative': {
      const size = fit(two, W - (land ? 13 : 9), sq ? 16 : land ? 18 : 14.5, w);
      return <div className="f f-creative"><i className="shape" /><Name lines={two} size={size} /><div className="ft"><div>{title}{company}</div><Mark c={c} /></div></div>;
    }
    case 'technology': {
      const rows = [['Role', c.title], ['Company', c.company], ['Focus', c.skills.slice(0, land ? 3 : 4).join(', ')], ['Based', c.contact.location]].filter((r) => r[1]).slice(0, land ? 3 : 4);
      return <div className="f f-technology"><div className="hd"><Name {...best(W - (land ? 28 : 11), 8.4)} /><Mark c={c} /></div><dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>;
    }
    case 'entrepreneur': {
      const org = c.company || name, orgLines = twoLines(org), room = sq ? 39 : land ? 50 : 51, os = fit([org], room, 6.6, w) > 4.8 ? { lines: [org], size: fit([org], room, 6.6, w) } : { lines: orgLines, size: fit(orgLines, room, 6.6, w) };
      return <div className="f f-entrepreneur"><div className="pn"><Mark c={c} /></div><div className="tx"><Name {...os} /><div className="grow" />{c.company && <div className="who">{name}</div>}{title}</div></div>;
    }
    case 'minimalist':
      return <div className="f f-minimalist"><div><Name lines={[name]} size={fit([name], W - 12, 4.8, w)} />{title}</div><div className="ft">{company || <span />}<Mark c={c} /></div></div>;
    default:
      return <div className="f f-executive"><div className="hd"><Mark c={c} />{company}</div><div><Name {...(land ? best(W - 16, 10.4) : { lines: two, size: fit(two, W - 12, 9.6, w) })} /><div className="ft">{title}{c.contact.location && land && !sq && <div className="co">{c.contact.location}</div>}</div></div></div>;
  }
}

function Back({ c, onOpen }: { c: Card; onOpen?: () => void }) {
  const val = { email: c.contact.email, phone: c.contact.phone, website: hostOf(c.contact.website), location: c.contact.location };
  const rows = CONTACT_KEYS.filter((k) => val[k]), links = c.links.slice(0, Math.max(0, 4 - rows.length));
  return (
    <div className="b">
      <div className="bh"><b>{c.name || 'Your name'}</b>{c.company && <span>{c.company}</span>}</div>
      {c.tagline && <em>{c.tagline}</em>}
      {c.intro && <p>{c.intro}</p>}
      <div className="grow" />
      {rows.length + links.length > 0 ? <ul>{rows.map((k) => <li key={k}>{val[k]}</li>)}{links.map((l) => <li key={l.url}>{hostOf(l.url)}</li>)}</ul> : !c.intro && !c.tagline && <p>No public contact details on this card.</p>}
      {onOpen && <button type="button" onClick={onOpen}>View full profile</button>}
    </div>
  );
}

/** A quiet pattern, or the owner's own image behind a wash of the card colour so text stays legible. */
function Backdrop({ c }: { c: Card }) {
  if (c.backdropImage) return <i className="bd bd-image" style={{ backgroundImage: `linear-gradient(color-mix(in srgb, var(--c-bg) 82%, transparent), color-mix(in srgb, var(--c-bg) 82%, transparent)), url(${c.backdropImage})` }} />;
  return c.style.backdrop === 'plain' ? null : <i className={`bd bd-${c.style.backdrop}`} />;
}

/** Renders whatever it is given. Pass publicView(card) so the card face always matches what others receive. */
export function ProCard({ card, size, flipped, onFlip, still = false, enter = false, onOpen }: { card: Card; size: string; flipped?: boolean; onFlip?: () => void; still?: boolean; enter?: boolean; onOpen?: () => void }) {
  const el = useRef<HTMLDivElement>(null), reduce = useReduceMotion(), gyro = useSettings((s) => s.gyro);
  const [own, setOwn] = useState(false), back = flipped ?? own, s = card.style;
  const flip = () => (onFlip ? onFlip() : setOwn((v) => !v));
  const max = still || reduce || s.motion === 'still' ? 0 : s.motion === 'fluid' ? 9 : 5;
  const h = useTilt(el, { max, gyro: gyro && !still, onTap: still ? undefined : flip });
  const style = useMemo(() => ({ ...vars(s), '--size': size }) as CSSProperties, [s, size]);
  const off = (hidden: boolean) => (hidden ? { inert: '', 'aria-hidden': true } : {}) as object;
  const label = [card.name || 'Unnamed', card.title, card.company].filter(Boolean).join(', ');
  return (
    <div className={`pc${still ? ' is-still' : ''}${enter && !reduce ? ' is-entering' : ''}`} data-t={s.template} data-o={s.orientation} data-finish={s.finish} data-corner={s.corner} data-tone={s.tone} data-motion={reduce ? 'still' : s.motion} style={style}
      {...(still ? { role: 'img', 'aria-label': `Card: ${label}` } : { ...h, role: 'group', tabIndex: 0, 'aria-label': `Card: ${label}. ${back ? 'Back' : 'Front'} shown. Press Enter to turn it over.`, onKeyDown: (e: React.KeyboardEvent) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(); } } })}>
      <div className="pc-body" ref={el}>
        <div className="pc-turn" data-back={back}>
          <div className="pc-face" {...off(back)}><Backdrop c={card} /><Front c={card} /><i className="light" /></div>
          {!still && <div className="pc-face pc-back" {...off(!back)}><Backdrop c={card} /><Back c={card} onOpen={onOpen} /><i className="light" /></div>}
        </div>
      </div>
    </div>
  );
}
