/**
 * The Stoblr logo as geometry, redrawn from the original artwork.
 *
 * One coordinate system for everything: x 0 is the outside edge of the left ear,
 * y 0 is the top of the head, and the whole lockup is 326 wide (ear to ear).
 * The original artwork spelled the name STOBLER. The extra E is gone and the six
 * remaining letters are scaled up so the word is still exactly as wide as the face.
 */

export const LOCKUP_WIDTH = 326;

/** Black tile around the lockup, in the same units. */
export const TILE = { x: -43.3, y: -64.8, w: 412.6, h: 488.6 };

export const FACE = {
  w: 326,
  h: 248,
  head: "M43.4 52Q43.4 0 95.4 0H230.6Q282.6 0 282.6 52V196Q282.6 248 230.6 248H95.4Q43.4 248 43.4 196Z",
  earLeft: "M31.1 100.4H17Q0 100.4 0 117.4V142.4Q0 159.4 17 159.4H31.1Z",
  earRight: "M294.9 100.4H309Q326 100.4 326 117.4V142.4Q326 159.4 309 159.4H294.9Z",
  visor: { x: 76.2, y: 29.3, w: 173.6, h: 69.6, r: 34.8 },
  /** The cut that comes in from the right and meets the visor. */
  cutRight: { x: 240, y: 83.2, w: 43.6, h: 15.7 },
  /** The cut that comes in from the left and stops short of the cheek. */
  cutLeft: { x: 42.4, y: 168.1, w: 207.4, h: 15.7 },
  /** Eyes are drawn fully open; the lid sits at `lid` when the face is at rest. */
  eyes: { y: 33.4, h: 52.4, w: 52.6, left: 93.3, right: 180.3, lid: 57.2 },
} as const;

/**
 * The same face in three pieces with the visor and cuts really missing, so it can sit on
 * any colour. Without the cheek the mouth is cut right across and the jaw is free to move.
 */
export const PIECES = {
  crown: "M43.4 52Q43.4 0 95.4 0H230.6Q282.6 0 282.6 52V83.2H244.09A34.8 34.8 0 0 0 215 29.3H111A34.8 34.8 0 0 0 111 98.9H282.6V168.1H43.4Z",
  cheek: "M249.8 150H282.6V200H249.8Z",
  jaw: "M43.4 183.8H282.6V196Q282.6 248 230.6 248H95.4Q43.4 248 43.4 196Z",
} as const;

/** How open the eyes are in the logo, on a scale of 0 to 1. */
export const EYES_AT_REST = (FACE.eyes.y + FACE.eyes.h - FACE.eyes.lid) / FACE.eyes.h;

/**
 * Both eyes as one outline with the lids already taken off the top: 1 is wide open, 0 is shut.
 * One shape, redrawn, so there are no moving layers that could leave marks behind.
 */
export function eyesPath(open: number) {
  const { y, h, w, left, right, lid: mid } = FACE.eyes;
  const half = w / 2, floor = y + h, line = floor - h * Math.min(1, Math.max(0.035, open)), n = (v: number) => v.toFixed(2);
  return [left, right].map((x) => {
    const c = x + half;
    if (line >= mid) {
      const t = 1 - Math.sqrt(Math.max(0, 1 - (line - mid) / (floor - mid))), at = half * (1 - t * t), bend = half * (1 - t);
      return `M${n(c - at)} ${n(line)}H${n(c + at)}Q${n(c + bend)} ${n(floor)} ${n(c)} ${n(floor)}Q${n(c - bend)} ${n(floor)} ${n(c - at)} ${n(line)}Z`;
    }
    const t = Math.sqrt((line - y) / (mid - y)), at = half * (1 - (1 - t) ** 2), bend = y + (mid - y) * t;
    return `M${n(c - at)} ${n(line)}H${n(c + at)}Q${n(c + half)} ${n(bend)} ${n(c + half)} ${n(mid)}Q${n(c + half)} ${n(floor)} ${n(c)} ${n(floor)}Q${n(c - half)} ${n(floor)} ${n(c - half)} ${n(mid)}Q${n(c - half)} ${n(bend)} ${n(c - at)} ${n(line)}Z`;
  }).join("");
}

/** Letters sit in their own box: y 0 is the top of a flat letter, 79 is the baseline. */
export const WORD = {
  y: 280,
  cap: 79,
  letters: [
    {
      ch: "S",
      d: "M25 -1.7C39.8 -1.7 47.7 5.6 47.7 20.5V23.7H28.1V21.8C28.1 18 27.3 16.4 25 16.4C22.6 16.4 21.2 17.7 21.2 20.3C21.2 25.2 24.8 27.9 31.5 30.7C43.5 35.8 49.4 42.8 49.4 55C49.4 71.6 41.2 80.4 25.5 80.4C8.4 80.4 0 72.4 0 55.5V53.2H19.9V54.6C19.9 60.2 20.9 62.5 23.8 62.5C26.5 62.5 27.8 60.6 27.8 57.1C27.8 52.9 25.2 50.7 19.2 48.3C6.8 43.4 1 36.3 1 23.3C1 7 9.4 -1.7 25 -1.7Z",
    },
    { ch: "T", d: "M53.2 0H104.5V18.05H89.5V79H68.3V18.05H53.2Z" },
    {
      ch: "O",
      d: "M136.7 -1.6C155 -1.6 165 9 165 32V47C165 70 155 80.4 136.7 80.4C118.4 80.4 108.4 70 108.4 47V32C108.4 9 118.4 -1.6 136.7 -1.6ZM136.7 16.5C131.9 16.5 129.7 19.5 129.7 27V52C129.7 59.5 131.9 62.6 136.7 62.6C141.5 62.6 143.7 59.5 143.7 52V27C143.7 19.5 141.5 16.5 136.7 16.5Z",
    },
    {
      ch: "B",
      d: "M169.2 0H199C212.5 0 219.4 7.2 219.4 19.6C219.4 28.5 215.4 34.2 207.8 38.1C216.2 41.2 220.5 47.6 220.5 57C220.5 71.5 211.6 79 197.5 79H169.2ZM189.7 17.3V30.8H193C197 30.8 198.8 28.7 198.8 24C198.8 19.5 197 17.3 193 17.3ZM189.7 47V60.7H192.8C197.6 60.7 199.6 58.7 199.6 53.8C199.6 49 197.6 47 192.6 47Z",
    },
    { ch: "L", d: "M224.7 0H245.8V61H268.5V79H224.7Z" },
    {
      ch: "R",
      d: "M272.3 0H300.5C316.5 0 323.8 8.3 323.8 25C323.8 34 321.9 40.6 317.5 45.2L325.8 79H304.3L299.4 54.2C299.1 52.9 298.4 52.4 297 52.4H293.5V79H272.3ZM293.5 17.1V35.9H296C300.7 35.9 302.7 33.2 302.7 26.4C302.7 19.6 300.7 17.1 296 17.1Z",
    },
  ],
} as const;
