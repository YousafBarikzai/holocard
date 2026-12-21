import { EmblemId } from '../data/models';

const P: Record<EmblemId, JSX.Element> = {
  prism: <><path d="M50 8 92 80H8Z" /><path d="M50 8v72M29 44l42 0M18 62l64 0" /></>,
  orbit: <><ellipse cx="50" cy="50" rx="42" ry="16" /><ellipse cx="50" cy="50" rx="42" ry="16" transform="rotate(60 50 50)" /><ellipse cx="50" cy="50" rx="42" ry="16" transform="rotate(120 50 50)" /><circle cx="50" cy="50" r="5" /></>,
  crest: <><path d="M50 8 86 22v32c0 22-18 36-36 40C32 90 14 76 14 54V22Z" /><path d="M30 46l20 14 20-14M30 32l20 14 20-14" /></>,
  bolt: <><path d="M58 6 20 56h26l-6 38 40-52H54Z" /></>,
  wave: <><path d="M6 34c10-14 20-14 30 0s20 14 30 0 20-14 28 0" /><path d="M6 52c10-14 20-14 30 0s20 14 30 0 20-14 28 0" /><path d="M6 70c10-14 20-14 30 0s20 14 30 0 20-14 28 0" /></>,
  lotus: <><path d="M50 14c14 14 14 38 0 60C36 52 36 28 50 14Z" /><path d="M50 74C30 70 14 56 10 36c18 2 32 14 40 38Z" /><path d="M50 74c20-4 36-18 40-38-18 2-32 14-40 38Z" /><path d="M24 84h52" /></>,
  node: <><circle cx="50" cy="22" r="8" /><circle cx="20" cy="70" r="8" /><circle cx="80" cy="70" r="8" /><circle cx="50" cy="52" r="5" /><path d="M50 30v17M44 56 26 64M56 56l18 8M28 70h44" /></>,
  star: <><path d="M50 6l9 31 31-9-22 22 22 22-31-9-9 31-9-31-31 9 22-22L10 28l31 9Z" /></>
};

export function Emblem({ id, className, stroke = 2.4 }: { id: EmblemId; className?: string; stroke?: number }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[id] ?? P.prism}
    </svg>
  );
}
