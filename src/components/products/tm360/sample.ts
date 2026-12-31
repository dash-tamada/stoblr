/**
 * The same sample day the working demo shows (`screens/Tm360Screen.tsx`), so every number on
 * the page agrees. Change one and change the other.
 */
export const APPS = ["Video editor", "Browser", "Chat", "Spreadsheet", "Mail"] as const;
export type App = (typeof APPS)[number];
type Hour = { h: number; keys: number; apps: Partial<Record<App, number>> };

export const DAY: Hour[] = [
  { h: 9, keys: 1640, apps: { Mail: 18, Browser: 15, Chat: 11 } },
  { h: 10, keys: 1210, apps: { "Video editor": 47, Browser: 8 } },
  { h: 11, keys: 1385, apps: { "Video editor": 40, Chat: 12 } },
  { h: 12, keys: 2015, apps: { Browser: 26, Spreadsheet: 21 } },
  { h: 13, keys: 260, apps: { Chat: 8, Browser: 4 } },
  { h: 14, keys: 1175, apps: { "Video editor": 39, Browser: 12 } },
  { h: 15, keys: 1430, apps: { "Video editor": 50, Chat: 6 } },
  { h: 16, keys: 2240, apps: { Spreadsheet: 22, Mail: 16 } },
  { h: 17, keys: 1520, apps: { "Video editor": 31, Chat: 10, Mail: 8 } },
];

const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
/** Minutes in use, hour by hour. The rest of each hour is idle. */
export const ACTIVE = DAY.map((d) => sum(Object.values(d.apps)));
export const KEYS = sum(DAY.map((d) => d.keys));
export const LENGTH = DAY.length * 60;
export const APP_TOTAL = APPS.map((a) => sum(DAY.map((d) => d.apps[a] ?? 0)));

export const hm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`);
export const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
export const hourName = (h: number) => `${h > 12 ? h - 12 : h} ${h < 12 ? "am" : "pm"}`;

/** One stretch of the day in one app, or idle when `app` is null. Minutes count from 9 am. */
export type Run = { app: App | null; at: number; min: number };

/** The demo's own way of laying the minutes out, step for step, so the stretches match too. */
export const RUNS: Run[] = (() => {
  const out: Run[] = [];
  DAY.forEach((d, i) => {
    let seed = 71 + i * 37;
    const rnd = (n: number) => { seed = (seed * 1103 + 12345) % 65521; return seed % n; };
    const split = (app: App | null, min: number, parts: number) => {
      const cut: { app: App | null; min: number }[] = [];
      let rest = min;
      for (let p = parts; p > 1; p--) { const m = Math.max(1, Math.round(rest / p) - 2 + rnd(5)); cut.push({ app, min: m }); rest -= m; }
      return [...cut, { app, min: rest }];
    };
    const idle = 60 - ACTIVE[i];
    const pool = [
      ...Object.entries(d.apps).flatMap(([a, m]) => split(a as App, m, m > 36 ? 4 : m > 20 ? 3 : m > 9 ? 2 : 1)),
      ...split(null, idle, idle > 40 ? 1 : idle > 14 ? 3 : idle > 5 ? 2 : 1),
    ];
    let at = i * 60, prev: App | null | undefined;
    while (pool.length) {
      const options = pool.map((_, k) => k).filter((k) => pool[k].app !== prev);
      const [r] = pool.splice(options.length ? options[rnd(options.length)] : 0, 1);
      out.push({ ...r, at });
      at += r.min;
      prev = r.app;
    }
  });
  return out;
})();

/** The longest time the sample computer sat untouched. */
export const LONG_IDLE = RUNS.filter((r) => !r.app).reduce((a, b) => (b.min > a.min ? b : a));

/** How this sample company marks its apps: 0 productive, 1 neutral, 2 not. */
export const RULE: Record<App, 0 | 1 | 2> = { "Video editor": 0, Spreadsheet: 0, Mail: 1, Chat: 1, Browser: 2 };
export const RULE_NAMES = ["Productive", "Neutral", "Not productive"] as const;

/* ---------- colours: gold, cream and ink, and tints of the three ---------- */
export const INK = "#0b0b0b", INK2 = "#2b2a26", CREAM = "#f3f2dd", CREAM2 = "#d5d3b6", GOLD = "#fbbf24";
export const ON_INK: Record<App, string> = { "Video editor": GOLD, Browser: CREAM, Chat: "#fbdc8a", Spreadsheet: "#c48d12", Mail: "#8a6a1c" };
export const ON_GOLD: Record<App, string> = { "Video editor": INK, Browser: CREAM, Chat: "#7a5a10", Spreadsheet: "#3d3113", Mail: "#b27f0e" };
export const ON_PAPER: Record<App, string> = { ...ON_GOLD, Browser: GOLD, Mail: "#c9940f" };
export const RULE_INK = [GOLD, CREAM, "#57481c"] as const;

/* ---------- what a sample screenshot shows, in a 160 by 106 box ---------- */
export type Block = readonly [x: number, y: number, w: number, h: number, fill: string, r?: number];
export const SHOT = { w: 160, h: 106, r: 14 };
export const SHOTS: Record<App | "Idle", { bg: string; blocks: Block[] }> = {
  "Video editor": { bg: INK2, blocks: [[12, 12, 88, 46, GOLD, 5], [24, 26, 26, 32, INK2, 3], [58, 34, 30, 24, "#c48d12", 3], [108, 12, 40, 6, CREAM, 3], [108, 24, 28, 6, "#6f6d5f", 3], [108, 36, 34, 6, "#6f6d5f", 3], [12, 68, 46, 11, GOLD, 3], [61, 68, 30, 11, GOLD, 3], [94, 68, 54, 11, GOLD, 3], [12, 83, 70, 11, CREAM, 3], [86, 83, 40, 11, CREAM, 3], [74, 63, 3, 36, "#ffffff", 1]] },
  Browser: { bg: CREAM, blocks: [[0, 0, 160, 20, CREAM2, 0], [12, 6, 92, 8, CREAM, 4], [12, 30, 136, 30, GOLD, 5], [12, 68, 62, 7, INK, 3], [12, 80, 48, 7, "#8f8d7d", 3], [86, 68, 62, 26, INK2, 4]] },
  Chat: { bg: "#fbdc8a", blocks: [[0, 0, 40, 106, "#c48d12", 0], [10, 14, 20, 20, CREAM, 10], [10, 42, 20, 20, INK2, 10], [52, 14, 62, 16, CREAM, 8], [80, 36, 68, 16, INK, 8], [52, 58, 46, 16, CREAM, 8], [92, 80, 56, 14, INK, 7]] },
  Spreadsheet: { bg: CREAM, blocks: [[0, 0, 160, 16, "#c48d12", 0], [10, 24, 30, 10, INK, 2], [46, 24, 30, 10, CREAM2, 2], [82, 24, 30, 10, CREAM2, 2], [118, 24, 32, 10, GOLD, 2], [10, 40, 30, 10, INK, 2], [46, 40, 30, 10, CREAM2, 2], [82, 40, 30, 10, GOLD, 2], [118, 40, 32, 10, CREAM2, 2], [10, 56, 30, 10, INK, 2], [46, 56, 30, 10, GOLD, 2], [82, 56, 30, 10, CREAM2, 2], [118, 56, 32, 10, CREAM2, 2], [10, 72, 30, 10, INK, 2], [46, 72, 30, 10, CREAM2, 2], [82, 72, 30, 10, CREAM2, 2], [118, 72, 32, 10, GOLD, 2], [10, 88, 140, 8, INK2, 2]] },
  Mail: { bg: CREAM2, blocks: [[10, 10, 140, 24, CREAM, 6], [18, 16, 12, 12, GOLD, 6], [38, 19, 70, 6, INK, 3], [10, 40, 140, 24, INK, 6], [18, 46, 12, 12, GOLD, 6], [38, 49, 84, 6, CREAM, 3], [10, 70, 140, 24, CREAM, 6], [18, 76, 12, 12, INK2, 6], [38, 79, 58, 6, INK, 3]] },
  Idle: { bg: "#8a6a1c", blocks: [[0, 92, 160, 14, INK2, 0], [10, 96, 6, 6, CREAM, 3], [22, 96, 6, 6, CREAM, 3], [12, 12, 14, 14, GOLD, 3], [12, 34, 14, 14, GOLD, 3]] },
};
/** One screenshot on every hour from 9 to 6, showing whatever was in use at that minute. */
export const SNAPS = Array.from({ length: DAY.length + 1 }, (_, i) => {
  const at = Math.min(i * 60, LENGTH - 1);
  return { at: i * 60, app: (RUNS.find((r) => at >= r.at && at < r.at + r.min)?.app ?? "Idle") as App | "Idle" };
});

/* ---------- places on the ring ---------- */
const D = Math.PI / 180;
/** A real clock face: angle of a minute of the day, clockwise from 12 o'clock. */
export const clockAt = (m: number) => (m / 2 - 90) * D;

export type Seg = { app: App; at: number; min: number; h: number; rule: 0 | 1 | 2; hue: number; /** start angle on the clock, sorted by rule, and in order without the gaps */ clock: number; sorted: number; order: number; /** minutes of the same hour, or the same app, that come before it */ under: number; appUnder: number };
const BUSY = sum(ACTIVE), REST = 5;
export const PER_MIN = { clock: 0.5 * D, sorted: ((360 - REST * 3) / BUSY) * D, order: (360 / BUSY) * D };
export const RULE_MIN = [0, 1, 2].map((r) => sum(APPS.map((a, i) => (RULE[a] === r ? APP_TOTAL[i] : 0))));
/** Where each of the three groups starts once the ring is sorted. Productive sits across the top. */
export const RULE_FROM = (() => {
  const from: number[] = [];
  let a = (-RULE_MIN[0] / 2) * PER_MIN.sorted;
  for (const m of RULE_MIN) { from.push(a); a += m * PER_MIN.sorted + REST * D; }
  return from;
})();
export const SEGS: Seg[] = (() => {
  const busy = RUNS.filter((r): r is Run & { app: App } => !!r.app);
  const before = (list: typeof busy, r: Run) => sum(list.filter((x) => x.at < r.at).map((x) => x.min));
  return busy.map((r) => {
    const h = Math.floor(r.at / 60), rule = RULE[r.app], hue = APPS.indexOf(r.app);
    const group = busy.filter((x) => RULE[x.app] === rule && (APPS.indexOf(x.app) < hue || (x.app === r.app && x.at < r.at)));
    return {
      app: r.app, at: r.at, min: r.min, h, rule, hue,
      clock: clockAt(r.at), sorted: RULE_FROM[rule] + sum(group.map((x) => x.min)) * PER_MIN.sorted, order: -Math.PI + before(busy, r) * PER_MIN.order,
      under: before(busy.filter((x) => Math.floor(x.at / 60) === h), r), appUnder: before(busy.filter((x) => x.app === r.app), r),
    };
  });
})();
