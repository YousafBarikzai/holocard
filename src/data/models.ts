export type EditionId = 'obsidian' | 'aurora' | 'chrome' | 'gold' | 'singularity';
export type EmblemId = 'prism' | 'orbit' | 'crest' | 'bolt' | 'wave' | 'lotus' | 'node' | 'star';
export type EffectLevel = 'none' | 'subtle' | 'full';

export const EDITION_IDS: EditionId[] = ['obsidian', 'aurora', 'chrome', 'gold', 'singularity'];
export const EMBLEM_IDS: EmblemId[] = ['prism', 'orbit', 'crest', 'bolt', 'wave', 'lotus', 'node', 'star'];

export interface Link { label: string; url: string }
export interface Project { id: string; name: string; description: string; icon: string; url?: string }
export interface Avatar { type: 'monogram' | 'emoji' | 'photo'; value: string }
export interface Branding { accent: string; monogram: string; emblem: EmblemId; signature: string; effect: EffectLevel }

export interface CardProfile {
  v: 1;
  id: string;
  serial: string;
  mintedAt: string;
  displayName: string;
  nickname: string;
  tagline: string;
  bio: string;
  avatar: Avatar;
  interests: string[];
  skills: string[];
  achievements: string[];
  projects: Project[];
  links: Link[];
  edition: EditionId;
  branding: Branding;
}

/** What the owner chooses to include when sharing. Name, avatar, edition and branding are always the card face. */
export interface SharePrefs {
  bio: boolean; interests: boolean; skills: boolean; achievements: boolean; projects: boolean; links: boolean;
}
export const DEFAULT_PREFS: SharePrefs = { bio: true, interests: true, skills: true, achievements: true, projects: true, links: true };

export interface VaultEntry { card: CardProfile; savedAt: string; favourite: boolean; source: 'link' | 'showcase' | 'import' }

export const LIMITS = {
  name: 32, nick: 24, tagline: 64, bio: 280, chip: 24, chips: 8, achievement: 80, achievements: 5,
  projects: 6, projName: 40, projDesc: 140, links: 6, linkLabel: 24, url: 200, signature: 22, monogram: 3
};

export const ACCENTS = ['#7CF5FF', '#B48CFF', '#FF7AC8', '#FFD27A', '#7DFFB0', '#FF8A5C', '#8FB4FF', '#F2F2F2'];

export const clean = (s: unknown, max: number): string =>
  String(s ?? '').replace(/[<>\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/** Only https and mailto links survive. Bare domains get https://. */
export function safeUrl(input: unknown): string {
  let u = String(input ?? '').trim().slice(0, LIMITS.url);
  if (!u) return '';
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(u)) return u;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u) && !/^[a-z]+:/i.test(u)) return 'mailto:' + u;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u;
  try {
    const p = new URL(u);
    if (p.protocol === 'http:') p.protocol = 'https:';
    if (p.protocol !== 'https:' || !p.hostname.includes('.')) return '';
    return p.toString();
  } catch { return ''; }
}

export function hostOf(url: string): string {
  try { return url.startsWith('mailto:') ? url.slice(7) : new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}

const uid = () => Math.random().toString(36).slice(2, 10);
export const newId = uid;
export const newSerial = () => String(Math.floor(Math.random() * 9000) + 100).padStart(4, '0');

export function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export function defaultCard(partial: Partial<CardProfile> = {}): CardProfile {
  const name = partial.displayName ?? '';
  return normalizeCard({
    v: 1, id: newId(), serial: newSerial(), mintedAt: new Date().toISOString(),
    displayName: name, nickname: '', tagline: '', bio: '',
    avatar: { type: 'monogram', value: '' }, interests: [], skills: [], achievements: [], projects: [], links: [],
    edition: 'obsidian',
    branding: { accent: ACCENTS[0], monogram: initials(name), emblem: 'prism', signature: name.split(' ')[0] ?? '', effect: 'full' },
    ...partial
  });
}

export function initials(name: string): string {
  const parts = clean(name, LIMITS.name).split(' ').filter(Boolean);
  if (!parts.length) return '';
  return ((parts[0][0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

const list = (a: unknown, max: number, len: number): string[] =>
  (Array.isArray(a) ? a : []).map((x) => clean(x, len)).filter(Boolean).slice(0, max);

/** Validates and sanitises any untrusted card (share link, import file). Never trust input. */
export function normalizeCard(raw: any): CardProfile {
  const r = raw && typeof raw === 'object' ? raw : {};
  const br = r.branding && typeof r.branding === 'object' ? r.branding : {};
  const av = r.avatar && typeof r.avatar === 'object' ? r.avatar : {};
  const name = clean(r.displayName, LIMITS.name);
  const avType: Avatar['type'] = av.type === 'emoji' || av.type === 'photo' ? av.type : 'monogram';
  let avValue = clean(av.value, 8);
  if (avType === 'photo') {
    const v = String(av.value ?? '');
    avValue = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 150000 ? v : '';
  }
  const projects: Project[] = (Array.isArray(r.projects) ? r.projects : []).slice(0, LIMITS.projects).map((p: any) => {
    const url = safeUrl(p?.url);
    return { id: clean(p?.id, 12) || newId(), name: clean(p?.name, LIMITS.projName), description: clean(p?.description, LIMITS.projDesc), icon: clean(p?.icon, 4) || '◆', ...(url ? { url } : {}) };
  }).filter((p: Project) => p.name);
  const links: Link[] = (Array.isArray(r.links) ? r.links : []).slice(0, LIMITS.links).map((l: any) => ({ label: clean(l?.label, LIMITS.linkLabel), url: safeUrl(l?.url) })).filter((l: Link) => l.url);
  links.forEach((l) => { if (!l.label) l.label = hostOf(l.url); });
  const ed = EDITION_IDS.includes(r.edition) ? r.edition : 'obsidian';
  const em = EMBLEM_IDS.includes(br.emblem) ? br.emblem : 'prism';
  return {
    v: 1,
    id: clean(r.id, 24) || newId(),
    serial: clean(r.serial, 6).replace(/\D/g, '').padStart(4, '0').slice(0, 6) || newSerial(),
    mintedAt: isNaN(Date.parse(r.mintedAt)) ? new Date().toISOString() : new Date(r.mintedAt).toISOString(),
    displayName: name,
    nickname: clean(r.nickname, LIMITS.nick),
    tagline: clean(r.tagline, LIMITS.tagline),
    bio: clean(r.bio, LIMITS.bio),
    avatar: { type: avType, value: avValue },
    interests: list(r.interests, LIMITS.chips, LIMITS.chip),
    skills: list(r.skills, LIMITS.chips, LIMITS.chip),
    achievements: list(r.achievements, LIMITS.achievements, LIMITS.achievement),
    projects, links,
    edition: ed,
    branding: {
      accent: /^#[0-9a-f]{6}$/i.test(br.accent) ? br.accent : ACCENTS[0],
      monogram: clean(br.monogram, LIMITS.monogram).toUpperCase(),
      emblem: em,
      signature: clean(br.signature, LIMITS.signature),
      effect: br.effect === 'none' || br.effect === 'subtle' ? br.effect : 'full'
    }
  };
}
