import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { CardProfile, SharePrefs } from '../data/models';
import { buildShareUrl } from '../data/codec';
import { Sheet, Switch } from '../ui/ui';
import { Icon } from '../ui/Icon';
import { useUI } from '../data/ui-store';

const OPTS: { k: keyof SharePrefs; label: string; count: (c: CardProfile) => number }[] = [
  { k: 'bio', label: 'Biography', count: (c) => (c.bio ? 1 : 0) },
  { k: 'skills', label: 'Skills', count: (c) => c.skills.length },
  { k: 'interests', label: 'Interests', count: (c) => c.interests.length },
  { k: 'achievements', label: 'Achievements', count: (c) => c.achievements.length },
  { k: 'projects', label: 'Projects', count: (c) => c.projects.length },
  { k: 'links', label: 'Links', count: (c) => c.links.length }
];

export function PrefsList({ card, prefs, onChange }: { card: CardProfile; prefs: SharePrefs; onChange: (p: Partial<SharePrefs>) => void }) {
  return (
    <div className="panel">
      {OPTS.map((o) => {
        const n = o.count(card);
        return (
          <div className="row" key={o.k}>
            <div className="flex-1"><div className="text-[15px]">{o.label}</div><div className="text-xs" style={{ color: 'var(--mute)' }}>{n ? (o.k === 'bio' ? 'Included' : `${n} item${n > 1 ? 's' : ''}`) : 'Nothing added yet'}</div></div>
            <Switch checked={prefs[o.k] && n > 0} onChange={(v) => onChange({ [o.k]: v })} label={`Share ${o.label}`} />
          </div>
        );
      })}
    </div>
  );
}

export function ShareBody({ card, prefs, onPrefs }: { card: CardProfile; prefs: SharePrefs; onPrefs: (p: Partial<SharePrefs>) => void }) {
  const say = useUI((s) => s.say);
  const url = useMemo(() => buildShareUrl(card, prefs), [card, prefs]);
  const [svg, setSvg] = useState('');
  useEffect(() => { let on = true; QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0a0a0e', light: '#f4f2ea' } }).then((s) => on && setSvg(s)).catch(() => on && setSvg('')); return () => { on = false; }; }, [url]);
  const tooBig = url.length > 1700;
  const copy = async () => { try { await navigator.clipboard.writeText(url); say('Link copied'); } catch { say('Copy failed — long-press the link instead'); } };
  const canShare = typeof navigator.share === 'function';
  const native = async () => { try { await navigator.share({ title: `${card.displayName}'s HoloCard`, text: `Open ${card.displayName}'s HoloCard`, url }); } catch { /* cancelled */ } };
  const savePng = async () => {
    const data = await QRCode.toDataURL(url, { width: 720, margin: 3, errorCorrectionLevel: 'M', color: { dark: '#0a0a0e', light: '#f4f2ea' } });
    const a = document.createElement('a'); a.href = data; a.download = `holocard-${card.displayName.replace(/\W+/g, '-').toLowerCase() || 'card'}-qr.png`; a.click();
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="mx-auto rounded-3xl p-3" style={{ background: '#f4f2ea', width: 'min(72vw, 260px)', aspectRatio: '1', boxShadow: '0 0 60px color-mix(in srgb,' + card.branding.accent + ' 30%, transparent)' }}>
        {svg ? <div className="w-full h-full" role="img" aria-label={`QR code for ${card.displayName}'s card`} dangerouslySetInnerHTML={{ __html: svg.replace('<svg ', '<svg style="width:100%;height:100%;display:block" ') }} /> : <div className="w-full h-full grid place-items-center text-black/50 text-sm">Generating…</div>}
      </div>
      <p className="text-center text-sm" style={{ color: 'var(--mute)' }}>Scan with any phone camera to open this card.</p>
      {tooBig && <p className="text-center text-sm rounded-xl p-3" style={{ background: 'rgba(255,200,90,.1)', color: '#ffd27a' }}>This card is large, so the QR may be hard to scan. Turn off some sections below to shrink it.</p>}
      <div className="flex gap-2">
        <button className="btn btn-primary flex-1" onClick={copy}><Icon n="copy" size={18} />Copy link</button>
        {canShare && <button className="btn btn-ghost flex-1" onClick={native}><Icon n="share" size={18} />Share…</button>}
        <button className="iconbtn flex-none" style={{ width: 48, height: 48 }} onClick={savePng} aria-label="Save QR image"><Icon n="down" /></button>
      </div>
      <div>
        <div className="micro mb-2">What this link contains</div>
        <p className="text-[13px] mb-3 leading-relaxed" style={{ color: 'var(--mute)' }}>Always: name, nickname, tagline, monogram or emoji avatar, edition and styling. Photos never leave your phone. Choose the rest:</p>
        <PrefsList card={card} prefs={prefs} onChange={onPrefs} />
      </div>
      <div className="rounded-2xl p-4 text-[13px] leading-relaxed" style={{ background: 'rgba(124,245,255,.07)', border: '1px solid rgba(124,245,255,.2)', color: '#cfeff3' }}>
        <b className="font-semibold">A snapshot, not a live profile.</b> The link holds a copy of your card as it is right now, inside the link itself. Nothing is uploaded, and later edits won't update cards people have already saved.
      </div>
    </div>
  );
}

export function ShareSheet({ open, onClose, card, prefs, onPrefs }: { open: boolean; onClose: () => void; card: CardProfile; prefs: SharePrefs; onPrefs: (p: Partial<SharePrefs>) => void }) {
  return (
    <Sheet open={open} onClose={onClose} label="Share your card">
      <div className="flex items-center justify-between mb-4"><h2 className="font-display text-xl font-semibold">Share your card</h2><button className="iconbtn" onClick={onClose} aria-label="Close"><Icon n="x" /></button></div>
      <ShareBody card={card} prefs={prefs} onPrefs={onPrefs} />
    </Sheet>
  );
}
