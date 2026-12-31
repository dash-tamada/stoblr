import type { CSSProperties, ReactNode } from "react";
import { EYES_AT_REST, eyesPath, FACE as F, LOCKUP_WIDTH, WORD } from "./geometry";

/**
 * The opening frame: the logo being put together on its tile. Each piece is its own small
 * layer that is only moved, stretched or faded, so the graphics chip plays the whole thing by
 * itself and it stays smooth however busy the page is while it loads.
 */
function Piece({ name, x = 0, y = 0, children }: { name: string; x?: number; y?: number; children: ReactNode }) {
  return <svg viewBox={`0 0 ${F.w} ${F.h}`} className={`it it-${name}`} style={{ transformOrigin: `${(x / F.w) * 100}% ${(y / F.h) * 100}%` }}>{children}</svg>;
}

export function IntroTile() {
  const { visor: v, cutRight: r, cutLeft: l } = F;
  return (
    <div className="intro-tile" aria-hidden="true">
      <div className="intro-face">
        <Piece name="ear-l"><path d={F.earLeft} /></Piece>
        <Piece name="ear-r"><path d={F.earRight} /></Piece>
        <Piece name="head" x={163} y={F.h}><path d={F.head} /></Piece>
        <Piece name="cut-r" x={r.x + r.w} y={r.y}><rect x={r.x} y={r.y} width={r.w} height={r.h} /></Piece>
        <Piece name="cut-l" x={l.x} y={l.y}><rect x={l.x} y={l.y} width={l.w} height={l.h} /></Piece>
        <Piece name="visor" x={163} y={v.y + v.h / 2}><rect x={v.x} y={v.y} width={v.w} height={v.h} rx={v.r} /><path d={eyesPath(EYES_AT_REST)} fill="var(--cream)" /></Piece>
      </div>
      <div className="intro-word">
        {WORD.letters.map((c, i) => <svg key={c.ch} viewBox={`0 -1.7 ${LOCKUP_WIDTH} 82.2`} className="it it-letter" style={{ "--i": i } as CSSProperties}><path d={c.d} fillRule="evenodd" /></svg>)}
      </div>
    </div>
  );
}