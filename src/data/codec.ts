import LZString from 'lz-string';
import { CardProfile, SharePrefs, normalizeCard, hash } from './models';

export const SHARE_VERSION = 1;
const MAX_PAYLOAD = 9000;

const toB64Url = (bytes: Uint8Array): string => {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64Url = (s: string): Uint8Array => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
};

/** Build the compact, short-key snapshot. Respects the owner's selection; photos never leave the device. */
export function pack(card: CardProfile, prefs: SharePrefs): Record<string, unknown> {
  const o: Record<string, unknown> = {
    n: card.displayName, e: card.edition, sr: card.serial, m: card.mintedAt.slice(0, 10),
    br: [card.branding.accent.slice(1), card.branding.monogram, card.branding.emblem, card.branding.signature, card.branding.effect]
  };
  if (card.nickname) o.k = card.nickname;
  if (card.tagline) o.t = card.tagline;
  o.a = card.avatar.type === 'emoji' ? ['e', card.avatar.value] : ['m', ''];
  if (prefs.bio && card.bio) o.b = card.bio;
  if (prefs.interests && card.interests.length) o.i = card.interests;
  if (prefs.skills && card.skills.length) o.s = card.skills;
  if (prefs.achievements && card.achievements.length) o.c = card.achievements;
  if (prefs.projects && card.projects.length) o.p = card.projects.map((p) => [p.name, p.description, p.icon, p.url ?? '']);
  if (prefs.links && card.links.length) o.l = card.links.map((l) => [l.label, l.url]);
  return o;
}

export function encodeCard(card: CardProfile, prefs: SharePrefs): string {
  const json = JSON.stringify(pack(card, prefs));
  return `${SHARE_VERSION}.${toB64Url(LZString.compressToUint8Array(json))}`;
}

export function decodeCard(payload: string): CardProfile | null {
  try {
    if (!payload || payload.length > MAX_PAYLOAD) return null;
    const dot = payload.indexOf('.');
    if (dot < 1 || payload.slice(0, dot) !== '1') return null; // future versions plug in here
    const json = LZString.decompressFromUint8Array(fromB64Url(payload.slice(dot + 1)));
    if (!json) return null;
    const o = JSON.parse(json);
    if (!o || typeof o !== 'object' || typeof o.n !== 'string' || !o.n.trim()) return null;
    const br = Array.isArray(o.br) ? o.br : [];
    const a = Array.isArray(o.a) ? o.a : [];
    const card = normalizeCard({
      id: 'r_' + hash(String(o.sr) + '|' + String(o.n)),
      serial: o.sr, mintedAt: o.m, displayName: o.n, nickname: o.k, tagline: o.t, bio: o.b,
      avatar: { type: a[0] === 'e' ? 'emoji' : 'monogram', value: a[1] ?? '' },
      interests: o.i, skills: o.s, achievements: o.c,
      projects: (Array.isArray(o.p) ? o.p : []).map((p: any[], idx: number) => ({ id: 'p' + idx, name: p?.[0], description: p?.[1], icon: p?.[2], url: p?.[3] })),
      links: (Array.isArray(o.l) ? o.l : []).map((l: any[]) => ({ label: l?.[0], url: l?.[1] })),
      edition: o.e,
      branding: { accent: '#' + String(br[0] ?? ''), monogram: br[1], emblem: br[2], signature: br[3], effect: br[4] }
    });
    return card.displayName ? card : null;
  } catch { return null; }
}

export function appBaseUrl(): string {
  return new URL(import.meta.env.BASE_URL, window.location.href).toString();
}
export function buildShareUrl(card: CardProfile, prefs: SharePrefs): string {
  return `${appBaseUrl()}#/c/${encodeCard(card, prefs)}`;
}
export function payloadFromUrl(url: string): string | null {
  const m = url.match(/#\/c\/([^/?#]+)/);
  return m ? m[1] : null;
}
