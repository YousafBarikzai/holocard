import { describe, expect, it } from 'vitest';
import LZString from 'lz-string';
import { decodeCard, encodeCard, pack } from '../codec';
import { DEFAULT_PREFS, defaultCard, normalizeCard, safeUrl } from '../models';
import { SAMPLE_ME } from '../samples';

// import.meta.env.BASE_URL is only needed by buildShareUrl, not by these tests.
describe('share codec', () => {
  it('round-trips a full card', () => {
    const out = decodeCard(encodeCard(SAMPLE_ME, DEFAULT_PREFS))!;
    expect(out.displayName).toBe('Aria Voss');
    expect(out.projects).toHaveLength(4);
    expect(out.projects[0].url).toBe('https://example.com/lumen');
    expect(out.skills).toEqual(SAMPLE_ME.skills);
    expect(out.edition).toBe('obsidian');
    expect(out.branding.accent.toLowerCase()).toBe('#7cf5ff');
  });
  it('stays compact enough for a scannable QR', () => {
    expect(encodeCard(SAMPLE_ME, DEFAULT_PREFS).length).toBeLessThan(1500);
  });
  it('omits anything the owner did not select', () => {
    const prefs = { ...DEFAULT_PREFS, bio: false, projects: false, links: false, achievements: false };
    const out = decodeCard(encodeCard(SAMPLE_ME, prefs))!;
    expect(out.bio).toBe(''); expect(out.projects).toHaveLength(0); expect(out.links).toHaveLength(0); expect(out.achievements).toHaveLength(0);
    expect(JSON.stringify(pack(SAMPLE_ME, prefs))).not.toContain('Lumen');
  });
  it('never includes a photo avatar', () => {
    const c = { ...SAMPLE_ME, avatar: { type: 'photo' as const, value: 'data:image/jpeg;base64,AAAA' } };
    expect(JSON.stringify(pack(c, DEFAULT_PREFS))).not.toContain('base64');
    expect(decodeCard(encodeCard(c, DEFAULT_PREFS))!.avatar.type).toBe('monogram');
  });
  it('gives the same id to the same card so saving twice updates instead of duplicating', () => {
    expect(decodeCard(encodeCard(SAMPLE_ME, DEFAULT_PREFS))!.id).toBe(decodeCard(encodeCard(SAMPLE_ME, DEFAULT_PREFS))!.id);
  });
  it('rejects garbage, unknown versions and oversized input', () => {
    expect(decodeCard('')).toBeNull(); expect(decodeCard('1.garbage')).toBeNull(); expect(decodeCard('9.abc')).toBeNull();
    expect(decodeCard('1.' + 'A'.repeat(20000))).toBeNull();
  });
  it('sanitises hostile content from a crafted link', () => {
    const evil = { n: '<img src=x onerror=alert(1)>Eve', t: '<script>x</script>'.repeat(20), e: 'hacker', br: ['zzzzzz', '<b>', 'nope', '<i>sig', 'full'],
      p: [['P', 'd', 'x', 'javascript:alert(1)'], ['Q', 'd', 'x', 'data:text/html,<script>1</script>'], ['R', 'd', 'x', 'http://ok.example.com/a']],
      l: [['bad', 'javascript:alert(1)'], ['good', 'https://example.com'], ['mail', 'mailto:a@b.co']], i: Array(50).fill('x') };
    const payload = '1.' + Buffer.from(LZString.compressToUint8Array(JSON.stringify(evil))).toString('base64url');
    const c = decodeCard(payload)!;
    expect(c.displayName).not.toMatch(/[<>]/); expect(c.tagline).not.toMatch(/[<>]/); expect(c.tagline.length).toBeLessThanOrEqual(64);
    expect(c.edition).toBe('obsidian'); expect(c.branding.accent).toBe('#7CF5FF'); expect(c.branding.emblem).toBe('prism');
    expect(c.projects.map((p) => p.url)).toEqual([undefined, undefined, 'https://ok.example.com/a']);
    expect(c.links.map((l) => l.url)).toEqual(['https://example.com/', 'mailto:a@b.co']);
    expect(c.interests.length).toBeLessThanOrEqual(8);
  });
});

describe('url safety', () => {
  it('accepts https/mailto/bare domains only', () => {
    expect(safeUrl('github.com/me')).toBe('https://github.com/me');
    expect(safeUrl('http://a.io')).toBe('https://a.io/');
    expect(safeUrl('me@site.com')).toBe('mailto:me@site.com');
    for (const bad of ['javascript:alert(1)', 'data:text/html;base64,AA', 'ftp://x.com', 'file:///etc/passwd', 'localhost', '']) expect(safeUrl(bad)).toBe('');
  });
  it('normalizeCard survives junk', () => {
    expect(normalizeCard(null).displayName).toBe(''); expect(normalizeCard({ projects: 'x', links: 5 }).projects).toEqual([]);
    expect(defaultCard({ displayName: 'Ada Lovelace' }).branding.monogram).toBe('AL');
  });
});
