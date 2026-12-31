/**
 * The timeline's edit list: where everything sits, shared by the pictures and by the code that moves them.
 * One unit is 1/900 of the screen's height. x runs along the timeline; the playhead reads it.
 */

/** When the page moves. The stylesheet asks the same question. */
export const ACT = "(min-width: 1000px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Inside a clip: the pictures' own height, and how far down they start. */
export const SHOT = { h: 470, top: 26 };
export const CLIP_H = 590;

/* ---------- the clips and the names between them ---------- */
export type ShotName = "sources" | "kits" | "delete" | "fillers" | "tongues" | "wheels" | "mixer" | "title" | "swap";

type ClipPlan = { /** size of the name's letters */ font: number; /** its width in ems */ em: number; w: number; shots: [ShotName, number, number][] };
export const CLIPS: ClipPlan[] = [
  { font: 560, em: 1.488, w: 1250, shots: [["sources", 44, 540], ["kits", 700, 480]] },
  { font: 560, em: 1.411, w: 2470, shots: [["delete", 44, 768], ["fillers", 812, 1006], ["tongues", 1818, 600]] },
  { font: 480, em: 2.119, w: 2740, shots: [["wheels", 40, 880], ["mixer", 970, 430], ["title", 1450, 760], ["swap", 2260, 440]] },
];
const AIR = 90;
/** Left edge of each clip, and the middle of the name in front of it. */
export const AT = (() => {
  const out: { name: number; clip: number }[] = [];
  let x = 0;
  CLIPS.forEach((c, i) => {
    const wide = c.font * c.em;
    const name = i ? x + AIR + wide / 2 : 0;
    const clip = name + wide / 2 + AIR;
    out.push({ name, clip });
    x = clip + c.w;
  });
  return out;
})();
/** The playhead stops on the last picture. */
export const END = AT[AT.length - 1].clip + 2710;

/** Scroll distance against place on the timeline: quicker over the names, slower over the pictures. */
export const PACE = (() => {
  const s = [0], p = [0];
  const go = (to: number, speed: number) => { s.push(s[s.length - 1] + (to - p[p.length - 1]) / speed); p.push(to); };
  AT.forEach((a, i) => {
    go(a.clip + 40, i ? 3 : 2.2);
    go(i === AT.length - 1 ? END : a.clip + CLIPS[i].w, 2.2);
  });
  // the slope at each join is the gentler of its two neighbours, so the speed changes without a jolt
  const slope = s.map((_, i) => {
    const a = i ? (p[i] - p[i - 1]) / (s[i] - s[i - 1]) : 0, b = i < s.length - 1 ? (p[i + 1] - p[i]) / (s[i + 1] - s[i]) : 0;
    return !i ? b : i === s.length - 1 ? a : (2 * a * b) / (a + b);
  });
  return { s, p, slope, length: s[s.length - 1] };
})();
export function placeAt(d: number) {
  const { s, p, slope } = PACE;
  let i = 0;
  while (i < s.length - 2 && d > s[i + 1]) i++;
  const h = s[i + 1] - s[i], t = clamp((d - s[i]) / h), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p[i] + (t3 - 2 * t2 + t) * h * slope[i] + (3 * t2 - 2 * t3) * p[i + 1] + (t3 - t2) * h * slope[i + 1];
}

/* ---------- Edit: one sentence, word by word ---------- */
export const SAY = { font: 230, gap: 48, base: 410 };
export type SaidWord = { id: string; shot: "delete" | "fillers"; text: string; x: number; w: number; pose: number; /** taken out, and this much closes up */ cut?: number };
export const SAID: SaidWord[] = [
  { id: "so", shot: "delete", text: "So", x: 0, w: 209, pose: 0 },
  { id: "um", shot: "delete", text: "um", x: 257, w: 253, pose: 1, cut: 301 },
  { id: "today", shot: "delete", text: "today", x: 257, w: 463, pose: 2 },
  { id: "were", shot: "fillers", text: "we\u2019re", x: 0, w: 454, pose: 3 },
  { id: "like", shot: "fillers", text: "like", x: 502, w: 297, pose: 4, cut: 345 },
  { id: "pause", shot: "fillers", text: "", x: 502, w: 240, pose: 5, cut: 288 },
  { id: "at", shot: "fillers", text: "at the", x: 502, w: 456, pose: 6 },
];
