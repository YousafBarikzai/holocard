import { CSSProperties } from 'react';
export function StageBg({ accent }: { accent: string }) {
  return <div className="stage-bg" style={{ '--glow': accent } as CSSProperties} aria-hidden="true" />;
}
export const previewWidth = 'min(46vw, calc(30dvh * 63 / 88))';
