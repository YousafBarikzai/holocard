export const TEMPLATES = ['executive', 'creative', 'technology', 'entrepreneur', 'minimalist'] as const;
export const FONTS = ['template', 'serif', 'sans', 'expressive', 'technical', 'grotesk'] as const;
export const LAYOUTS = ['signature', 'centred', 'photo'] as const;
export const ORIENTATIONS = ['landscape', 'portrait', 'square'] as const;
export const FINISHES = ['satin', 'matte', 'gloss', 'linen'] as const;
export const BACKDROPS = ['plain', 'rules', 'grid', 'margin'] as const;
export const CORNERS = ['soft', 'sharp', 'round'] as const;
export const TONES = ['light', 'dark', 'brand'] as const;
export const SHAPES = ['rounded', 'pill', 'square'] as const;
export const FILLS = ['solid', 'outline', 'soft'] as const;
export const PORTFOLIOS = ['featured', 'grid', 'list', 'timeline'] as const;
export const MOTIONS = ['subtle', 'still', 'fluid'] as const;
export const PURPOSES = ['business', 'networking', 'freelance', 'event'] as const;
export const SECTION_IDS = ['intro', 'experience', 'qualifications', 'services', 'projects', 'skills', 'achievements', 'interests', 'links', 'contact'] as const;
export const CONTACT_KEYS = ['email', 'phone', 'website', 'location'] as const;

export type TemplateId = (typeof TEMPLATES)[number];
export type FontId = (typeof FONTS)[number];
export type SectionId = (typeof SECTION_IDS)[number];
export type ContactKey = (typeof CONTACT_KEYS)[number];
export type Purpose = (typeof PURPOSES)[number];
export type Motion = (typeof MOTIONS)[number];

export interface Style {
  template: TemplateId; font: FontId; layout: (typeof LAYOUTS)[number]; orientation: (typeof ORIENTATIONS)[number];
  tone: (typeof TONES)[number]; primary: string; secondary: string;
  buttonShape: (typeof SHAPES)[number]; buttonFill: (typeof FILLS)[number]; portfolio: (typeof PORTFOLIOS)[number]; motion: Motion;
  finish: (typeof FINISHES)[number]; backdrop: (typeof BACKDROPS)[number]; corner: (typeof CORNERS)[number];
}
export interface Section { id: SectionId; visible: boolean; title: string }
export interface Experience { id: string; role: string; company: string; period: string; description: string }
export interface Qualification { id: string; name: string; issuer: string; year: string }
export interface Service { id: string; name: string; description: string }
/** Images and galleries stay on the owner's device: they are far too large to travel in a link. */
export interface Project { id: string; name: string; description: string; url: string; image: string; role: string; year: string; challenge: string; approach: string; outcome: string; gallery: string[] }
export interface Link { label: string; url: string }

export interface Card {
  v: 2;
  id: string;
  /** Stable public id used so a re-shared card updates the saved contact instead of duplicating it. */
  shareId: string;
  label: string; purpose: Purpose; updatedAt: string;
  name: string; preferredName: string; title: string; company: string;
  monogram: string; photo: string; logo: string; tagline: string; backdropImage: string;
  contact: Record<ContactKey, string>;
  publicContact: Record<ContactKey, boolean>;
  intro: string; experience: Experience[]; qualifications: Qualification[]; services: Service[]; projects: Project[];
  skills: string[]; achievements: string[]; interests: string[]; links: Link[];
  sections: Section[];
  style: Style;
  /** Items the owner has confirmed as public in the share review. */
  reviewed: string[];
}
export interface Note { id: string; text: string; at: string }
export interface FollowUp { id: string; text: string; due: string; done: string }
export interface Event { at: string; text: string }
export interface Contact { id: string; card: Card; savedAt: string; favourite: boolean; categories: string[]; tags: string[]; notes: Note[]; followUps: FollowUp[]; history: Event[]; source: 'link' | 'manual' | 'import' }
export interface Brand { id: string; name: string; logo: string; photo: string; monogram: string; tagline: string; primary: string; secondary: string; font: FontId; tone: (typeof TONES)[number]; template: TemplateId }

export const LIMITS = { name: 48, preferred: 24, title: 64, company: 48, label: 32, intro: 480, monogram: 3, chip: 28, chips: 12, item: 100, items: 8, rows: 8, projects: 8, desc: 220, short: 60, url: 300, links: 8, section: 28, note: 1000, email: 80, phone: 32, tagline: 90, caseText: 400, gallery: 4, tag: 24, tags: 12 };

export const SECTION_TITLES: Record<SectionId, string> = {
  intro: 'About', experience: 'Experience', qualifications: 'Qualifications', services: 'Services', projects: 'Selected work',
  skills: 'Skills', achievements: 'Achievements', interests: 'Interests', links: 'Links', contact: 'Contact'
};
export const TEMPLATE_INFO: Record<TemplateId, { name: string; blurb: string; font: Exclude<FontId, 'template'>; style: Partial<Style> }> = {
  executive: { name: 'Executive', blurb: 'Composed serif on a deep field', font: 'serif', style: { tone: 'brand', primary: '#1F2F3F', secondary: '#7D8F9E', buttonShape: 'square', buttonFill: 'solid' } },
  creative: { name: 'Creative', blurb: 'Oversized type, one bold shape', font: 'expressive', style: { tone: 'light', primary: '#C8402A', secondary: '#23304A', buttonShape: 'pill', buttonFill: 'solid' } },
  technology: { name: 'Technology', blurb: 'A precise specification sheet', font: 'technical', style: { tone: 'dark', primary: '#8DB4F5', secondary: '#6B7785', buttonShape: 'rounded', buttonFill: 'outline' } },
  entrepreneur: { name: 'Entrepreneur', blurb: 'Company first, split in two', font: 'grotesk', style: { tone: 'light', primary: '#1D5240', secondary: '#B9CFC4', buttonShape: 'rounded', buttonFill: 'solid' } },
  minimalist: { name: 'Minimalist', blurb: 'Small type and a lot of space', font: 'sans', style: { tone: 'light', primary: '#33383D', secondary: '#9AA1A6', buttonShape: 'square', buttonFill: 'soft' } }
};
export const PURPOSE_INFO: Record<Purpose, { name: string; blurb: string; order: SectionId[] }> = {
  business: { name: 'Business card', blurb: 'For clients and colleagues', order: ['intro', 'services', 'experience', 'projects', 'qualifications', 'achievements', 'skills', 'interests', 'links', 'contact'] },
  networking: { name: 'Personal networking', blurb: 'For people you meet', order: ['intro', 'interests', 'skills', 'experience', 'projects', 'achievements', 'qualifications', 'services', 'links', 'contact'] },
  freelance: { name: 'Freelance portfolio', blurb: 'For prospective clients', order: ['intro', 'projects', 'services', 'skills', 'achievements', 'experience', 'qualifications', 'interests', 'links', 'contact'] },
  event: { name: 'Event profile', blurb: 'For a conference or talk', order: ['intro', 'achievements', 'projects', 'skills', 'experience', 'services', 'qualifications', 'interests', 'links', 'contact'] }
};

export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join('');
export const clean = (s: unknown, max: number) => Array.from(String(s ?? '').replace(/[<>\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, max).join('');

export function safeUrl(input: unknown): string {
  let u = String(input ?? '').trim().slice(0, LIMITS.url);
  if (!u) return '';
  if (/^mailto:[^\s@?]+@[^\s@?]+$/i.test(u)) return u;
  if (/^[^\s@:/]+@[^\s@:/]+\.[^\s@:/]+$/.test(u)) return 'mailto:' + u;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u;
  try {
    const p = new URL(u);
    if (p.protocol === 'http:') p.protocol = 'https:';
    return p.protocol === 'https:' && p.hostname.includes('.') && !p.username ? p.toString() : '';
  } catch { return ''; }
}
export const safeEmail = (s: unknown) => { const e = clean(s, LIMITS.email); return /^[^\s@,;?&]+@[^\s@,;?&]+\.[^\s@,;?&]+$/.test(e) ? e : ''; };
export const safePhone = (s: unknown) => { const p = clean(s, LIMITS.phone).replace(/[^\d+()\-. x]/gi, ''); return p.replace(/\D/g, '').length >= 5 ? p : ''; };
export const telHref = (p: string) => 'tel:' + p.replace(/x.*$/i, '').replace(/[^\d+]/g, '');
export const hostOf = (u: string) => { try { return u.startsWith('mailto:') ? u.slice(7) : new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
export function hash(s: string) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
export const initials = (n: string) => { const p = clean(n, 48).split(' ').filter(Boolean); return ((Array.from(p[0] ?? '')[0] ?? '') + (p.length > 1 ? Array.from(p[p.length - 1])[0] : '')).toUpperCase(); };
export const pick = <T extends string>(v: unknown, opts: readonly T[], d: T = opts[0]): T => (opts.includes(v as T) ? (v as T) : d);
export const hex = (v: unknown, d: string) => (/^#[0-9a-f]{6}$/i.test(String(v)) ? String(v).toUpperCase() : d);
const image = (v: unknown, max: number) => { const s = String(v ?? ''); return s.length < max && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : ''; };
const arr = (v: unknown): any[] => (Array.isArray(v) ? v : []);
const strs = (v: unknown, n: number, len: number) => [...new Set(arr(v).map((x) => clean(x, len)).filter(Boolean))].slice(0, n);
const rid = (v: unknown) => clean(v, 24).replace(/[^\w-]/g, '') || newId();

export function styleFor(template: TemplateId, keep: Partial<Style> = {}): Style {
  return { template, font: 'template', layout: 'signature', orientation: 'landscape', tone: 'light', primary: '#33383D', secondary: '#9AA1A6', buttonShape: 'rounded', buttonFill: 'solid', portfolio: 'featured', motion: 'subtle', finish: 'satin', backdrop: 'plain', corner: 'soft', ...keep, ...TEMPLATE_INFO[template].style };
}
export function normalizeStyle(raw: any): Style {
  const r = raw && typeof raw === 'object' ? raw : {};
  const t = pick(r.template, TEMPLATES), d = styleFor(t);
  return { template: t, font: pick(r.font, FONTS), layout: pick(r.layout, LAYOUTS), orientation: pick(r.orientation, ORIENTATIONS), tone: pick(r.tone, TONES, d.tone), primary: hex(r.primary, d.primary), secondary: hex(r.secondary, d.secondary),
    buttonShape: pick(r.buttonShape, SHAPES, d.buttonShape), buttonFill: pick(r.buttonFill, FILLS, d.buttonFill), portfolio: pick(r.portfolio, PORTFOLIOS), motion: pick(r.motion, MOTIONS),
    finish: pick(r.finish, FINISHES), backdrop: pick(r.backdrop, BACKDROPS), corner: pick(r.corner, CORNERS) };
}
function normalizeSections(raw: unknown, purpose: Purpose): Section[] {
  const out: Section[] = [];
  for (const s of arr(raw)) if (SECTION_IDS.includes(s?.id) && !out.some((o) => o.id === s.id)) out.push({ id: s.id, visible: s.visible !== false, title: clean(s.title, LIMITS.section) });
  for (const id of PURPOSE_INFO[purpose].order) if (!out.some((o) => o.id === id)) out.push({ id, visible: true, title: '' });
  return out;
}

/** Validates and sanitises any untrusted card: links, backups and stored data all pass through here. */
export function normalizeCard(raw: any): Card {
  const r = raw && typeof raw === 'object' ? raw : {}, c = r.contact && typeof r.contact === 'object' ? r.contact : {}, pc = r.publicContact && typeof r.publicContact === 'object' ? r.publicContact : {};
  const purpose = pick(r.purpose, PURPOSES);
  const website = safeUrl(c.website);
  return {
    v: 2, id: rid(r.id), shareId: rid(r.shareId), label: clean(r.label, LIMITS.label) || PURPOSE_INFO[purpose].name, purpose,
    updatedAt: isNaN(Date.parse(r.updatedAt)) ? new Date().toISOString() : new Date(r.updatedAt).toISOString(),
    name: clean(r.name, LIMITS.name), preferredName: clean(r.preferredName, LIMITS.preferred), title: clean(r.title, LIMITS.title), company: clean(r.company, LIMITS.company),
    monogram: clean(r.monogram, LIMITS.monogram), photo: image(r.photo, 400000), logo: image(r.logo, 250000), tagline: clean(r.tagline, LIMITS.tagline), backdropImage: image(r.backdropImage, 500000),
    contact: { email: safeEmail(c.email), phone: safePhone(c.phone), website: website.startsWith('https:') ? website : '', location: clean(c.location, LIMITS.short) },
    publicContact: { email: pc.email === true, phone: pc.phone === true, website: pc.website === true, location: pc.location === true },
    intro: clean(r.intro, LIMITS.intro),
    experience: arr(r.experience).slice(0, LIMITS.rows).map((x) => ({ id: rid(x?.id), role: clean(x?.role, LIMITS.short), company: clean(x?.company, LIMITS.short), period: clean(x?.period, 32), description: clean(x?.description, LIMITS.desc) })).filter((x) => x.role || x.company),
    qualifications: arr(r.qualifications).slice(0, LIMITS.rows).map((x) => ({ id: rid(x?.id), name: clean(x?.name, LIMITS.short), issuer: clean(x?.issuer, LIMITS.short), year: clean(x?.year, 16) })).filter((x) => x.name),
    services: arr(r.services).slice(0, LIMITS.rows).map((x) => ({ id: rid(x?.id), name: clean(x?.name, LIMITS.short), description: clean(x?.description, LIMITS.desc) })).filter((x) => x.name),
    projects: arr(r.projects).slice(0, LIMITS.projects).map((x) => ({ id: rid(x?.id), name: clean(x?.name, LIMITS.short), description: clean(x?.description, LIMITS.desc), url: safeUrl(x?.url), image: image(x?.image, 400000),
      role: clean(x?.role, LIMITS.short), year: clean(x?.year, 16), challenge: clean(x?.challenge, LIMITS.caseText), approach: clean(x?.approach, LIMITS.caseText), outcome: clean(x?.outcome, LIMITS.caseText), gallery: arr(x?.gallery).map((g) => image(g, 400000)).filter(Boolean).slice(0, LIMITS.gallery) })).filter((x) => x.name),
    skills: strs(r.skills, LIMITS.chips, LIMITS.chip), achievements: strs(r.achievements, LIMITS.items, LIMITS.item), interests: strs(r.interests, LIMITS.chips, LIMITS.chip),
    links: arr(r.links).slice(0, LIMITS.links).map((l) => ({ label: clean(l?.label, LIMITS.chip), url: safeUrl(l?.url) })).filter((l) => l.url).map((l) => ({ ...l, label: l.label || hostOf(l.url) })),
    sections: normalizeSections(r.sections, purpose), style: normalizeStyle(r.style),
    reviewed: arr(r.reviewed).map((x) => clean(x, 24)).slice(0, 30)
  };
}
export const blankCard = (p: Partial<Card> = {}): Card => normalizeCard({ style: styleFor('executive'), ...p });

export const hasContent = (c: Card, id: SectionId): boolean => {
  if (id === 'intro') return !!c.intro;
  if (id === 'contact') return CONTACT_KEYS.some((k) => c.publicContact[k] && c.contact[k]);
  return c[id].length > 0;
};
export const sectionTitle = (c: Card, id: SectionId) => c.sections.find((s) => s.id === id)?.title || SECTION_TITLES[id];

/** Exactly what other people can see. Hidden sections and private contact details are removed, not just concealed. */
export function publicView(c: Card): Card {
  const on = (id: SectionId) => c.sections.some((s) => s.id === id && s.visible);
  const contact = Object.fromEntries(CONTACT_KEYS.map((k) => [k, on('contact') && c.publicContact[k] ? c.contact[k] : ''])) as Card['contact'];
  return { ...c, contact, intro: on('intro') ? c.intro : '', experience: on('experience') ? c.experience : [], qualifications: on('qualifications') ? c.qualifications : [], services: on('services') ? c.services : [], projects: on('projects') ? c.projects : [],
    skills: on('skills') ? c.skills : [], achievements: on('achievements') ? c.achievements : [], interests: on('interests') ? c.interests : [], links: on('links') ? c.links : [],
    sections: c.sections.filter((s) => s.visible), label: '', reviewed: [] };
}
/** Keys that would be shared right now, used by the consent review. */
export function publicKeys(c: Card): string[] {
  const v = publicView(c);
  return [...v.sections.filter((s) => s.id !== 'contact' && hasContent(v, s.id)).map((s) => s.id as string), ...CONTACT_KEYS.filter((k) => v.contact[k]).map((k) => 'contact.' + k)];
}

const when = (v: any) => (isNaN(Date.parse(v)) ? new Date().toISOString() : String(v));
export const isDay = (v: unknown): v is string => /^\d{4}-\d{2}-\d{2}$/.test(String(v)) && !isNaN(Date.parse(String(v)));
/** Contacts saved before tags, reminders and history existed come through here unchanged, with empty lists added. */
export function normalizeContact(e: any): Contact {
  const card = normalizeCard(e?.card), id = clean(e?.id, 40) || card.id;
  return { id, card: { ...card, id }, savedAt: when(e?.savedAt), favourite: !!e?.favourite, source: e?.source === 'manual' || e?.source === 'link' ? e.source : 'import',
    categories: strs(e?.categories, 40, 24), tags: strs(e?.tags, LIMITS.tags, LIMITS.tag),
    notes: arr(e?.notes).map((n) => ({ id: rid(n?.id), text: String(n?.text ?? '').slice(0, LIMITS.note), at: when(n?.at) })).filter((n) => n.text),
    followUps: arr(e?.followUps).map((f) => ({ id: rid(f?.id), text: clean(f?.text, LIMITS.item), due: isDay(f?.due) ? f.due : '', done: f?.done ? when(f.done) : '' })).filter((f) => f.text && f.due),
    history: arr(e?.history).map((h) => ({ at: when(h?.at), text: clean(h?.text, 160) })).filter((h) => h.text).slice(0, 200) };
}
export function normalizeBrand(b: any): Brand {
  return { id: rid(b?.id), name: clean(b?.name, LIMITS.label) || 'Brand', logo: image(b?.logo, 250000), photo: image(b?.photo, 400000), monogram: clean(b?.monogram, LIMITS.monogram), tagline: clean(b?.tagline, LIMITS.tagline),
    primary: hex(b?.primary, '#1F2F3F'), secondary: hex(b?.secondary, '#7D8F9E'), font: pick(b?.font, FONTS), tone: pick(b?.tone, TONES), template: pick(b?.template, TEMPLATES) };
}
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dueFollowUps = (contacts: Contact[]) => contacts.flatMap((c) => c.followUps.filter((f) => !f.done).map((f) => ({ contact: c, followUp: f }))).sort((a, b) => a.followUp.due.localeCompare(b.followUp.due));
