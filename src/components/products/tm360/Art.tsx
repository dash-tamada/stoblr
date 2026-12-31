import { FACE, PIECES } from "@/brand/geometry";
import {
  ACTIVE, clockAt, CREAM, DAY, GOLD, hourName, INK, LENGTH, LONG_IDLE, ON_INK, PER_MIN, RULE_FROM, RULE_INK, RULE_MIN, RULE_NAMES, SEGS, SHOT, SHOTS, SNAPS,
} from "./sample";

/* The four acts of the dial as still pictures, for phones, reduced motion and no JavaScript. */

const R = 100, T = 19;
const at = (a: number, r: number) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;
const band = (a: number, b: number, r0 = R - T, r1 = R) => {
  const big = b - a > Math.PI ? 1 : 0;
  return `M${at(a, r1)}A${r1} ${r1} 0 ${big} 1 ${at(b, r1)}L${at(b, r0)}A${r0} ${r0} 0 ${big} 0 ${at(a, r0)}Z`;
};
/** A line to write along, turned over in the lower half so the words stay upright. */
const line = (mid: number, half: number, r: number) => (Math.cos(mid) < 0 ? `M${at(mid + half, r)}A${r} ${r} 0 0 0 ${at(mid - half, r)}` : `M${at(mid - half, r)}A${r} ${r} 0 ${half * 2 > Math.PI ? 1 : 0} 1 ${at(mid + half, r)}`);
const HOURS = [9, 10, 11, 12, 1, 2, 3, 4, 5, 6];
const text = { fontWeight: 820, fontStretch: "66%", textAnchor: "middle" } as const;

/** The mascot, flat, doing this product's job: one eye, looking. */
function Watcher({ s = 0.3, y = 0 }: { s?: number; y?: number }) {
  return (
    <g transform={`translate(${-FACE.w * s / 2} ${y - FACE.h * s / 2}) scale(${s})`} fill={INK}>
      <path d={FACE.earLeft} /><path d={FACE.earRight} /><path d={PIECES.crown} /><path d={PIECES.cheek} /><path d={PIECES.jaw} />
      <circle cx={163} cy={64.1} r={26.5} /><circle cx={163} cy={64.1} r={9} fill={GOLD} />
    </g>
  );
}

function Clock({ numbers }: { numbers?: boolean }) {
  return (
    <>
      <path d={band(clockAt(0), clockAt(LENGTH))} fill="#211d12" />
      <circle r={R - T - 2.8} fill={GOLD} />
      <path d={Array.from({ length: 12 }, (_, i) => `M${at((i * Math.PI) / 6, 76)}L${at((i * Math.PI) / 6, 72)}`).join("")} stroke={INK} strokeWidth={1.4} />
      {numbers && HOURS.map((h) => { const a = (h * Math.PI) / 6; return <text key={h} x={(Math.sin(a) * 64).toFixed(2)} y={(-Math.cos(a) * 64 + 3.4).toFixed(2)} fontSize={9.5} fill={INK} style={text}>{h}</text>; })}
    </>
  );
}

const box = "-114 -106 228 212";

export function Art({ n, className }: { n: number; className?: string }) {
  if (n === 0) return (
    <svg viewBox={box} className={className} aria-hidden="true">
      <Clock numbers />
      {SEGS.map((s) => <path key={s.at} d={band(s.clock + 0.004, s.clock + s.min * PER_MIN.clock - 0.004)} fill={ON_INK[s.app]} />)}
      <path id="tm-sample" d={line(clockAt(630), 0.6, R - T / 2)} fill="none" />
      <text fontSize={8} fill="#a39c7c" dy={2.8} style={text}><textPath href="#tm-sample" startOffset="50%">Sample day</textPath></text>
      <path d={band(clockAt(LONG_IDLE.at + 1), clockAt(LONG_IDLE.at + LONG_IDLE.min - 1), R + 2.4, R + 4.6)} fill={CREAM} />
    </svg>
  );
  if (n === 1) return (
    <svg viewBox="-122 -110 244 220" className={className} aria-hidden="true">
      <defs>
        <clipPath id="tm-shot"><rect width={SHOT.w} height={SHOT.h} rx={SHOT.r} /></clipPath>
        <filter id="tm-soft" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <Clock />
      <Watcher />
      {SNAPS.map((s, i) => {
        const a = clockAt(s.at), { bg, blocks } = SHOTS[s.app];
        return (
          <g key={s.at} transform={`translate(${(Math.sin(a) * 90.5 - 20).toFixed(2)} ${(-Math.cos(a) * 90.5 - 13.25).toFixed(2)}) scale(.25)`}>
            <rect x={-5} y={-5} width={SHOT.w + 10} height={SHOT.h + 10} rx={18} fill={INK} />
            {/* every other one is blurred */}
            <g clipPath="url(#tm-shot)"><g filter={i % 2 ? "url(#tm-soft)" : undefined}><rect width={SHOT.w} height={SHOT.h} fill={bg} />{blocks.map(([x, y, w, h, fill, r], k) => <rect key={k} x={x} y={y} width={w} height={h} rx={r} fill={fill} />)}</g></g>
          </g>
        );
      })}
    </svg>
  );
  if (n === 2) return (
    <svg viewBox={box} className={className} aria-hidden="true">
      <circle r={R - T - 2.8} fill={GOLD} />
      <Watcher />
      {RULE_MIN.map((m, i) => {
        const from = RULE_FROM[i], to = from + m * PER_MIN.sorted, mid = (from + to) / 2;
        return (
          <g key={m}>
            <path d={band(from, to)} fill={RULE_INK[i]} />
            <path id={`tm-rule-${i}`} d={line(mid, Math.min(1.2, (to - from) / 2), R - T / 2)} fill="none" />
            <text fontSize={i ? 8 : 11} dy={i ? 2.8 : 3.8} fill={i === 2 ? CREAM : INK} style={text}><textPath href={`#tm-rule-${i}`} startOffset="50%">{RULE_NAMES[i]}</textPath></text>
          </g>
        );
      })}
    </svg>
  );
  return (
    <svg viewBox="0 0 228 190" className={className} aria-hidden="true">
      <rect width={228} height={190} rx={22} fill={GOLD} />
      {SEGS.map((s) => <rect key={s.at} x={14 + s.h * 22.4} y={164 - (s.under + s.min) * 2.35} width={18.4} height={s.min * 2.35 - 0.8} fill={s.app === "Browser" ? CREAM : s.app === "Video editor" ? INK : s.app === "Chat" ? "#7a5a10" : s.app === "Mail" ? "#b27f0e" : "#3d3113"} />)}
      {DAY.map((d, i) => i % 2 === 0 && <text key={d.h} x={23.2 + i * 22.4} y={179} fontSize={9.5} fill={INK} style={text}>{hourName(d.h)}</text>)}
      <path d={ACTIVE.map((v, i) => `${i ? "L" : "M"}${23.2 + i * 22.4} ${(156 - v * 2.35).toFixed(1)}`).join("")} fill="none" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
