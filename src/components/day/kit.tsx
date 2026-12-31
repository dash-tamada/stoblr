import { FACE } from "@/brand/geometry";

/** The section's whole palette. Ink and cream do the drawing; each product colour appears only with its product. */
export const K = "#0b0b0b"; // ink
export const K2 = "#2b2a26"; // ink, lit side
export const C = "#f3f2dd"; // cream
export const C2 = "#d5d3b6"; // cream, shadow side
export const V = "#9a6bff"; // DASH
export const B = "#22d3ff"; // HyperCut
export const G = "#fbbf24"; // TM360

/** Every scene is drawn on the same sheet: 940 wide, feet on y 400, street below that. */
export const SHEET = { w: 940, h: 470, floor: 400 };

/** The robot's eye, exactly as in the logo, moved to its own origin. */
export const EYE = (() => {
  const { w, h, y, lid } = FACE.eyes;
  const top = lid - y;
  return { w, h, rest: top / h, d: `M0 ${top}Q0 0 ${w / 2} 0Q${w} 0 ${w} ${top}Q${w} ${h} ${w / 2} ${h}Q0 ${h} 0 ${top}Z` };
})();

export function R({ x, y, w, h, f = K, r }: { x: number; y: number; w: number; h: number; f?: string; r?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={f} />;
}

export function L({ d, c = K, w = 4, dash, className }: { d: string; c?: string; w?: number; dash?: string; className?: string }) {
  return <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} className={className} />;
}

type Hair = "cap" | "bun" | "curls" | "long" | "short" | "phones";
export type PersonProps = {
  x: number;
  y?: number;
  s?: number;
  flip?: boolean;
  /** head and hands */ skin?: string;
  top?: string;
  leg?: string;
  hair?: Hair;
  hairC?: string;
  /** each arm is shoulder > elbow > hand, in the figure's own units (shoulder is about 0,-70) */
  arms?: number[][];
  stride?: number;
  sit?: boolean;
  /** drop the legs: standing behind a counter */
  half?: boolean;
  className?: string;
};

/** People are built like the robot: few blocks, soft corners, no faces. About 104 tall. */
export function Person({ x, y = SHEET.floor, s = 1, flip, skin = K, top = K, leg = K, hair = "short", hairC = K, arms = [], stride = 5, sit, half, className }: PersonProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className={className}>
        {!half && (sit
          ? <L d="M-3 -42H20V-4H27M3 -42" c={leg} w={10} />
          : <L d={`M-5 -38L${-5 - stride} -3h7M5 -38L${5 + stride} -3h7`} c={leg} w={9} />)}
        <path d="M-14 -36V-62Q-14 -80 1 -80Q15 -80 15 -62V-36Z" fill={top} />
        <circle cx={2} cy={-93} r={11.5} fill={skin} />
        {hair === "cap" && <path d="M-10 -94Q-10 -107 2 -107Q13 -107 14 -98H23V-94Z" fill={hairC} />}
        {hair === "bun" && <path d="M-10 -92Q-11 -107 3 -107Q14 -107 14 -96Q4 -96 -2 -99Q-6 -96 -10 -92ZM-17 -105a6 6 0 1 0 12 0a6 6 0 1 0 -12 0" fill={hairC} />}
        {hair === "curls" && <path d="M-13 -91a6 6 0 0 1 1 -11a7 7 0 0 1 9 -8a8 8 0 0 1 13 1a6 6 0 0 1 5 11Q3 -99 -4 -99Q-6 -94 -13 -91Z" fill={hairC} />}
        {hair === "long" && <path d="M14 -96Q14 -108 1 -108Q-13 -108 -13 -92V-68H-4V-95Q4 -95 14 -96Z" fill={hairC} />}
        {hair === "short" && <path d="M-10 -89Q-12 -107 3 -107Q14 -107 14 -97Q3 -97 -4 -99Q-5 -92 -10 -89Z" fill={hairC} />}
        {hair === "phones" && <><path d="M-10 -89Q-12 -107 3 -107Q14 -107 14 -97Q3 -97 -4 -99Q-5 -92 -10 -89Z" fill={hairC} /><path d="M-11 -94Q-11 -110 2 -110Q14 -110 14 -94" fill="none" stroke={C} strokeWidth={4} /><rect x={-3} y={-100} width={9} height={14} rx={4} fill={C} /></>}
        {arms.map((a, i) => (
          <g key={i}>
            <L d={`M${a[0]} ${a[1]}L${a[2]} ${a[3]}L${a[4]} ${a[5]}`} c={top} w={8} />
            <circle cx={a[4]} cy={a[5]} r={4.4} fill={skin} />
          </g>
        ))}
      </g>
    </g>
  );
}

/** The cat is in every scene. Sit: about 34 tall. Loaf: about 20 tall. */
export function Cat({ x, y, flip, c = K, eye, loaf, s = 1 }: { x: number; y: number; flip?: boolean; c?: string; eye?: string; loaf?: boolean; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill={c}>
      {loaf ? (
        <>
          <path d="M-22 0Q-26 -17 -6 -18Q4 -18 9 -14L10 -24L15 -18H20L25 -24L26 -11Q26 -4 20 -3Q18 0 12 0Z" />
          {eye && <path d="M13 -12h4M20 -12h4" stroke={eye} strokeWidth={2} />}
        </>
      ) : (
        <>
          <path d="M-12 0Q-15 -20 0 -24L-1 -38L5 -32H11L17 -38L17 -25Q17 -20 12 -18Q14 -8 12 0Z" />
          <path d="M-10 -2Q-26 -2 -24 -18" fill="none" stroke={c} strokeWidth={4.5} strokeLinecap="round" className="tail" />
          {eye && <path d="M4 -28h4M11 -28h4" stroke={eye} strokeWidth={2.4} />}
        </>
      )}
    </g>
  );
}

export function Tree({ x, s = 1, c = K, lit = K2 }: { x: number; s?: number; c?: string; lit?: string }) {
  return (
    <g transform={`translate(${x} 400) scale(${s})`}>
      <L d="M0 0V-96M0 -52L22 -78M0 -66L-20 -88" c={c} w={9} />
      <path d="M-62 -128Q-66 -196 -8 -200Q14 -232 50 -204Q84 -190 70 -140Q72 -92 20 -92H-24Q-60 -92 -62 -128Z" fill={c} />
      <path d="M50 -204Q84 -190 70 -140Q72 -92 20 -92Q52 -104 48 -146Q50 -178 50 -204Z" fill={lit} />
    </g>
  );
}

export function Lamp({ x, on, h = 250 }: { x: number; on?: boolean; h?: number }) {
  return (
    <g transform={`translate(${x} 400)`}>
      {on && <path d={`M34 ${-h + 14}H66L124 0H-26Z`} fill={C} opacity={0.13} />}
      <L d={`M0 0V${-h + 14}Q0 ${-h} 16 ${-h}H42`} c={K2} w={7} />
      <path d={`M30 ${-h}H70Q70 ${-h + 15} 50 ${-h + 15}Q30 ${-h + 15} 30 ${-h}Z`} fill={on ? C : K2} />
    </g>
  );
}

/** Flight case: the box every shoot is packed in. */
export function Case({ x, y, w, h, c = K, line = C }: { x: number; y: number; w: number; h: number; c?: string; line?: string }) {
  return (
    <g>
      <R x={x} y={y} w={w} h={h} f={c} r={5} />
      <path d={`M${x + 6} ${y + h * 0.4}H${x + w - 6}`} stroke={line} strokeWidth={2.5} />
      <R x={x + w / 2 - 7} y={y + h * 0.4 - 4} w={14} h={9} f={line} r={2} />
    </g>
  );
}

/** A small waveform, the same shape every time it's drawn. */
export const WAVE = [5, 9, 16, 8, 22, 30, 17, 26, 12, 7, 19, 33, 24, 14, 28, 18, 9, 21, 13, 6];
export function Wave({ x, y, c, step = 6, k = 1, n = WAVE.length }: { x: number; y: number; c: string; step?: number; k?: number; n?: number }) {
  return <path d={WAVE.slice(0, n).map((v, i) => `M${x + i * step} ${y - (v * k) / 2}v${v * k}`).join("")} stroke={c} strokeWidth={step * 0.5} strokeLinecap="round" />;
}
