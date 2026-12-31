/**
 * How the rest of the page talks to the 3D robot without knowing anything about it.
 *   snip  its jaw jumps along the cut   (HyperCut: a moment was cut out)
 *   nod   a quick yes                   (DASH: a request was approved; HyperCut: the week is scheduled)
 *   shake a slow no                     (refusals, "stubborn")
 *   look  eyes go wide for a moment     (TM360: an hour was picked)
 */
export type Cue = "snip" | "nod" | "shake" | "look";

const EVENT = "stoblr:robot";

export const tellRobot = (cue: Cue) => {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent<Cue>(EVENT, { detail: cue }));
};

export const onRobotCue = (fn: (cue: Cue) => void) => {
  const h = (e: Event) => fn((e as CustomEvent<Cue>).detail);
  window.addEventListener(EVENT, h);
  return () => window.removeEventListener(EVENT, h);
};

/** Where the lift passenger should look: -1 is hard left, 1 is hard right; y from -1 (up) to 1 (down). The page writes it, the robot reads it. */
export const attention = { x: 0, y: 0 };
