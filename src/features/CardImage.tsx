import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Card, publicView } from '../data/models';
import { fileName } from '../data/vcard';
import { useUI } from '../data/store';
import { ProCard } from '../card/ProCard';

/** Renders the real card off screen and saves it as a PNG. Public details only. */
export function CardImages({ card }: { card: Card }) {
  const [side, setSide] = useState<'front' | 'back' | null>(null), host = useRef<HTMLDivElement>(null), say = useUI((s) => s.say), pub = publicView(card);
  useEffect(() => {
    if (!side) return;
    let live = true;
    (async () => {
      try {
        const { toPng } = await import('html-to-image');
        await document.fonts.ready;
        await new Promise((r) => setTimeout(r, 250));
        const face = host.current!.querySelectorAll<HTMLElement>('.pc-face')[side === 'front' ? 0 : 1];
        const url = await toPng(face, { pixelRatio: 2, style: { transform: 'none', boxShadow: 'none', backfaceVisibility: 'visible' }, filter: (n) => !(n as HTMLElement).classList?.contains('light') });
        if (!live) return;
        const a = document.createElement('a'); a.href = url; a.download = `${fileName(card.name)}-card-${side}.png`; a.click();
      } catch { say('The image could not be created in this browser.'); }
      if (live) setSide(null);
    })();
    return () => { live = false; };
  }, [side]); // eslint-disable-line
  return (
    <div className="box">
      {(['front', 'back'] as const).map((s) => <button type="button" className="li" key={s} disabled={!!side} onClick={() => setSide(s)}><span className="sp"><span className="h3">{side === s ? 'Creating image…' : `Save card ${s} as an image`}</span></span></button>)}
      {side && createPortal(<div ref={host} aria-hidden="true" {...({ inert: '' } as object)} style={{ position: 'fixed', left: -20000, top: 0 }}><ProCard card={{ ...pub, style: { ...pub.style, motion: 'still' } }} size="640px" /></div>, document.body)}
    </div>
  );
}
