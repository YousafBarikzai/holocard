/** Read-only support for HoloCard v1: stored cards, vault entries, backups and `1.` share links. */
import LZString from 'lz-string';
import { Card, Contact, hash, normalizeCard, styleFor, TemplateId, SectionId } from './models';

const TEMPLATE_FOR: Record<string, TemplateId> = { obsidian: 'executive', aurora: 'creative', chrome: 'technology', gold: 'entrepreneur', singularity: 'technology' };

export function fromV1(o: any, prefs?: any): Card {
  const r = o && typeof o === 'object' ? o : {}, av = r.avatar ?? {}, br = r.branding ?? {};
  const hide = (k: string) => prefs && prefs[k] === false;
  const map: [string, SectionId][] = [['bio', 'intro'], ['skills', 'skills'], ['interests', 'interests'], ['achievements', 'achievements'], ['projects', 'projects'], ['links', 'links']];
  const base = normalizeCard({ purpose: 'business' });
  return normalizeCard({
    id: r.id, shareId: hash(`${r.serial}|${r.displayName}`), updatedAt: r.mintedAt, name: r.displayName, preferredName: r.nickname, title: r.tagline, intro: r.bio,
    monogram: av.type === 'emoji' && av.value ? av.value : br.monogram, photo: av.type === 'photo' ? av.value : '',
    skills: r.skills, interests: r.interests, achievements: r.achievements, projects: r.projects, links: r.links,
    sections: base.sections.map((s) => ({ ...s, visible: !map.some(([p, id]) => id === s.id && hide(p)) })),
    style: styleFor(TEMPLATE_FOR[r.edition] ?? 'executive', av.type === 'photo' ? { layout: 'photo' } : {})
  });
}
export const contactFromV1 = (e: any): Contact => {
  const card = fromV1(e?.card);
  return { id: 'r_' + card.shareId, card, savedAt: isNaN(Date.parse(e?.savedAt)) ? new Date().toISOString() : e.savedAt, favourite: !!e?.favourite, categories: [], tags: [], notes: [], followUps: [], history: [], source: 'link' };
};
export function decodeV1(bytes: Uint8Array): Card | null {
  const o = JSON.parse(LZString.decompressFromUint8Array(bytes) || 'null');
  if (!o || typeof o.n !== 'string' || !o.n.trim()) return null;
  const br = Array.isArray(o.br) ? o.br : [], a = Array.isArray(o.a) ? o.a : [], l = (v: any) => (Array.isArray(v) ? v : []);
  return fromV1({ serial: o.sr, mintedAt: o.m, displayName: o.n, nickname: o.k, tagline: o.t, bio: o.b, avatar: { type: a[0] === 'e' ? 'emoji' : 'monogram', value: a[1] }, interests: o.i, skills: o.s, achievements: o.c,
    projects: l(o.p).map((p: any) => ({ name: p?.[0], description: p?.[1], url: p?.[3] })), links: l(o.l).map((x: any) => ({ label: x?.[0], url: x?.[1] })), edition: o.e, branding: { monogram: br[1] } });
}
