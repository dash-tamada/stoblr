import type { CSSProperties } from "react";
import { Face } from "@/brand/Face";
import { Reel, REEL_W, Square } from "@/components/episode/Card";
import { DAYS, PICKS, type Look } from "@/components/episode/sample";
import { focusAt, FRAME, inside, Negatives, Print } from "@/components/episode/scenes";
import { LongCutMotion } from "./LongCutMotion";
import { columnAt, FILM, LINES, REELS, SHOTS, SOLO, WEEK } from "./reels";
import css from "./reels.module.css";

const at = (v: Record<string, number>) => Object.fromEntries(Object.entries(v).map(([k, n]) => [`--${k}`, +n.toFixed(2)])) as CSSProperties;
const Wide = ({ look, t }: { look: Look; t: number }) => <svg viewBox={`0 0 ${FRAME.w} ${FRAME.h}`} aria-hidden="true"><Print look={look} t={t} /></svg>;
const Tall = ({ i }: { i: number }) => <Reel still look={REELS[i].look} t={REELS[i].t} title={REELS[i].title} />;
const Box = ({ i }: { i: number }) => <Square still look={REELS[i].look} t={REELS[i].t} title={PICKS[i].titles[0]} />;
const slice = (i: number) => ((inside(focusAt(REELS[i].look, REELS[i].t), REEL_W) - REEL_W / 2) / FRAME.w) * 100;

/** One long video goes in at the right. By the end it is a week of reels. */
export function LongCut({ mood }: { mood: "cut" }) {
  return (
    <LongCutMotion label="From one long video to a week of reels">
      <Negatives />
      <div className={css.robot} data-spot><Face mood={mood} /></div>

      {/* wide screens: one pinned scene, moved by the scroll */}
      <div className={css.wide} data-wide>
        <i className={css.unit} data-unit />
        <p className={css.count} data-count aria-hidden="true">0:00</p>
        <div className={css.film} data-film aria-hidden="true">
          {SHOTS.map((s, n) => (
            <div key={n} className={css.shot} style={at({ x: n * FILM.pitch })}>
              {"skip" in s
                ? <div className={css.skip} data-skip={n}><b>{s.skip}</b></div>
                : <><Wide look={s.look} t={s.t} />{s.pick !== undefined && <i data-hole className={css.hole} style={{ left: `${slice(s.pick).toFixed(3)}%` }} />}</>}
            </div>
          ))}
        </div>
        <i className={css.blade} data-blade />
        <div className={css.week} data-week aria-hidden="true">
          {WEEK.map((w, i) => <div key={i} data-day className={css.day} style={at({ x: columnAt(i) })}><b>{DAYS[i]}</b><span>{w.on}</span></div>)}
        </div>
        <div className={css.full} data-full aria-hidden="true"><Wide look="talk" t={1} /></div>
        {[SOLO, 0].map((i) => <div key={i} className={`${css.card} ${css.square}`} data-square={i} aria-hidden="true"><Box i={i} /></div>)}
        {REELS.map((_, i) => <div key={i} className={`${css.card} ${css.reel}`} data-reel={i} aria-hidden="true"><Tall i={i} /></div>)}
        <ol className={css.lines}>{LINES.map(([line]) => <li key={line} data-line>{line}</li>)}</ol>
      </div>

      {/* phones, reduced motion, no JavaScript: the same story, top to bottom */}
      <ol className={css.tall}>
        <li>
          <div className={css.strip} aria-hidden="true">
            {[3, 2, 4].map((n) => { const s = SHOTS[n]; return "skip" in s ? <div key={n} className={css.skip}><b>{s.skip}</b></div> : <div key={n} className={css.pane}><Wide look={s.look} t={s.t} />{s.pick !== undefined && <i className={css.mark} style={{ left: `${slice(s.pick).toFixed(3)}%` }} />}</div>; })}
          </div>
          <p>It goes through the whole episode, and leaves out the ads, intros and credits</p>
        </li>
        <li><div className={css.three} aria-hidden="true">{[0, 1, 3].map((i) => <Tall key={i} i={i} />)}</div><p>The best moments become reels, each with a title in your language</p></li>
        <li className={css.more}><div className={css.pane} aria-hidden="true"><Wide look="talk" t={1} /><i className={css.mark} style={{ left: `${slice(SOLO).toFixed(3)}%` }} /></div><p>The frame follows whoever is talking</p></li>
        <li><div className={css.two} aria-hidden="true"><Tall i={SOLO} /><Box i={SOLO} /></div><p>Vertical for reels, square for Facebook</p></li>
        <li><div className={css.seven} aria-hidden="true">{WEEK.map((w, i) => <div key={i}><b>{DAYS[i]}</b>{w.square ? <Box i={w.pick} /> : <Tall i={w.pick} />}</div>)}</div><p>Then they go out through the week, on YouTube, Facebook and Instagram</p></li>
      </ol>
    </LongCutMotion>
  );
}
