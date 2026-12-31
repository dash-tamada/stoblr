/**
 * One made-up episode, 45 minutes long, and what comes out of it. The demo, the film on the
 * HyperCut page and the pictures on a phone all read from here.
 */

export const LENGTH = 45 * 60;
export type Look = "talk" | "tea" | "ride" | "lake";
export type Title = { lang: "en" | "te" | "hi"; lines: [string, string] };
export type Pick = { at: number; end: number; score: string; look: Look; why: string; titles: Title[] };

const en = (a: string, b: string): Title => ({ lang: "en", lines: [a, b] });
const te = (a: string, b: string): Title => ({ lang: "te", lines: [a, b] });
const hi = (a: string, b: string): Title => ({ lang: "hi", lines: [a, b] });

export const PICKS: Pick[] = [
  { at: 250, end: 322, score: "9.2", look: "ride", why: "A whole story in 72 seconds.", titles: [en("40 km for one", "cup of tea..!!"), en("Tea first,", "questions later..!!"), en("Who rides this", "far for tea..?")] },
  { at: 785, end: 860, score: "8.8", look: "tea", why: "Makes sense without the rest.", titles: [te("\u0c2a\u0c3f\u0c32\u0c4d\u0c32\u0c3f \u0c15\u0c42\u0c21\u0c3e", "\u0c35\u0c1a\u0c4d\u0c1a\u0c3f\u0c02\u0c26\u0c3f..!!"), en("The cat came", "too..!!"), en("Look who runs", "the tea shop..!!")] },
  { at: 1290, end: 1365, score: "9.5", look: "talk", why: "The loudest reaction in the video.", titles: [en("She said it", "on camera..!!"), en("He did not see", "that coming..!!"), en("Watch his face", "at the end..!!")] },
  { at: 1870, end: 1932, score: "8.4", look: "lake", why: "Quiet start, strong last line.", titles: [hi("\u091d\u0940\u0932 \u092a\u0930", "\u0915\u094d\u092f\u093e \u0939\u0941\u0906..?"), en("What happened", "at the lake..?"), en("The boat was", "not the plan..!!")] },
  { at: 2320, end: 2395, score: "8.9", look: "talk", why: "One question, start to finish.", titles: [en("The question he", "won\u2019t answer..?"), en("One question,", "no answer..!!"), en("Ask him again", "next week..!!")] },
];

/** The parts nobody shares. */
export const SKIPS: { at: number; end: number; name: string }[] = [
  { at: 0, end: 95, name: "Intro" }, { at: 520, end: 660, name: "Ad" }, { at: 1560, end: 1700, name: "Ad" }, { at: 2560, end: LENGTH, name: "Credits" },
];

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
