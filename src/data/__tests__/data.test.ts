import { beforeAll, describe, expect, it, vi } from 'vitest';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { deflateSync, strToU8 } from 'fflate';
import v1 from '../__fixtures__/v1.json';
import { contactsCsv, followUpIcs } from '../exports';
import { blankCard, normalizeCard, normalizeContact, publicKeys, publicView, safeUrl } from '../models';
import { decodeCard, encodeCard, encodeForQr, pack, payloadFromText, qrUrl, QR_BUDGET, shareUrl } from '../codec';
import { toVCard } from '../vcard';
import { SAMPLES } from '../samples';
import { contrast, palette } from '../../card/theme';

const BASE = 'https://yourname.github.io/holocard/';
const full = () => blankCard({ name: 'Zoë O’Neill-Åström', title: 'Head of R&D; Europe', company: 'Smith, Jones & Co', contact: { email: 'z@example.com', phone: '+44 20 7946 0000', website: 'https://example.com', location: 'York' }, publicContact: { email: true, phone: false, website: true, location: false }, intro: 'Hello, 世界. '.repeat(20), skills: ['One', 'Two'], interests: ['Secret hobby'], sections: [{ id: 'interests', visible: false, title: '' }, { id: 'skills', visible: true, title: 'Good at' }] as any });

describe('sharing', () => {
  it('round-trips every sample through both formats', () => {
    for (const { card } of SAMPLES) for (const p of [encodeCard(card), encodeForQr(card)]) {
      const d = decodeCard(p)!; expect(d).toBeTruthy();
      expect(pack(d)).toEqual(pack(card)); expect(d.style).toEqual(card.style); expect(d.id).toBe('r_' + card.shareId);
    }
  });
  it('never carries private or hidden data', () => {
    const c = full(), d = decodeCard(encodeCard(c))!, raw = JSON.stringify(pack(c));
    for (const s of ['7946', 'York', 'Secret hobby']) { expect(raw).not.toContain(s); expect(JSON.stringify(d)).not.toContain(s); expect(toVCard(c)).not.toContain(s); }
    expect(d.contact.email).toBe('z@example.com'); expect(d.sections[0]).toMatchObject({ id: 'skills', title: 'Good at' });
    expect(publicKeys(c)).toContain('contact.email'); expect(publicKeys(c)).not.toContain('contact.phone');
  });
  it('makes contact details private by default', () => expect(Object.values(blankCard({ contact: { email: 'a@example.com' } as any }).publicContact)).toEqual([false, false, false, false]));
  it('keeps QR codes within budget and decodable by a scanner', () => {
    const big = normalizeCard({ ...SAMPLES[0].card, projects: Array.from({ length: 8 }, (_, i) => ({ name: 'Project ' + i, description: Math.random().toString(36).repeat(12) })) });
    for (const card of [...SAMPLES.map((s) => s.card), big, full()]) for (const text of [qrUrl(card, BASE).url, toVCard(card, { compact: true })]) {
      if (text.startsWith('http')) expect(text.length).toBeLessThanOrEqual(QR_BUDGET);
      const { modules: m } = QRCode.create(text, { errorCorrectionLevel: text.length < 350 ? 'M' : 'L' }), k = 4, n = (m.size + 8) * k, px = new Uint8ClampedArray(n * n * 4).fill(255);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.floor(y / k) - 4, c = Math.floor(x / k) - 4; if (r >= 0 && c >= 0 && r < m.size && c < m.size && m.get(r, c)) px.fill(0, (y * n + x) * 4, (y * n + x) * 4 + 3); }
      expect(m.size).toBeLessThanOrEqual(101);
      expect(Buffer.from(jsQR(px, n, n)!.binaryData).toString()).toBe(text);
    }
    expect(qrUrl(big, BASE).omitted.length).toBeGreaterThan(0);
  });
  it('rejects damaged, oversized and hostile links', () => {
    for (const p of ['', '2.', '2.abc', 'Q!!', '1.zzz', '3.abc', 'x'.repeat(20000), encodeCard(SAMPLES[0].card).slice(0, -20)]) expect(decodeCard(p)).toBeNull();
    const bomb = '2.' + Buffer.from(deflateSync(strToU8('["' + 'a'.repeat(5e6) + '"]'))).toString('base64url'); expect(decodeCard(bomb)).toBeNull();
    expect(safeUrl('javascript:alert(1)')).toBe(''); expect(safeUrl('data:text/html,x')).toBe(''); expect(safeUrl('example.com')).toBe('https://example.com/');
    expect(normalizeCard({ name: '<img src=x>', photo: 'data:image/svg+xml;base64,AAAA' })).toMatchObject({ photo: '' });
  });
  it('finds the payload in pasted text', () => { const u = shareUrl(SAMPLES[1].card, undefined, BASE); expect(decodeCard(payloadFromText(`Here you go: ${u} `)!)?.name).toBe('Tomasz Ruda'); });
  it('v2 format is frozen', () => expect(decodeCard(FROZEN)?.name).toBe('Eleanor Whitcombe'));
});
const FROZEN = '2.dVZdb9pAEPwrJ7_2gmwgAd6atKCiplVUqcqDharDXrCFsa93NoR_39m7w7FUIhDg9a73Y2bnSKNlRaqG32tRtmhoS7D2nMh6Vkmhu21VZnj0zmAJDPrpDDv3gT0y_tHLV3zkdGz-0BtlHfcSyfFivpjcx7FMY-lfYxklq_FqsoL37Ot8tVjCy9_bsNdEJnIKy4O8lzM5lwtYI_JFfx4sOcI_TRlqMVtMH0ScJGOYbqkBJtV3ugRc287si2gjo7VQ3AEGBQJaDZkQqgM7TdkyyDx_tFH5K0w6p6zkhQacjE-rDsQ2rBEsjdDqIrYqO4zEj8a2DMLx4ngkCqU1IWxLQIiYHhlmybBL4EgevLzc7coM0xd_O4JccB5eJvysKgFpUpqzKHsYRTJNo6AEHyEyjpOZo3_YFpjW8EcdOdNNGywjqNkT3W3CzhGwEbZ861mv3H6MMLA0elGmhdLI_1nxTRnTnMWzqkkEL-uqiOeuCi4H189QRm7W0L6rwLnhhPuSAsPZ7_d3B8PaUIVvFIEq0ggyzFh6jMVTWGyIdtE0lc86c_U-QQjFl_IEdb9KInodxL6LuQ9LQoZ1fQIGfjEVGGLoVNIZPo81en8fI5bW6TTXehUYFwFgeaBsP5M6ADbbHbVH9ciinLvGtEHD3BcX2_DR4CjpIXwE9kEZM4BtqXIbXjf1Xb9ioI0_IRxDM6WvAsSn85FswO16jYKzBh3z43-i2vZyl4O2VO-DDlmXAvEs7oHoheI8ptwxXgNFwqJgppyuM7qx5OHx7-iXmxgCpsmNssAwVtnAChxmLf4odHzQMcVFfybuuzKHnvHQh4QTWCicBlZV3J5D7IXlyhZIqBVUnMl3SwzCzc1m8w8';

describe('case studies and exports', () => {
  it('a profile with every case study filled in still opens, even in a script that compresses badly', () => {
    let seed = 7; const cjk = (n: number) => Array.from({ length: n }, () => String.fromCharCode(0x4e00 + ((seed = (seed * 1103515245 + 12345) % 2147483648) % 3000))).join('');
    const c = blankCard({ name: 'A', projects: Array.from({ length: 8 }, (_, i) => ({ name: 'P' + i, description: cjk(220), challenge: cjk(400), approach: cjk(400), outcome: cjk(400) })) as any });
    expect(decodeCard(encodeCard(c))?.projects[7].outcome).toBe(c.projects[7].outcome);
    const q = qrUrl(c, BASE); expect(q.url.length).toBeLessThanOrEqual(QR_BUDGET); expect(q.brief).toBe(true);
  });
  it('keeps project images out of links', () => {
    const img = 'data:image/jpeg;base64,' + 'A'.repeat(400), c = blankCard({ name: 'A', backdropImage: img, projects: [{ name: 'P', image: img, gallery: [img] }] as any });
    expect(JSON.stringify(pack(c))).not.toContain('base64');
  });
  it('neutralises spreadsheet formulas but keeps phone numbers', () => {
    const csv = contactsCsv([normalizeContact({ id: 'x', card: { name: '=HYPERLINK("x")', contact: { phone: '+44 20 7946 0000' }, publicContact: { phone: true } }, notes: [{ text: '@cmd', at: '2026-01-01' }] })]);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`); expect(csv).toContain('"+44 20 7946 0000"');
  });
  it('writes a valid all-day calendar entry', () => {
    const v = followUpIcs('Ann, B', 'Call; soon', '2026-12-31', 'u1', new Date('2026-01-01T00:00:00Z'));
    expect(v).toContain('DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101'); expect(v).toContain('SUMMARY:Follow up with Ann\\, B'); expect(v).toContain('DTSTAMP:20260101T000000Z');
  });
});

describe('vCard', () => {
  it('escapes, folds and uses CRLF', () => {
    const v = toVCard(full()); expect(v).toContain('ORG:Smith\\, Jones & Co\r\n'); expect(v).toContain('TITLE:Head of R&D\\; Europe'); expect(v).toContain('N:O’Neill-Åström;Zoë;;;');
    for (const l of v.split('\r\n')) expect(Buffer.byteLength(l)).toBeLessThanOrEqual(75);
    expect(v.replace(/\r\n /g, '')).toContain('世界'); expect(v.replace(/\r\n/g, '')).not.toContain('\n');
  });
});

it('keeps text readable for any brand colour', () => {
  for (const { card } of SAMPLES) for (const tone of ['light', 'dark', 'brand'] as const) for (const primary of ['#FFFF00', '#808080', '#000000', '#FFFFFF', '#C8402A']) {
    const p = palette({ ...card.style, tone, primary, secondary: primary });
    for (const [a, b] of [[p.ink, p.bg], [p.mute, p.bg], [p.accent, p.bg], [p.onBtn, p.btn], [p.btnText, p.btnSoft], [p.onPrimary, p.primary]]) expect(contrast(a, b)).toBeGreaterThanOrEqual(4.3);
  }
});

describe('version 1 data', () => {
  let store: typeof import('../store'), backup: typeof import('../backup'); const mem = new Map<string, string>();
  // the fixture's entries plus the same person as links[0], as v1 would have saved them
  const vault = structuredClone(v1.vault) as any; vault.state.entries.push({ ...vault.state.entries[0], card: { ...vault.state.entries[0].card, serial: '0427', displayName: 'Aria Voss' } });
  beforeAll(async () => {
    vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) });
    vi.stubGlobal('window', { addEventListener() {} }); vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    mem.set('hc.me.v1', JSON.stringify(v1.me)); mem.set('hc.vault.v1', JSON.stringify(vault)); mem.set('hc.settings.v1', JSON.stringify(v1.settings));
    store = await import('../store'); backup = await import('../backup');
  });
  it('still opens old links', () => { const d = v1.links.map(decodeCard); expect(d.map((c) => c?.name)).toEqual(['Aria Voss', 'Theo Lindqvist']); expect(d[0]!.projects.length).toBeGreaterThan(0); });
  it('migrates the card, contacts and settings, and leaves the originals', () => {
    const old: any = (v1.me as any).state.card, c = store.useIdentities.getState().cards[0];
    expect(c).toMatchObject({ id: old.id, name: old.displayName, title: old.tagline, intro: old.bio, monogram: '🚀' }); expect(c.style.template).toBe('entrepreneur');
    expect(c.projects.length).toBe(old.projects.length); expect(c.achievements).toEqual(old.achievements); expect(publicView(c).achievements).toEqual([]);
    expect(store.useContacts.getState().contacts.length).toBe(vault.state.entries.length);
    expect(store.useSettings.getState()).toMatchObject({ gyro: false, motion: 'on' });
    expect(mem.has('hc.me.v1')).toBe(true); expect(mem.has('hc.identities.v2')).toBe(true); expect(mem.has('hc.contacts.v2')).toBe(true);
  });
  it('re-opening an old link updates the migrated contact rather than duplicating it', () => {
    const n = store.useContacts.getState().contacts.length; expect(store.useContacts.getState().save(decodeCard(v1.links[0])!)).toBe('updated'); expect(store.useContacts.getState().contacts.length).toBe(n);
  });
  it('backs up and restores, keeping notes', () => {
    const C = store.useContacts.getState(), id = C.contacts[0].id; C.addNote(id, 'Met in\nLeeds'); C.toggleCategory(id, 'Client');
    const text = backup.exportData(); backup.resetAll(); expect(store.useIdentities.getState().cards).toEqual([]); expect(mem.has('hc.me.v1')).toBe(false);
    expect(backup.importData(text)).toEqual({ cards: 1, contacts: 4 }); expect(store.useContacts.getState().contacts.find((c) => c.id === id)).toMatchObject({ categories: ['Client'], notes: [{ text: 'Met in\nLeeds' }] });
    const s1: any = v1; expect(backup.importData(JSON.stringify({ app: 'holocard', version: 1, me: s1.me.state.card, prefs: s1.me.state.prefs, vault: s1.vault.state.entries, settings: {} }))).toEqual({ cards: 1, contacts: 3 });
    expect(store.useContacts.getState().contacts.length).toBe(4); expect(() => backup.importData('{"app":"other"}')).toThrow();
  });
});
