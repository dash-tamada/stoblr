import {
  ACTIVE, APPS, APP_TOTAL, clockAt, CREAM, CREAM2, DAY, GOLD, hm, hourName, INK, INK2, LENGTH, LONG_IDLE, ON_GOLD, ON_INK, ON_PAPER,
  PER_MIN, RULE_FROM, RULE_INK, RULE_MIN, RULE_NAMES, RUNS, SEGS, SHOT, SHOTS, SNAPS,
} from "./sample";

/**
 * The dial, painted on one canvas the size of the screen. Everything it shows is a function of
 * one number, `p`, the distance scrolled counted in beats, so it can be drawn at any point,
 * forwards or backwards, and costs one repaint of one layer whatever is moving. Thick curves are
 * the slow part on a laptop's own graphics, so whatever holds still is painted once, kept as a
 * picture (a plate) and laid down again.
 */

/** When each title and each item comes up, in beats. */
export const TITLES = [-99, 4.35, 7.6, 11.85];
export const ITEMS = [[-99, 1.25, 2.25, 3.25], [4.5, 5.55, 6.5], [7.75, 8.85, 9.9], [11.95, 12.95, 13.95, 14.95]];
export const LAST_BEAT = 16.1;
/** Between the rules and the reports the ring is on its own for a moment. */
export const GAP: [number, number] = [10.9, 11.85];

type RGB = readonly [number, number, number];
const TAU = Math.PI * 2, D = Math.PI / 180;
const rgb = (s: string): RGB => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const quint = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
const back = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);
/** Up, held, and away again. */
const hump = (p: number, a: number, b: number, c: number, d: number) => ease(span(p, a, b)) * (1 - ease(span(p, c, d)));
const css = (c: RGB) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const blend = (a: RGB, b: RGB, t: number): RGB => (t <= 0 ? a : t >= 1 ? b : [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]);

const TRACK = "#211d12", NIGHT = "#15130d";
const C_INK = SEGS.map((s) => rgb(ON_INK[s.app])), C_GOLD = SEGS.map((s) => rgb(ON_GOLD[s.app])), C_PAPER = SEGS.map((s) => rgb(ON_PAPER[s.app])), C_RULE = SEGS.map((s) => rgb(RULE_INK[s.rule]));
/** The stretches of each app. One app is one colour, so they can share a stroke. */
const BY_APP = APPS.map((app) => SEGS.map((s, i) => ({ s, i })).filter((e) => e.s.app === app));
/** Five sample computers, the first being the one the page has followed so far. Two have gone offline. */
const LANES = [{ shift: 0, until: 999 }, { shift: 131, until: 999 }, { shift: 287, until: 262 }, { shift: 388, until: 999 }, { shift: 214, until: 341 }];
/** Departments, teams, roles: the same circle cut finer each time. */
const NEST = [[5, 4, 3], [3, 2, 2, 1.6, 1.4, 1, 1], [1.7, 1.3, 1, 1.1, 0.9, 1.2, 0.8, 1, 0.6, 0.8, 0.6, 0.5, 0.5]].map((list, n) => {
  const all = list.reduce((a, b) => a + b, 0);
  let a = -Math.PI;
  return list.map((v, i) => { const from = a; a += (v / all) * TAU; return { from, to: a, fill: [[GOLD, "#c48d12", CREAM], [CREAM, "#fbdc8a", "#8a6a1c", GOLD], ["#c48d12", GOLD, "#fbdc8a", CREAM, "#8a6a1c"]][n][i % (3 + n)] }; });
});
const TEAM = ACTIVE.map((v, i) => ((ACTIVE[i - 1] ?? v) + v * 2 + (ACTIVE[i + 1] ?? v)) / 4);
/** The minute the hand waits at while the other computers are looked at. */
const WATCHED = 425;
/** The day's own clock while the ring fills: which minute the hand is on. */
const minuteAt = (p: number) => (p < 1.2 ? mix(0, 160, span(p, -1.6, 1.2)) : p < 3.55 ? mix(160, WATCHED, ease(span(p, 1.2, 2.25))) : mix(WATCHED, LENGTH, ease(span(p, 3.6, 4.2))));
const snapAt = (i: number) => 4.55 + i * 0.085;

type Plate = "bed" | "names" | "day" | "lanes";
export type Ring = { size: (w: number, h: number, dpr: number) => void; /** `seen` is false while the dial is still below the screen. */ draw: (p: number, seen: boolean) => void; free: () => void };

export function makeRing(canvas: HTMLCanvasElement, family: string): Ring {
  const screen = canvas.getContext("2d", { alpha: false })!;
  let g: CanvasRenderingContext2D = screen;
  let W = 0, H = 0, R = 0, T = 0, cx = 0, cy = 0, sw = 0, sh = 0;
  let sharp: Record<string, HTMLCanvasElement> = {}, soft: Record<string, HTMLCanvasElement> = {}, shut: HTMLCanvasElement | null = null;
  let plates: Partial<Record<Plate, HTMLCanvasElement>> = {}, jobs: (() => void)[] = [], timer = 0;

  const type = (px: number, weight = 820, wide = false) => { g.font = `${weight} ${wide ? "semi-condensed" : "extra-condensed"} ${px.toFixed(1)}px ${family}`; };
  const box = (x: number, y: number, w: number, h: number, r: number, c: CanvasRenderingContext2D = g) => { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };

  /** One stretch: a piece of ring, a piece of line or a block, depending on how far `bend` has gone. */
  const slab = (x: number, y: number, turn: number, bend: number, long: number, thick: number, fill: string) => {
    if (long < 0.3 || thick < 0.3) return;
    if (Math.abs(bend * long) > 0.003) {
      const r = 1 / bend, half = Math.abs(bend * long) / 2;
      g.strokeStyle = fill; g.lineWidth = thick;
      g.beginPath(); g.arc(x - Math.sin(turn) * r, y + Math.cos(turn) * r, r, turn - Math.PI / 2 - half, turn - Math.PI / 2 + half); g.stroke();
      return;
    }
    const c = Math.cos(turn), s = Math.sin(turn), a = long / 2, b = thick / 2;
    g.fillStyle = fill;
    g.beginPath(); g.moveTo(x - c * a + s * b, y - s * a - c * b); g.lineTo(x + c * a + s * b, y + s * a - c * b); g.lineTo(x + c * a - s * b, y + s * a + c * b); g.lineTo(x - c * a - s * b, y - s * a + c * b); g.closePath(); g.fill();
  };
  const arc = (from: number, to: number, r: number, thick: number, fill: string, gap = 0) => {
    const half = (to - from) / 2 - gap / 2 / r;
    if (half <= 0 || thick < 0.3) return;
    g.strokeStyle = fill; g.lineWidth = thick;
    const mid = (from + to) / 2 - Math.PI / 2;
    g.beginPath(); g.arc(cx, cy, r, mid - half, mid + half); g.stroke();
  };
  /** Many pieces of the same ring in one colour, in one stroke. */
  const arcs = (list: (readonly [number, number])[], r: number, thick: number, fill: string, gap: number, oy = cy) => {
    if (thick < 0.3) return;
    g.strokeStyle = fill; g.lineWidth = thick; g.beginPath();
    for (const [from, to] of list) {
      const half = (to - from) / 2 - gap / 2 / r, mid = (from + to) / 2 - Math.PI / 2;
      if (half <= 0) continue;
      g.moveTo(cx + Math.cos(mid - half) * r, oy + Math.sin(mid - half) * r); g.arc(cx, oy, r, mid - half, mid + half);
    }
    g.stroke();
  };
  const spot = (a: number, r: number) => [cx + Math.sin(a) * r, cy - Math.cos(a) * r] as const;
  /** Words along the ring, always the right way up. */
  const round = (text: string, a: number, r: number, px: number, fill: string) => {
    type(px); g.fillStyle = fill; g.textAlign = "center"; g.textBaseline = "middle";
    const wide = [...text].map((c) => g.measureText(c).width), all = wide.reduce((x, y) => x + y, 0), low = Math.cos(a) < 0, dir = low ? -1 : 1;
    let run = -all / 2;
    [...text].forEach((c, i) => {
      const at = a + (dir * (run + wide[i] / 2)) / r, [x, y] = spot(at, r);
      run += wide[i];
      g.save(); g.translate(x, y); g.rotate(at + (low ? Math.PI : 0)); g.fillText(c, 0, 0); g.restore();
    });
  };
  const pill = (x: number, y: number, text: string, px: number, bg: string, fg: string, turn = 0, ban = false) => {
    type(px, 760, true);
    const w = g.measureText(text).width + px * (ban ? 3.1 : 1.7), h = px * 2.05;
    g.save(); g.translate(x, y); g.rotate(turn);
    g.fillStyle = bg; box(-w / 2, -h / 2, w, h, h * 0.36); g.fill();
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, ban ? px * 0.72 : 0, px * 0.05);
    if (ban) { g.beginPath(); g.arc(-w / 2 + px * 1.18, 0, px * 0.56, 0, TAU); g.fill(); g.fillStyle = bg; g.fillRect(-w / 2 + px * 0.82, -px * 0.1, px * 0.72, px * 0.2); }
    g.restore();
    return w;
  };

  /* ---------- the sample screenshots, painted once: sharp, blurred, and the back of the card ---------- */
  const paintShots = (dpr: number) => {
    sharp = {}; soft = {};
    const card = () => { const c = document.createElement("canvas"); c.width = Math.ceil(sw * dpr); c.height = Math.ceil(sh * dpr); const x = c.getContext("2d")!; x.scale(c.width / SHOT.w, c.height / SHOT.h); x.beginPath(); x.roundRect(0, 0, SHOT.w, SHOT.h, SHOT.r); x.clip(); return [c, x] as const; };
    for (const name of new Set(SNAPS.map((s) => s.app))) {
      const { bg, blocks } = SHOTS[name], [c, x] = card();
      x.fillStyle = bg; x.fillRect(0, 0, SHOT.w, SHOT.h);
      for (const [a, b, w, h, fill, r = 0] of blocks) { x.fillStyle = fill; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }
      sharp[name] = c;
      // squeeze it down to a few pixels and stretch it back: a blur without a filter
      const tiny = document.createElement("canvas"); tiny.width = 11; tiny.height = 7;
      const small = document.createElement("canvas"); small.width = 40; small.height = 26;
      const t = tiny.getContext("2d")!, m = small.getContext("2d")!, [f, y] = card();
      t.imageSmoothingQuality = m.imageSmoothingQuality = y.imageSmoothingQuality = "high";
      m.drawImage(c, 0, 0, 40, 26); t.drawImage(small, 0, 0, 11, 7); m.drawImage(tiny, 0, 0, 40, 26);
      y.fillStyle = bg; y.fillRect(0, 0, SHOT.w, SHOT.h); y.drawImage(small, -4, -3, SHOT.w + 8, SHOT.h + 6);
      soft[name] = f;
    }
    const [b, x] = card();
    x.fillStyle = "#8a6a1c"; x.fillRect(0, 0, SHOT.w, SHOT.h);
    x.fillStyle = INK; x.beginPath(); x.roundRect(9, 9, SHOT.w - 18, SHOT.h - 18, 8); x.fill();
    x.fillStyle = GOLD; x.beginPath(); x.arc(80, 46, 13, 0, TAU); x.fill(); x.beginPath(); x.moveTo(75, 50); x.lineTo(85, 50); x.lineTo(90, 76); x.lineTo(70, 76); x.closePath(); x.fill();
    shut = b;
  };

  /* ---------- plates: what holds still, painted once ---------- */
  /** Plates sit on whole pixels, so they come out exactly as sharp as painting it again would. */
  const seat = () => { const kx = canvas.width / W, ky = canvas.height / H, S = R * 2.06; return { kx, ky, x: Math.floor((cx - S / 2) * kx) / kx, y: Math.floor((cy - S / 2) * ky) / ky, w: Math.ceil(S * kx) + 1, h: Math.ceil(S * ky) + 1 }; };
  const bake = (name: Plate, paint: () => void) => {
    const s = seat(), c = document.createElement("canvas");
    c.width = s.w; c.height = s.h;
    g = c.getContext("2d")!; g.setTransform(s.kx, 0, 0, s.ky, -s.x * s.kx, -s.y * s.ky);
    try { paint(); } finally { g = screen; }
    plates[name] = c;
  };
  const lay = (name: Plate, alpha = 1) => {
    const c = plates[name];
    if (!c || alpha <= 0) return;
    const s = seat();
    g.globalAlpha = alpha; g.drawImage(c, s.x, s.y, s.w / s.kx, s.h / s.ky); g.globalAlpha = 1;
  };
  const ticks = () => {
    const rim = R - T - R * 0.028;
    g.strokeStyle = INK;
    for (const [step, len, w] of [[2.5, 0.022, 0.0045], [30, 0.042, 0.012]]) {
      g.lineWidth = Math.max(1.4, R * w); g.beginPath();
      for (let a = 0; a < 360; a += step) { const [x1, y1] = spot(a * D, rim - R * 0.022), [x2, y2] = spot(a * D, rim - R * (0.022 + len)); g.moveTo(x1, y1); g.lineTo(x2, y2); }
      g.stroke();
    }
  };
  const disc = (r: number) => { g.fillStyle = GOLD; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); };
  /** The empty track the day runs in. */
  const track = () => {
    const r = R - T / 2;
    arc(clockAt(LENGTH), clockAt(720), r, T, NIGHT, 4);
    arc(clockAt(0), clockAt(LENGTH), r, T, TRACK);
    round("Sample day", clockAt(630), r, Math.max(16, R * 0.062), "#a39c7c");
  };
  /** The end of one computer's lane: still online, or gone. */
  const dot = (n: number, m: number) => {
    const lane = T / LANES.length, [x, y] = spot(clockAt(Math.min(m, LANES[n].until)), R - lane * (n + 0.5)), on = LANES[n].until > m;
    g.beginPath(); g.arc(x, y, lane * (on ? 0.6 : 0.42), 0, TAU); g.fillStyle = on ? CREAM : INK; g.fill();
    if (!on) { g.strokeStyle = "#a39c7c"; g.lineWidth = Math.max(2, lane * 0.18); g.stroke(); }
  };
  const lanes = () => LANES.forEach((l, n) => {
    const lane = T / LANES.length, rr = R - lane * (n + 0.5), end = Math.min(WATCHED, l.until);
    if (n) arc(clockAt(0), clockAt(LENGTH), rr, lane * 0.62, "#322b18");
    for (const s of SEGS) for (const a of n ? [s.at + l.shift - LENGTH, s.at + l.shift] : [s.at]) if (a + s.min > 0 && a < end) arc(clockAt(Math.max(0, a)), clockAt(Math.min(end, a + s.min)), rr, lane * 0.62, ON_INK[s.app], n ? 0 : 1.6);
    dot(n, WATCHED);
  });
  const names = () => {
    type(R * 0.074); g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle";
    for (let h = 1; h <= 12; h++) { const [x, y] = spot(h * 30 * D, R - T - R * 0.143); g.globalAlpha = h === 7 || h === 8 ? 0.38 : 1; g.fillText(String(h), x, y); }
    g.globalAlpha = 1;
  };
  /** They are painted one at a time while the dial is still on its way; if it arrives first, the rest are done at once. */
  const work = () => { jobs.shift()?.(); timer = jobs.length ? window.setTimeout(work, 40) : 0; };
  const hurry = () => { clearTimeout(timer); timer = 0; while (jobs.length) jobs.shift()!(); };
  const plan = (dpr: number) => {
    plates = {};
    jobs = [
      () => bake("bed", () => { track(); disc(R - T - R * 0.028); ticks(); }),
      () => bake("names", names),
      () => bake("day", () => { for (const s of SEGS) arc(s.clock, clockAt(s.at + s.min), R - T / 2, T, ON_INK[s.app], 1.6); }),
      () => bake("lanes", lanes),
      () => paintShots(dpr),
    ];
    clearTimeout(timer); timer = window.setTimeout(work, 40);
  };

  /* ---------- the four acts ---------- */
  /** The gold face of the clock and the empty track round it. In the end the face covers the screen. */
  function face(p: number, flood: number) {
    const on = 1 - span(p, 7.45, 7.75), left = 1 - span(p, 7.5, 7.8);
    if (on >= 1) lay("bed");
    else {
      const rim = R - T - R * 0.028;
      disc(mix(rim, Math.hypot(W, H) / 2 + 20, flood));
      if (on > 0) { g.globalAlpha = on; ticks(); }
      if (left > 0) { g.globalAlpha = left; track(); }
      g.globalAlpha = 1;
    }
    lay("names", on * (1 - hump(p, 4.4, 4.7, 7.2, 7.45)));
  }
  /** The time on the hand, as tall as the room beside the ring allows. */
  function digits(p: number) {
    const on = 1 - span(p, 7.3, 7.6), side = W / 2 - R;
    if (on <= 0 || side < 90) return;
    const n = Math.floor(clamp((p - snapAt(0)) / 0.85) * (SNAPS.length - 1) + 0.001), m = p < 4.4 ? minuteAt(p) : p < 4.55 ? LENGTH : SNAPS[n].at;
    const h = 9 + Math.floor(m / 60), px = Math.min((side * 0.8) / 0.92, R * 0.86);
    type(px, 880); g.fillStyle = "#3a3013"; g.globalAlpha = on; g.textAlign = "center"; g.textBaseline = "alphabetic";
    const y = cy + px * 0.354, x = side / 2 - R * 0.01;
    g.fillText(String(h > 12 ? h - 12 : h), x, y); g.fillText(String(Math.floor(m % 60)).padStart(2, "0"), W - x, y);
    g.globalAlpha = 1;
  }

  function theDay(p: number) {
    if (p >= 7.6) return;
    const r = R - T / 2, m = minuteAt(p);
    const dim = 1 - 0.74 * hump(p, 4.3, 4.6, 7.3, 7.6), apart = hump(p, 2.3, 2.6, 3.15, 3.4);
    if (apart > 0) {
      // one computer, then five of them side by side, then one again
      const lane = T / LANES.length;
      lay("lanes", apart);
      if (apart < 1) { for (const mine of BY_APP) arcs(mine.filter(({ s }) => s.at < m).map(({ s }) => [s.clock, clockAt(Math.min(m, s.at + s.min))] as const), mix(r, R - lane / 2, apart), mix(T, lane * 0.62, apart), ON_INK[mine[0].s.app], 1.6); g.globalAlpha = apart; dot(0, m); g.globalAlpha = 1; }
    } else {
      lay("day", dim);
      // what the hand hasn't reached yet is covered up again
      if (m < LENGTH) arc(clockAt(m), clockAt(LENGTH), r, T + 2, TRACK);
    }
    // how much of each hour was active, just outside the ring
    const outer = hump(p, 1.2, 1.4, 2.2, 2.4);
    if (outer > 0) ACTIVE.forEach((v, i) => {
      if (i * 60 >= m) return;
      g.globalAlpha = outer; arc(clockAt(i * 60 + 1), clockAt(i * 60 + 59), R * 1.022, R * 0.014, "#4a3f1f"); arc(clockAt(i * 60 + 1), clockAt(Math.min(m, i * 60 + 1 + (v / 60) * 58)), R * 1.022, R * 0.014, CREAM); g.globalAlpha = 1;
    });

    // the long idle spell gets pointed out
    const call = hump(p, 3.3, 3.5, 4.2, 4.4);
    if (call > 0) {
      const a0 = clockAt(LONG_IDLE.at + 0.8), a1 = clockAt(LONG_IDLE.at + LONG_IDLE.min - 0.8), mid = (a0 + a1) / 2, k = back(call);
      g.globalAlpha = call; for (let a = a0; a < a1 - 0.6 * D; a += 2.02 * D) arc(a, a + 0.95 * D, r, T * k, CREAM); g.globalAlpha = 1;
      const px = Math.max(18, R * 0.058), [x1, y1] = spot(mid, R * 0.99), [x2, y2] = spot(mid, R * (0.99 + 0.17 * k));
      g.globalAlpha = call; g.strokeStyle = CREAM; g.lineWidth = Math.max(3, R * 0.012); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      type(px, 760, true);
      const half = g.measureText(`${LONG_IDLE.min} min idle`).width / 2 + px * 0.85;
      pill(x2 + half * 0.72, y2 - px * 0.5, `${LONG_IDLE.min} min idle`, px, CREAM, INK); g.globalAlpha = 1;
    }

    // the hand
    const hand = (1 - span(p, 4.25, 4.45)) * (1 - apart);
    if (hand > 0) {
      const a = clockAt(m), [x1, y1] = spot(a, R - T - R * 0.045), [x2, y2] = spot(a, R * 1.035), now = RUNS.find((s) => m >= s.at && m < s.at + s.min)?.app ?? "Idle";
      g.globalAlpha = hand; g.strokeStyle = CREAM; g.lineWidth = R * 0.016; g.lineCap = "round"; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.lineCap = "butt";
      const [x, y] = spot(a, r);
      if (call < 0.5) pill(x, y, now, Math.max(17, R * 0.052), CREAM, INK);
      g.globalAlpha = 1;
    }
  }

  function theShots(p: number) {
    if (p < 4.5 || p > 7.7) return;
    SNAPS.forEach((s, i) => {
      const grow = back(span(p, snapAt(i), snapAt(i) + 0.16)) * (1 - ease(span(p, 7.3 + i * 0.018, 7.46 + i * 0.018)));
      if (grow <= 0.01) return;
      const [x, y] = spot(clockAt(s.at), R * 0.905), blur = ease(span(p, 5.6 + i * 0.05, 5.78 + i * 0.05)), flip = ease(span(p, 6.52 + i * 0.045, 6.76 + i * 0.045));
      const w = sw * grow * Math.max(0.02, Math.abs(Math.cos(flip * Math.PI))), h = sh * grow, X = x - w / 2, Y = y - h / 2;
      // a plain ink edge keeps neighbours apart without a shadow
      g.fillStyle = INK; box(X - 4, Y - 4, w + 8, h + 8, sh * 0.16); g.fill();
      if (flip >= 0.5) { g.drawImage(shut!, X, Y, w, h); return; }
      if (blur < 1) g.drawImage(sharp[s.app], X, Y, w, h);
      if (blur > 0) { g.globalAlpha = blur; g.drawImage(soft[s.app], X, Y, w, h); g.globalAlpha = 1; }
    });
  }

  function theRules(p: number, flood: number) {
    if (p < 7.6 || p >= 11.2) return;
    const nest = hump(p, 9.85, 10.2, 10.8, 11.05), r = R - T / 2, thin = T / 3;
    const thick = mix(T, thin - 3, nest), rr = mix(r, R - T + thin / 2, nest), turn = ease(span(p, 9.85, 11.05));
    if (p >= 8.3 && p < 10.88) {
      // once they are sorted, the stretches of one rule are one stroke
      if (nest < 1) { g.globalAlpha = 1 - ease(span(nest, 0.5, 1)); RULE_FROM.forEach((from, i) => arc(from, from + RULE_MIN[i] * PER_MIN.sorted, rr, thick, RULE_INK[i])); g.globalAlpha = 1; }
    } else {
      // every stretch finds its place, first by rule and later back into one unbroken day
      g.globalAlpha = 1 - ease(span(nest, 0.5, 1));
      for (const mine of BY_APP) {
        const k = mine[0].i, tint = blend(blend(C_INK[k], C_RULE[k], ease(span(p, 8.0, 8.3))), C_GOLD[k], Math.max(ease(span(p, 10.91, 11.15)), flood));
        arcs(mine.map(({ s, i }) => {
          const late = (i % 9) * 0.02, sort = ease(span(p, 7.62 + late, 8.1 + late)), join = ease(span(p, 10.88 + late * 0.4, 11.12 + late * 0.4));
          const from = mix(mix(s.clock, s.sorted, sort), s.order, join), per = mix(mix(PER_MIN.clock, PER_MIN.sorted, sort), PER_MIN.order, join);
          return [from, from + s.min * per + (sort - join > 0.99 ? 0.006 : 0)] as const;
        }), rr, thick, css(tint), 1.6 * Math.max(1 - ease(span(p, 7.7, 8.18)), ease(span(p, 10.91, 11.15))));
      }
      g.globalAlpha = 1;
    }
    // three names on three stretches
    const named = hump(p, 8.15, 8.4, 9.8, 9.95);
    if (named > 0) { g.globalAlpha = named; RULE_NAMES.forEach((n, i) => round(n, RULE_FROM[i] + (RULE_MIN[i] * PER_MIN.sorted) / 2, r, T * (i ? 0.36 : 0.52), i === 2 ? CREAM : INK)); g.globalAlpha = 1; }
    // the same circle by department, team and role, each turning its own way
    if (nest > 0) NEST.forEach((list, n) => {
      const grow = ease(span(nest, n * 0.14, 0.72 + n * 0.14)), at = R - T + thin * (n + 0.5), swing = (n % 2 ? -1 : 1) * (0.5 - turn) * (0.9 - n * 0.16);
      g.globalAlpha = grow;
      for (const b of list) arc(b.from + swing, b.to + swing, at, (thin - 3) * grow, b.fill, 4);
      g.globalAlpha = 1;
    });
  }

  /** A blocked site comes in, is stopped at the ring, waits there in full view, and is sent back. */
  function bounce(p: number) {
    for (const [t0, side, up] of [[8.86, -1, 0.62], [9.37, 1, 0.5]] as const) {
      const t = (p - t0) / 0.52, stop = 0.27, leave = 0.76;
      if (t <= 0 || t >= 1) continue;
      const px = Math.max(18, R * 0.06), hy = cy - up * R;
      type(px, 760, true);
      // it touches the ring with its lower inside corner
      const half = g.measureText("blocked.example").width / 2 + px * 1.55, out = Math.sqrt(R * R - (up * R - px) ** 2) + 2 + half, away = W / 2 + half * 1.5 - out;
      if (t < stop) { const q = 1 - t / stop; pill(cx + side * (out + away * q * q), hy, "blocked.example", px, CREAM, INK, 0, true); continue; }
      const q = span(t, leave, 1), ring = span(t, stop, leave), a = side * Math.acos(up - px / R);
      if (ring < 1) {
        g.strokeStyle = CREAM; g.lineWidth = Math.max(3, R * 0.012); g.globalAlpha = 1 - ease(ring); g.beginPath();
        for (const d of [0.1, 0.2, 0.3]) { const [x1, y1] = spot(a + side * d, R * (1.03 + ring * 0.05)), [x2, y2] = spot(a + side * d, R * (1.07 + ring * 0.09)); g.moveTo(x1, y1); g.lineTo(x2, y2); }
        g.stroke(); g.globalAlpha = 1;
      }
      pill(cx + side * (out + away * q), hy + (-0.7 * q + 2.1 * q * q) * R * 0.62, "blocked.example", px, CREAM, INK, side * q * 0.9, true);
    }
  }
  function theReport(p: number) {
    if (p < 11.2) return;
    const small = H < 700, r = R - T / 2, sink = ease(span(p, 11.2, 11.7)), flat = quint(span(p, 11.36, 11.94)), paper = ease(span(p, 13.92, 14.35)), inside = ease(span(p, 14.92, 15.35)), swap = span(p, 12.98, 13.5);
    // where the chart lives: the whole width, then a page, then a page inside DASH
    const full = { x: W * 0.045, y: H * (small ? 0.5 : 0.475), w: W * 0.91, h: H * (small ? 0.38 : 0.415) };
    const ph = H * mix(0.545, 0.44, inside), pw = Math.min(ph * 1.5, W * 0.8), page = { x: W / 2 - pw / 2 + inside * pw * 0.07, y: H * mix(0.415, 0.5, inside), w: pw, h: ph };
    const on = { x: page.x + pw * 0.07, y: page.y + ph * 0.24, w: pw * 0.86, h: ph * 0.58 };
    const x = mix(full.x, on.x, paper), y = mix(full.y, on.y, paper), w = mix(full.w, on.w, paper), h = mix(full.h, on.h, paper);

    if (inside > 0) {
      const wx = page.x - pw * mix(0, 0.2, inside), ww = page.x + pw * mix(1, 1.06, inside) - wx, wy = page.y - ph * 0.17 * inside, wh = page.y + ph * mix(1, 1.07, inside) - wy;
      g.fillStyle = INK; box(wx, wy, ww, wh, ph * 0.08); g.fill();
      g.globalAlpha = span(inside, 0.5, 1);
      type(Math.max(20, ph * 0.09), 880); g.fillStyle = CREAM; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("DASH", wx + pw * 0.045, wy + ph * 0.09);
      [CREAM, INK2, INK2, INK2, GOLD].forEach((c, i) => { g.fillStyle = c; box(wx + pw * 0.045, page.y + ph * (0.01 + i * 0.2), pw * 0.11, ph * 0.14, ph * 0.035); g.fill(); });
      g.globalAlpha = 1;
    }
    if (paper > 0) {
      const lift = (1 - paper) * H * 0.7;
      g.fillStyle = CREAM; box(page.x, page.y + lift, page.w, page.h, ph * 0.055); g.fill();
      const tag = Math.max(16, ph * 0.052);
      type(Math.max(19, ph * 0.075), 880); g.fillStyle = INK; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("Sample day by app", on.x, page.y + lift + ph * 0.125);
      g.globalAlpha = 1 - span(inside, 0, 0.5); pill(on.x + on.w - tag * 1.9, page.y + lift + ph * 0.125, "PDF", tag, INK, CREAM);
      g.globalAlpha = 1; g.fillStyle = CREAM2; g.fillRect(on.x, page.y + lift + ph * 0.83, on.w, 3);
    }

    // the ring opens at the bottom and lies down, then every stretch falls into its hour
    const reach = mix(1, (W * 0.93) / (TAU * r), flat), bend = (1 - flat) / r, top = mix(cy - r, H * 0.62, sink);
    const hw = w / DAY.length, aw = w / APPS.length, hk = h / 60, ak = (h * 0.94) / Math.max(...APP_TOTAL);
    // until they fall, the stretches are all on one circle, however wide it has opened
    const open = PER_MIN.order * r * reach * bend;
    if (p < 11.96 && open > 0.002) for (const mine of BY_APP) arcs(mine.map(({ s }) => [s.order * r * reach * bend, s.order * r * reach * bend + s.min * open] as const), 1 / bend, T, ON_GOLD[mine[0].s.app], 1.6, top + 1 / bend);
    else SEGS.forEach((s, i) => {
      const long = s.min * PER_MIN.order * r * reach, along = (s.order + (s.min * PER_MIN.order) / 2) * r * reach, phi = along * bend;
      let X = cx + (bend > 1e-6 ? Math.sin(phi) / bend : along), Y = top + (bend > 1e-6 ? (1 - Math.cos(phi)) / bend : 0), a = phi, L = Math.max(0.5, long - 1.6), K = T;
      const fall = ease(span(p, 11.96 + s.h * 0.028, 12.24 + s.h * 0.028)), move = ease(span(swap, (i % 11) * 0.028, 0.68 + (i % 11) * 0.028));
      if (fall > 0) {
        const X1 = x + hw * (s.h + 0.5), Y1 = y + h - (s.under + s.min / 2) * hk, X2 = x + aw * (s.hue + 0.5), Y2 = y + h - (s.appUnder + s.min / 2) * ak;
        X = mix(X, mix(X1, X2, move), fall); Y = mix(Y, mix(Y1, Y2, move) - Math.sin(move * Math.PI) * h * 0.05, fall);
        a = mix(a, Math.PI / 2, fall); L = mix(L, s.min * mix(hk, ak, move) - 1.6 * (1 - paper * 0.4), fall); K = mix(K, mix(hw, aw, move) * 0.8, fall);
      }
      slab(X, Y, a, fall > 0 ? 0 : bend, L, K, css(blend(C_GOLD[i], C_PAPER[i], paper)));
    });

    // hours, or app names, under the columns
    const label = Math.max(15, mix(R * 0.05, ph * 0.045, paper));
    type(label, 700, true); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK;
    const below = y + h + label * mix(1.35, 1.3, paper);
    const hours = span(p, 12.25, 12.45) * (1 - span(p, 12.96, 13.1));
    if (hours > 0) { g.globalAlpha = hours; DAY.forEach((d, i) => g.fillText(hourName(d.h), x + hw * (i + 0.5), below)); g.globalAlpha = 1; }
    const named = span(p, 13.32, 13.5);
    if (named > 0) { g.globalAlpha = named; APPS.forEach((n, i) => { g.fillText(n, x + aw * (i + 0.5), below); g.fillText(hm(APP_TOTAL[i]), x + aw * (i + 0.5), y + h - APP_TOTAL[i] * ak - label); }); g.globalAlpha = 1; }

    // the trend: this person, and the team
    const line = span(p, 12.34, 12.7), gone = 1 - span(p, 12.92, 13.04);
    if (line > 0 && gone > 0) {
      const draw = (list: number[], lift: number, c: string, wide: number) => {
        const pts = list.map((v, i) => [x + hw * (i + 0.5), y + h - v * hk - lift] as const), upto = line * (pts.length - 1);
        g.strokeStyle = c; g.fillStyle = c; g.lineWidth = wide; g.lineJoin = "round"; g.lineCap = "round"; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) { const k = clamp(upto - i + 1); if (k <= 0) break; g.lineTo(mix(pts[i - 1][0], pts[i][0], k), mix(pts[i - 1][1], pts[i][1], k)); }
        g.stroke(); g.lineCap = "butt";
        g.beginPath(); pts.forEach(([a, b], i) => { if (i <= upto + 0.01) { g.moveTo(a + wide * 1.4, b); g.arc(a, b, wide * 1.4, 0, TAU); } }); g.fill();
      };
      g.globalAlpha = gone;
      const lift = R * 0.05, wide = Math.max(4, R * 0.013);
      draw(TEAM, lift, "#a87508", wide); draw(ACTIVE, lift, INK, wide);
      // named where the two lines are furthest apart
      const px = Math.max(16, R * 0.05), low = ACTIVE.indexOf(Math.min(...ACTIVE)), at = x + hw * (low + 0.5);
      type(px, 700, true); g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle"; g.globalAlpha = gone * span(line, 0.6, 0.8);
      g.fillText("Team", at, y + h - TEAM[low] * hk - lift - px * 1.15); g.textAlign = "left"; g.fillText("Person", at + px * 0.8, y + h - ACTIVE[low] * hk - lift + px * 0.2);
      g.globalAlpha = 1;
    }
  }

  function draw(p: number, seen: boolean) {
    if (!W || !canvas.width) return;
    if (!seen) { g.fillStyle = INK; g.fillRect(0, 0, W, H); return; }
    hurry();
    const flood = quint(span(p, 10.86, 11.5));
    g.fillStyle = flood >= 1 ? GOLD : INK; g.fillRect(0, 0, W, H);
    if (flood < 1) { digits(p); face(p, flood); theDay(p); theShots(p); }
    if (p > 8.85 && p < 9.9) bounce(p);
    theRules(p, flood);
    theReport(p);
  }

  return {
    size(w, h, dpr) {
      W = w; H = h; R = Math.min(h * 0.475, w * 0.34); T = R * 0.19; cx = w / 2; cy = h / 2; sw = R * 0.4; sh = (sw * SHOT.h) / SHOT.w;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      g.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      plan(dpr);
    },
    draw,
    free() { clearTimeout(timer); timer = 0; jobs = []; plates = {}; W = 0; canvas.width = canvas.height = 0; sharp = {}; soft = {}; shut = null; },
  };
}
