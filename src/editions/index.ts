import { EditionId } from '../data/models';

export interface Edition { id: EditionId; name: string; code: string; blurb: string; swatch: [string, string]; secret?: boolean; pattern: string | null }

const svg = (body: string, vb = '0 0 200 200') =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`)}`;

/** Guilloché rosette engraved into the Royal Gold surface. */
const rosette = (() => {
  let g = '';
  for (let i = 0; i < 24; i++) g += `<ellipse cx="100" cy="100" rx="94" ry="${22 + (i % 3) * 3}" transform="rotate(${(i * 180) / 24} 100 100)"/>`;
  return svg(`<g fill="none" stroke="rgba(70,40,0,.55)" stroke-width=".55">${g}<circle cx="100" cy="100" r="98"/><circle cx="100" cy="100" r="70"/><circle cx="100" cy="100" r="42"/></g>`);
})();

/** Fine etched diamond lattice on the Obsidian glass. */
const lattice = svg('<path d="M0 12 12 0M-3 3 3-3M9 15 15 9" stroke="rgba(255,255,255,.07)" stroke-width=".6" fill="none"/>', '0 0 12 12');

export const EDITIONS: Record<EditionId, Edition> = {
  obsidian: { id: 'obsidian', name: 'Obsidian', code: 'OBS', blurb: 'Black glass with an oil-slick edge.', swatch: ['#2a2a36', '#0a0a0e'], pattern: lattice },
  aurora: { id: 'aurora', name: 'Aurora', code: 'AUR', blurb: 'Curtains of light drifting over deep water.', swatch: ['#2dffc0', '#6a4dff'], pattern: null },
  chrome: { id: 'chrome', name: 'Liquid Chrome', code: 'CHR', blurb: 'Mirror metal with a moving horizon.', swatch: ['#f2f5fa', '#59606c'], pattern: null },
  gold: { id: 'gold', name: 'Royal Gold', code: 'GLD', blurb: 'Brushed gold, engraved by machine.', swatch: ['#f6dc8c', '#9a6a1c'], pattern: rosette },
  singularity: { id: 'singularity', name: 'Singularity', code: 'SNG', blurb: 'A star collapsing into light.', swatch: ['#b48cff', '#000000'], secret: true, pattern: null }
};
export const EDITION_ORDER: EditionId[] = ['obsidian', 'aurora', 'chrome', 'gold', 'singularity'];
