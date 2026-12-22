/** Downscale in the browser. `cover` crops square (photos); otherwise the whole image fits (logos, project images). */
export function resize(src: string | File, max: number, o: { cover?: boolean; type?: string; q?: number } = {}): Promise<string> {
  return new Promise((res, rej) => {
    const url = typeof src === 'string' ? src : URL.createObjectURL(src), img = new Image();
    const done = () => { if (typeof src !== 'string') URL.revokeObjectURL(url); };
    img.onerror = () => { done(); rej(new Error('That image could not be read.')); };
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img, c = document.createElement('canvas'), x = c.getContext('2d')!;
      if (o.cover) { const m = Math.min(w, h), s = Math.min(max, m); c.width = c.height = s; x.drawImage(img, (w - m) / 2, Math.max(0, (h - m) * 0.3), m, m, 0, 0, s, s); }
      else { const k = Math.min(1, max / Math.max(w, h)); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); x.drawImage(img, 0, 0, c.width, c.height); }
      done(); res(c.toDataURL(o.type ?? 'image/jpeg', o.q ?? 0.82));
    };
    img.src = url;
  });
}
