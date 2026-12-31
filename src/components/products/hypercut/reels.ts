import { PICKS, type Look } from "@/components/episode/sample";
import { focusAt, FRAME, inside } from "@/components/episode/scenes";
import { REEL_W } from "@/components/episode/Card";

/**
 * From one long video to a week of reels: where everything is, and when.
 * One unit is 1/900 of the screen's height. x is measured from the middle of the screen, y from the top.
 */

/** The film: ordinary wide pictures in a row. A reel is a tall slice of one of them. */
export const FILM = { h: 200, w: (200 * 16) / 9, pitch: 366, y: 268 };
type Shot = { look: Look; t: number; pick?: number } | { skip: string };
export const SHOTS: Shot[] = [
  { skip: "Intro" }, { look: "ride", t: 1.4 }, { look: "ride", t: 3.6, pick: 0 }, { look: "talk", t: 1 }, { skip: "Ad" },
  { look: "tea", t: 1, pick: 1 }, { look: "lake", t: 1 }, { look: "talk", t: 1, pick: 2 }, { skip: "Ad" }, { look: "lake", t: 2 },
  { look: "lake", t: 3.4, pick: 3 }, { look: "ride", t: 6.4 }, { look: "talk", t: 4.5, pick: 4 }, { skip: "Credits" },
];
export const FILM_W = SHOTS.length * FILM.pitch;
const centre = (look: Look, t: number) => inside(focusAt(look, t), REEL_W);
/** Every reel: the shot it is cut from, and how far along the film its slice is. */
export const REELS = PICKS.map((k, i) => {
  const n = SHOTS.findIndex((s) => "pick" in s && s.pick === i), shot = SHOTS[n] as { look: Look; t: number };
  return { ...shot, title: k.titles[0], along: n * FILM.pitch + (centre(shot.look, shot.t) / FRAME.w) * FILM.w };
});

/** The cards at their largest. Nothing is ever drawn bigger than this, only smaller. */
export const TALL = { w: 292.5, h: 520 }, WIDE = { w: (520 * 16) / 9, h: 520 }, SIDE = 520;
/** A row of five as they are found, then larger while the titles go on. */
export const ROW = { x: (i: number) => (i - 2) * 205, y: 592, s: 0.62 }, BIG = { x: (i: number) => (i - 2) * 262, y: 462, s: 0.8 };
/** One card alone, inside the wide picture it comes from; then beside its square twin. */
export const SOLO = 2, STAGE_Y = 468, PAIR = { tall: -280, square: 166 };
export const inWide = (focus: number) => ((focus - FRAME.w / 2) / FRAME.w) * WIDE.w;

/** The week. `card` is a reel by number, or the square made from that pick. */
export const WEEK: { square?: boolean; pick: number; on: string }[] = [
  { pick: 0, on: "Instagram" }, { pick: 2, square: true, on: "Facebook" }, { pick: 1, on: "YouTube" }, { pick: 2, on: "Instagram" },
  { pick: 0, square: true, on: "Facebook" }, { pick: 3, on: "YouTube" }, { pick: 4, on: "Instagram" },
];
export const COLUMN = { pitch: 182, y: 426, tall: 0.5, square: 0.29 };
export const columnAt = (day: number) => (day - 3) * COLUMN.pitch;

/** When each part starts, in units of scroll. */
const READ = (FILM_W + 420) / 2.5;
export const WHEN = { read: READ, title: READ + 60, solo: READ + 760, pair: READ + 1640, week: READ + 2120, end: READ + 3080 };
export const FROM = -330;
/** One line at a time, and the moment each one takes over. */
export const LINES: [string, number][] = [
  ["It goes through the whole episode", 0],
  ["Ads, intros and credits are left out", READ * 0.27],
  ["The best moments become reels", READ * 0.6],
  ["Each one gets a title, in your language", WHEN.title + 130],
  ["The frame follows whoever is talking", WHEN.solo + 130],
  ["Vertical for reels, square for Facebook", WHEN.pair + 60],
  ["Then they go out through the week", WHEN.week + 90],
];
