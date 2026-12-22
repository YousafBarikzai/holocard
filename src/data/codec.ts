import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import { BACKDROPS, Card, CONTACT_KEYS, CORNERS, FINISHES, FILLS, FONTS, LAYOUTS, MOTIONS, normalizeCard, ORIENTATIONS, PORTFOLIOS, publicView, Section, SECTION_IDS, SectionId, SHAPES, TEMPLATES, TONES } from './models';
import { decodeV1 } from './legacy';

/* Share formats
   1.<base64url>  v1 (lz-string), still readable
   2.<base64url>  v2 link
   Q<base32>      v2 for QR codes: uppercase alphanumerics pack ~18% tighter in a QR
   DICT is part of the v2 format. Never edit it: add a new version instead. */
const DICT = strToU8('https://www.instagram.com/https://medium.com/https://dribbble.com/https://www.behance.net/https://x.com/https://www.linkedin.com/in/https://github.com/https://example.com/.co.uk.org.io Portfolio Website LinkedIn GitHub Email Bachelor of Science Master of Arts MBA University of London College Certified Professional Institute Award Winner International Senior Lead Head of Director Manager Founder Consultant Designer Developer Engineer Marketing Product Strategy Leadership Research Analytics Finance Operations Communication Project management Software TypeScript JavaScript React Python Photography Branding Typography Workshops Advisory Training Present 2020 2021 2022 2023 2024 2025 2026 – I help businesses and teams with years of experience working for clients companies people building design digital products services technology development management creative the that and from their through across which on the in the for the of the to the ","","","","');
const MAX = 48000, MAX_OUT = 150000;

const b64 = (b: Uint8Array) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const A32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const b32 = (b: Uint8Array) => { let out = '', v = 0, n = 0; for (const x of b) { v = ((v << 8) | x) & 0xffff; n += 8; while (n >= 5) { n -= 5; out += A32[(v >> n) & 31]; } } return n ? out + A32[(v << (5 - n)) & 31] : out; };
const unb32 = (s: string) => { const out: number[] = []; let v = 0, n = 0; for (const ch of s.toUpperCase()) { const i = A32.indexOf(ch); if (i < 0) throw new Error('bad'); v = ((v << 5) | i) & 0xffff; n += 5; if (n >= 8) { n -= 8; out.push((v >> n) & 255); } } return Uint8Array.from(out); };

const trim = (a: unknown[]) => { const x = [...a]; while (x.length && (x[x.length - 1] === '' || x[x.length - 1] === 0)) x.pop(); return x; };
const secIdx = (id: SectionId) => SECTION_IDS.indexOf(id);

/** Positional snapshot of the public view. Private fields cannot reach this function's output. */
export function pack(card: Card, images?: { photo?: string; logo?: string }): unknown[] {
  const c = publicView(card), s = c.style;
  const style = [TEMPLATES.indexOf(s.template), FONTS.indexOf(s.font), LAYOUTS.indexOf(s.layout), ORIENTATIONS.indexOf(s.orientation), TONES.indexOf(s.tone), s.primary.slice(1), s.secondary.slice(1), SHAPES.indexOf(s.buttonShape), FILLS.indexOf(s.buttonFill), PORTFOLIOS.indexOf(s.portfolio), MOTIONS.indexOf(s.motion), FINISHES.indexOf(s.finish), BACKDROPS.indexOf(s.backdrop), CORNERS.indexOf(s.corner)];
  return trim([
    c.name, c.title, c.company, c.preferredName, c.monogram, c.shareId, Math.floor(Date.parse(c.updatedAt) / 60000), style,
    c.sections.map((x) => (x.title ? [secIdx(x.id), x.title] : secIdx(x.id))),
    trim(CONTACT_KEYS.map((k) => c.contact[k])), c.intro,
    c.experience.map((x) => trim([x.role, x.company, x.period, x.description])), c.qualifications.map((x) => trim([x.name, x.issuer, x.year])), c.services.map((x) => trim([x.name, x.description])),
    c.projects.map((x) => trim([x.name, x.description, x.url, x.role, x.year, x.challenge, x.approach, x.outcome])), c.skills, c.achievements, c.interests, c.links.map((x) => [x.label, x.url]), images?.photo ?? '', images?.logo ?? '', c.tagline
  ]);
}
const squeeze = (card: Card, images?: { photo?: string; logo?: string }) => deflateSync(strToU8(JSON.stringify(pack(card, images))), { level: 9, mem: 9, dictionary: DICT });
export const encodeCard = (card: Card, images?: { photo?: string; logo?: string }) => '2.' + b64(squeeze(card, images));
export const encodeForQr = (card: Card) => 'Q' + b32(squeeze(card));

function unpack(o: any): Card | null {
  if (!Array.isArray(o) || typeof o[0] !== 'string' || !o[0].trim()) return null;
  const l = (v: any): any[] => (Array.isArray(v) ? v : []), s = l(o[7]), at = (list: readonly string[], i: any) => list[Number(i)];
  const listed: Section[] = l(o[8]).map((x) => ({ id: SECTION_IDS[Array.isArray(x) ? x[0] : x], visible: true, title: Array.isArray(x) ? x[1] : '' }));
  return normalizeCard({
    name: o[0], title: o[1], company: o[2], preferredName: o[3], monogram: o[4], shareId: o[5], updatedAt: Number.isFinite(o[6]) && Math.abs(o[6]) < 1e8 ? new Date(o[6] * 60000).toISOString() : undefined,
    style: { template: at(TEMPLATES, s[0]), font: at(FONTS, s[1]), layout: at(LAYOUTS, s[2]), orientation: at(ORIENTATIONS, s[3]), tone: at(TONES, s[4]), primary: '#' + s[5], secondary: '#' + s[6], buttonShape: at(SHAPES, s[7]), buttonFill: at(FILLS, s[8]), portfolio: at(PORTFOLIOS, s[9]), motion: at(MOTIONS, s[10]), finish: at(FINISHES, s[11]), backdrop: at(BACKDROPS, s[12]), corner: at(CORNERS, s[13]) },
    sections: listed, contact: Object.fromEntries(CONTACT_KEYS.map((k, i) => [k, l(o[9])[i]])), publicContact: { email: true, phone: true, website: true, location: true }, intro: o[10],
    experience: l(o[11]).map((x) => ({ role: x?.[0], company: x?.[1], period: x?.[2], description: x?.[3] })), qualifications: l(o[12]).map((x) => ({ name: x?.[0], issuer: x?.[1], year: x?.[2] })), services: l(o[13]).map((x) => ({ name: x?.[0], description: x?.[1] })),
    projects: l(o[14]).map((x) => ({ name: x?.[0], description: x?.[1], url: x?.[2], role: x?.[3], year: x?.[4], challenge: x?.[5], approach: x?.[6], outcome: x?.[7] })), skills: o[15], achievements: o[16], interests: o[17], links: l(o[18]).map((x) => ({ label: x?.[0], url: x?.[1] })), photo: o[19], logo: o[20], tagline: o[21]
  });
}
export function decodeCard(payload: string): Card | null {
  try {
    if (!payload || payload.length > MAX) return null;
    let card: Card | null = null;
    if (payload.startsWith('1.')) card = decodeV1(unb64(payload.slice(2)));
    else {
      const bytes = payload.startsWith('2.') ? unb64(payload.slice(2)) : /^q/i.test(payload) ? unb32(payload.slice(1)) : null;
      if (!bytes) return null;
      const out = inflateSync(bytes, { dictionary: DICT, out: new Uint8Array(MAX_OUT) });
      card = unpack(JSON.parse(strFromU8(out)));
    }
    if (!card?.name) return null;
    // Received cards only ever contain public data; ids derive from the sender's stable share id.
    return { ...card, id: 'r_' + card.shareId };
  } catch { return null; }
}

export const appBaseUrl = () => new URL(import.meta.env.BASE_URL, window.location.href).toString();
export const shareUrl = (card: Card, images?: { photo?: string; logo?: string }, base = appBaseUrl()) => `${base}#/c/${encodeCard(card, images)}`;
export const payloadFromText = (t: string) => t.trim().match(/#\/[cp]\/([\w.-]+)/)?.[1] ?? null;

/** QR codes have to stay scannable at arm's length, so long sections drop out of the QR (never the link) until it fits. */
export const QR_BUDGET = 780;
const DROP: SectionId[] = ['interests', 'achievements', 'qualifications', 'experience', 'projects', 'services', 'skills', 'links', 'intro'];
export function qrUrl(card: Card, base = appBaseUrl()): { url: string; omitted: SectionId[]; brief: boolean } {
  let c = publicView(card); const omitted: SectionId[] = []; let brief = false;
  const make = () => `${base}#/c/${encodeForQr(c)}`;
  let url = make();
  // Case study detail goes first, so the projects themselves survive where possible.
  if (url.length > QR_BUDGET && c.projects.some((p) => p.challenge || p.approach || p.outcome || p.role || p.year)) {
    c = { ...c, projects: c.projects.map((p) => ({ ...p, role: '', year: '', challenge: '', approach: '', outcome: '' })) }; brief = true; url = make();
  }
  for (const id of DROP) {
    if (url.length <= QR_BUDGET) break;
    const has = id === 'intro' ? !!c.intro : (c as any)[id].length > 0;
    if (!has) continue;
    c = { ...c, [id]: id === 'intro' ? '' : [] }; omitted.push(id); url = make();
  }
  // Dropping something large can leave room for smaller sections, most useful first.
  const full = { ...publicView(card), projects: c.projects.length ? c.projects : publicView(card).projects.map((p) => ({ ...p, role: '', year: '', challenge: '', approach: '', outcome: '' })) };
  for (const id of [...omitted].reverse()) {
    const kept = c; c = { ...c, [id]: full[id as 'skills'] }; const next = make();
    if (next.length <= QR_BUDGET) { url = next; omitted.splice(omitted.indexOf(id), 1); } else c = kept;
  }
  return { url, omitted, brief };
}
