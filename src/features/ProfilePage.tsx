import { CSSProperties, ReactNode, useMemo } from 'react';
import { Card, hasContent, hostOf, SectionId, sectionTitle, telHref } from '../data/models';
import { downloadVCard } from '../data/vcard';
import { useReduceMotion } from '../data/store';
import { ensure, inkOn, mix, pageStyle, palette, vars } from '../card/theme';
import { ProCard } from '../card/ProCard';
import './profile.css';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

/** A complete personal landing page. Expects a public view, so it can be used for any audience. */
export function ProfilePage({ card: c, note, enter, preview }: { card: Card; note?: ReactNode; enter?: boolean; preview?: boolean }) {
  const ps = pageStyle(c.style), reduce = useReduceMotion();
  const style = useMemo(() => ({ ...vars(ps), '--c-head': c.style.tone === 'light' ? 'var(--c-soft)' : mix(palette(c.style).bg, '#000000', 0.22), '--c-head-ink': c.style.tone === 'brand' ? inkOn(mix(palette(c.style).bg, '#000000', 0.22)) : 'var(--c-ink)', '--c-head-mute': ensure(palette(c.style).mute, c.style.tone === 'light' ? palette(c.style).soft : mix(palette(c.style).bg, '#000000', 0.22)) }) as CSSProperties, [c.style]);
  const secs = c.sections.filter((s) => hasContent({ ...c, publicContact: { email: true, phone: true, website: true, location: true } }, s.id));
  const { email, phone, website, location } = c.contact;
  return (
    <article className="profile" data-t={c.style.template} data-tone={c.style.tone} data-shape={c.style.buttonShape} data-fill={c.style.buttonFill} data-motion={reduce || preview ? 'still' : c.style.motion} style={style}>
      <header className="p-head"><div className="p-in">
        <div className="p-card"><ProCard card={c} size={preview ? '340px' : c.style.orientation === 'landscape' ? 'min(88cqw, 460px)' : 'min(116cqw, 480px)'} enter={enter} /></div>
        <div className="p-id">
          {c.photo && c.style.layout !== 'photo' && <img className="p-photo" src={c.photo} alt={`Portrait of ${c.name}`} />}
          <h1>{c.name || 'Your name'}</h1>
          {(c.title || c.company) && <p className="p-title">{c.title}{c.title && c.company && <br />}{c.company && <span>{c.company}</span>}</p>}
          {c.preferredName && <p className="p-small">Goes by {c.preferredName}</p>}
          <div className="p-actions">
            {email && <a className="cta" href={`mailto:${email}`}>Email</a>}
            {phone && <a className="cta" href={telHref(phone)}>Call</a>}
            <button className={`cta${email || phone ? ' alt' : ''}`} onClick={() => downloadVCard(c)}>Save to phone</button>
          </div>
        </div>
      </div></header>
      <div className="p-in p-body">
        {secs.map((s) => <section key={s.id} className={`sec sec-${s.id}`}><h2>{sectionTitle(c, s.id)}</h2><div>{body(c, s.id, { email, phone, website, location })}</div></section>)}
        {!secs.length && <p className="p-small">This profile has no further details yet.</p>}
        {note && <footer className="p-note">{note}</footer>}
      </div>
    </article>
  );
}

function body(c: Card, id: SectionId, k: Card['contact']): ReactNode {
  switch (id) {
    case 'intro': return <p className="lead">{c.intro}</p>;
    case 'experience': return <ul className="rows">{c.experience.map((x) => <li key={x.id}><div className="when">{x.period}</div><div><h3>{x.role || x.company}</h3>{x.role && x.company && <p className="sub">{x.company}</p>}{x.description && <p>{x.description}</p>}</div></li>)}</ul>;
    case 'qualifications': return <ul className="rows">{c.qualifications.map((x) => <li key={x.id}><div className="when">{x.year}</div><div><h3>{x.name}</h3>{x.issuer && <p className="sub">{x.issuer}</p>}</div></li>)}</ul>;
    case 'services': return <ul className="services">{c.services.map((x) => <li key={x.id}><h3>{x.name}</h3>{x.description && <p>{x.description}</p>}</li>)}</ul>;
    case 'projects': return <ul className={`work work-${c.style.portfolio}`}>{c.projects.map((p) => {
      const inner = <>{p.image ? <img src={p.image} alt="" loading="lazy" /> : <div className="plate" aria-hidden="true"><span>{p.name}</span></div>}<div className="wt"><h3>{p.name}</h3>{p.description && <p>{p.description}</p>}{p.url && <span className="host">{hostOf(p.url)}</span>}</div></>;
      return <li key={p.id}>{p.url ? <a href={p.url} {...ext}>{inner}</a> : <div>{inner}</div>}</li>;
    })}</ul>;
    case 'skills': case 'interests': return <p className="tags">{c[id].map((x) => <span key={x}>{x}</span>)}</p>;
    case 'achievements': return <ul className="plain">{c.achievements.map((x) => <li key={x}>{x}</li>)}</ul>;
    case 'links': return <ul className="links">{c.links.map((l) => <li key={l.url}><a href={l.url} {...(l.url.startsWith('mailto:') ? {} : ext)}><span>{l.label}</span><span>{hostOf(l.url)}</span></a></li>)}</ul>;
    case 'contact': return <dl className="contact">{k.email && <div><dt>Email</dt><dd><a href={`mailto:${k.email}`}>{k.email}</a></dd></div>}{k.phone && <div><dt>Phone</dt><dd><a href={telHref(k.phone)}>{k.phone}</a></dd></div>}{k.website && <div><dt>Website</dt><dd><a href={k.website} {...ext}>{hostOf(k.website)}</a></dd></div>}{k.location && <div><dt>Location</dt><dd>{k.location}</dd></div>}</dl>;
  }
}
