import type { CSSProperties } from "react";
import type { Look, Title } from "./sample";
import { FRAME, focusAt, inside, Picture, Print, STILL } from "./scenes";
import css from "./card.module.css";

/** How much of the wide picture each shape shows, in the picture's own units. */
export const REEL_W = (FRAME.h * 9) / 16, PANEL_W = (FRAME.h * 981) / 780;
/** How far to slide the picture so the frame sits on whoever matters, as a share of the picture's width. */
export const slide = (look: Look, t: number, w: number) => `translateX(${((-(inside(focusAt(look, t), w) - w / 2) / FRAME.w) * 100).toFixed(3)}%)`;

type Props = { look: Look; title: Title; t?: number; /** a still, stamped from the page's shared drawings */ still?: boolean };
const Words = ({ title, className }: { title: Title; className: string }) => (
  <p className={className} lang={title.lang} data-title><span>{title.lines[0]}</span><span>{title.lines[1]}</span></p>
);
const Shown = ({ look, t = STILL[look], w, still }: { look: Look; t?: number; w: number; still?: boolean }) => (
  <svg viewBox={`0 0 ${FRAME.w} ${FRAME.h}`} className={css.pic} data-pic={w === REEL_W ? "reel" : "panel"} style={{ width: `${((FRAME.w / w) * 100).toFixed(3)}%`, transform: slide(look, t, w) } as CSSProperties} aria-hidden="true">{still ? <Print look={look} t={t} /> : <Picture look={look} t={t} />}</svg>
);

/** Vertical, 9:16: the picture fills it and the title lies over the lower half. */
export function Reel({ look, title, t, still }: Props) {
  return <div className={css.reel}><Shown look={look} t={t} w={REEL_W} still={still} /><Words title={title} className={css.over} /></div>;
}
/** Square, for Facebook: the title in a band on top, the picture in a rounded panel under it. */
export function Square({ look, title, t, still }: Props) {
  return <div className={css.square}><Words title={title} className={css.band} /><div className={css.panel}><Shown look={look} t={t} w={PANEL_W} still={still} /></div></div>;
}
