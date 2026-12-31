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

/* ---------- the four clips and the names between them ---------- */
export type ShotName =
  | "tracks" | "keys" | "multicam" | "reel"
  | "delete" | "fillers" | "tongues" | "laptop"
  | "wheels" | "mixer" | "title" | "swap"
  | "reframe" | "sources" | "kits" | "calendar";

type ClipPlan = { /** size of the name's letters */ font: number; /** its width in ems */ em: number; w: number; shots: [ShotName, number, number][] };
export const CLIPS: ClipPlan[] = [
  { font: 640, em: 1.244, w: 2090, shots: [["tracks", 24, 520], ["keys", 570, 470], ["multicam", 1076, 500], ["reel", 1612, 440]] },
  { font: 330, em: 3.726, w: 3014, shots: [["delete", 44, 768], ["fillers", 812, 1006], ["tongues", 1818, 600], ["laptop", 2450, 520]] },
  { font: 480, em: 2.119, w: 2740, shots: [["wheels", 40, 880], ["mixer", 970, 430], ["title", 1450, 760], ["swap", 2260, 440]] },
  { font: 400, em: 2.64, w: 2768, shots: [["reframe", 24, 1000], ["sources", 1060, 540], ["kits", 1650, 480], ["calendar", 2180, 520]] },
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
export const END = AT[3].clip + 2422;

/** Scroll distance against place on the timeline: quicker over the names, slower over the pictures. */
export const PACE = (() => {
  const s = [0], p = [0];
  const go = (to: number, speed: number) => { s.push(s[s.length - 1] + (to - p[p.length - 1]) / speed); p.push(to); };
  AT.forEach((a, i) => {
    go(a.clip + 40, i ? 3 : 2.2);
    go(i === 3 ? END : a.clip + CLIPS[i].w, 2.2);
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

/* ---------- Cut: six tracks. start, first cut, second cut, end ---------- */
export type TrackKind = "title" | "film" | "chips" | "sound";
export const TRACKS: [TrackKind, number, number, number, number][] = [
  ["title", 130, 250, 318, 520], ["film", 20, 196, 300, 580], ["film", 70, 350, 420, 560],
  ["chips", 20, 150, 222, 500], ["sound", 20, 290, 392, 590], ["sound", 50, 226, 280, 540],
];
export const ROW = { h: 66, pitch: 78, y: 4 };

/** The speed ramp the cat rides: flat at every keyframe. */
export const KEYS: [number, number][] = [[92, 398], [196, 350], [310, 200], [388, 246]];
export function rampY(x: number) {
  if (x <= KEYS[0][0]) return KEYS[0][1];
  for (let i = 1; i < KEYS.length; i++) if (x <= KEYS[i][0]) return mix(KEYS[i - 1][1], KEYS[i][1], ease(span(x, KEYS[i - 1][0], KEYS[i][0])));
  return KEYS[KEYS.length - 1][1];
}
/** How far each camera's take starts out of step. */
export const DRIFT = [-58, 84, -30];

/* ---------- Cut by text: one sentence, word by word ---------- */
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

/* ---------- Publish: one frame, four shapes ---------- */
export type Frame = { x: number; y: number; w: number; h: number };
export const SHAPES: [number, number][] = [[660, 372], [258, 458], [424, 424], [364, 455]];
export const FRAME_Y = 236;
/** Everything that draws the frame, as transforms on unit-sized pieces: four mattes, four corners, four edges. */
export function frameParts({ x, y, w, h }: Frame, area: { w: number; h: number }) {
  const l = x - w / 2, r = x + w / 2, t = y - h / 2, b = y + h / 2, c = 44, e = 4;
  const m = (tx: number, ty: number, sx = 1, sy = 1) => `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
  return [
    m(-24, -26, l + 24, area.h + 52), m(r, -26, area.w - r + 30, area.h + 52), m(l - 1, -26, w + 2, t + 26), m(l - 1, b, w + 2, area.h - b + 26),
    m(l, t), m(r, t, -1), m(r, b, -1, -1), m(l, b, 1, -1),
    m(l + c, t - e, w - c * 2, e * 2), m(l + c, b - e, w - c * 2, e * 2), m(l - e, t + c, e * 2, h - c * 2), m(r - e, t + c, e * 2, h - c * 2),
  ];
}
