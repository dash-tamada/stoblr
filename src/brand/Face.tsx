"use client";

import { useEffect, useId, useRef } from "react";
import { FACE as F } from "./geometry";
import { bringToLife } from "./gaze";

export type Mood = "rest" | "tiles" | "cut" | "scan";

type Props = {
  /** rest = the logo. The others are the same head doing each product's job. */
  mood?: Mood;
  /** Eyes follow the pointer and blink. */
  alive?: boolean;
  className?: string;
};

const eyePath = (x: number) => {
  const { y, h, w, lid } = F.eyes;
  const r = x + w, m = x + w / 2, b = y + h;
  return `M${x} ${lid}Q${x} ${y} ${m} ${y}Q${r} ${y} ${r} ${lid}Q${r} ${b} ${m} ${b}Q${x} ${b} ${x} ${lid}Z`;
};

const TILES = [0, 1, 2, 3];

/**
 * The Stoblr face. Shapes use `currentColor`; everything cut out of them uses
 * `--cut`, which should match whatever the face is sitting on.
 */
export function Face({ mood = "rest", alive = true, className = "" }: Props) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const eyes = useRef<SVGGElement>(null);
  const lid = useRef<SVGRectElement>(null);
  const hasEyes = mood === "rest" || mood === "cut";
  const life = useRef<ReturnType<typeof bringToLife> | null>(null);

  useEffect(() => {
    if (!alive || !hasEyes || !svg.current || !eyes.current || !lid.current) return;
    life.current = bringToLife(svg.current, eyes.current, lid.current, 0);
    return () => life.current?.stop();
  }, [alive, hasEyes]);

  const { visor: v, cutLeft: cl, cutRight: cr } = F;
  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${F.w} ${F.h}`}
      className={`face ${className}`}
      data-mood={mood}
      aria-hidden="true"
      onPointerDown={() => life.current?.startle()}
    >
      <defs>
        <clipPath id={`${id}v`}><rect x={v.x} y={v.y} width={v.w} height={v.h} rx={v.r} /></clipPath>
        {/* the two halves overlap inside the cut, so there is never a seam in the cheek */}
        <clipPath id={`${id}t`}><rect x="0" y="0" width="326" height="182" /></clipPath>
        <clipPath id={`${id}b`}><rect x="0" y="170" width="326" height="80" /></clipPath>
      </defs>
      <g fill="currentColor">
        <path className="ear ear-l" d={F.earLeft} />
        <path className="ear ear-r" d={F.earRight} />
        <g className="head">
          <g clipPath={`url(#${id}t)`}><path d={F.head} /></g>
          <g className="jaw"><g clipPath={`url(#${id}b)`}><path d={F.head} /></g></g>
        </g>
      </g>
      <g fill="var(--cut)">
        <rect className="cut cut-r" x={cr.x} y={cr.y} width={cr.w} height={cr.h} />
        <rect className="cut cut-l" x={cl.x} y={cl.y} width={mood === "cut" ? 270 : cl.w} height={cl.h} />
      </g>
      <g className="visor">
        <rect x={v.x} y={v.y} width={v.w} height={v.h} rx={v.r} fill="var(--cut)" />
        <g clipPath={`url(#${id}v)`}>
          {hasEyes && (
            <>
              <g ref={eyes} fill="currentColor">
                <path d={eyePath(F.eyes.left)} />
                <path d={eyePath(F.eyes.right)} />
              </g>
              <rect ref={lid} x={v.x} y={-20} width={v.w} height={F.eyes.lid + 20} fill="var(--cut)" />
            </>
          )}
          {mood === "tiles" && TILES.map((i) => (
            <rect key={i} className="tile" style={{ "--i": i } as React.CSSProperties} x={101 + i * 33} y={51.6} width={25} height={25} rx={5} fill="currentColor" />
          ))}
          {mood === "scan" && <g className="scanner"><circle cx={163} cy={64.1} r={26.5} fill="currentColor" /><circle cx={163} cy={64.1} r={9} fill="var(--cut)" /></g>}
        </g>
      </g>
    </svg>
  );
}
