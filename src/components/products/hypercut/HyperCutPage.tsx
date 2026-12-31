import type { CSSProperties } from "react";
import { Face } from "@/brand/Face";
import { Screen } from "@/components/screens";
import type { Product } from "@/content/site";
import { WAVE } from "@/components/day/kit";
import { Reels } from "./footage";
import { LongCut } from "./LongCut";
import { Opening } from "./Opening";
import { AT, CLIPS, END } from "./plan";
import { Footage, Shot, Still } from "./shots";
import { Timeline } from "./Timeline";
import css from "./hypercut.module.css";

/** The sound under the pictures: one drawing, repeated along the whole strip. */
const SOUND = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 80"><path d="${Array.from({ length: 64 }, (_, i) => { const v = 6 + WAVE[(i * 7) % 20] * (i % 21 > 17 ? 0.4 : 1.9); return `M${i * 10 + 5} ${(40 - v / 2).toFixed(1)}v${v.toFixed(1)}`; }).join("")}" stroke="#0b0b0b" stroke-width="5" stroke-linecap="round"/></svg>`)}")`;
const x = (v: Record<string, number>) => Object.fromEntries(Object.entries(v).map(([k, n]) => [`--${k}`, +n.toFixed(2)])) as CSSProperties;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function HyperCutPage({ product: p }: { product: Product }) {
  return (
    <div className={css.page} style={{ "--wave": SOUND } as CSSProperties}>
      <Reels />

      <Opening>
        <div className={css.spot} data-spot><Face mood={p.mood} /></div>
        <div className={css.upper} data-upper>
          <h1 className={`${css.half} ${css.halfA}`}><span data-a>{p.name}</span></h1>
        </div>
        <div className={css.lower} data-lower>
          <div className={`${css.half} ${css.halfB}`} aria-hidden="true"><span data-b>{p.name}</span></div>
          <div className={css.say}>
            <h2>{p.headline}</h2>
            <p>{p.intro}</p>
            {p.link && <a className="btn" href={p.link.href}>{p.link.label}</a>}
          </div>
        </div>
        <div className={css.under} data-under>
          <div className={css.demo} data-demo><Screen slug={p.slug} /></div>
        </div>
      </Opening>

      <LongCut mood="cut" />

      {/* and the rest of what it does */}
      <Timeline label={`What else ${p.name} does`}>
        <div className={css.handle} data-spot><Face mood={p.mood} /></div>

        {/* wide screens: one long strip, pinned, running under a fixed playhead */}
        <div className={css.wide} data-wide>
          <i className={css.unit} data-unit />
          <div className={css.world} data-strip aria-hidden="true">
            <div className={css.ruler}>{Array.from({ length: Math.ceil(END / 600) }, (_, i) => <span key={i} style={x({ x: 1200 + i * 600 })}>{clock(i * 5)}</span>)}</div>
            {CLIPS.map((c, i) => (
              <div key={i} data-name={i} className={css.name} style={x({ x: AT[i].name, font: c.font, em: c.em })}>
                <div className={`${css.half} ${css.halfA}`}><span data-a>{p.groups[i].title}</span></div>
                <div className={`${css.half} ${css.halfB}`}><span data-b>{p.groups[i].title}</span></div>
              </div>
            ))}
            {CLIPS.map((c, i) => (
              <div key={i} data-clip={i} data-paper={i === 1 ? "" : undefined} className={css.clip} style={x({ x: AT[i].clip, w: c.w })}>
                {i === 2 ? <Footage grade="flat" /> : c.shots.map(([name, at, w]) => <Shot key={name} name={name} x={at} w={w} />)}
              </div>
            ))}
            {CLIPS.map((c, i) => <div key={i} data-clip={i} className={css.sound} style={x({ x: AT[i].clip, w: c.w })} />)}
          </div>
          <div className={css.graded} data-graded aria-hidden="true">
            <div className={css.world} data-strip><div data-clip={2} className={css.clip} style={x({ x: AT[2].clip, w: CLIPS[2].w })}><Footage grade="graded" /></div></div>
          </div>
          <div className={css.world} data-strip aria-hidden="true">
            <div data-clip={2} className={`${css.clip} ${css.bare}`} style={x({ x: AT[2].clip, w: CLIPS[2].w })}>{CLIPS[2].shots.map(([name, at, w]) => <Shot key={name} name={name} x={at} w={w} />)}</div>
          </div>
          <i className={css.playhead} />
          <div className={css.caps}>
            {p.groups.map((g, i) => (
              <div key={g.title}>
                <h2 className={css.sr}>{g.title}</h2>
                <ul data-caps={i}>{g.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>

        {/* phones, reduced motion, no JavaScript: the same reel, top to bottom */}
        <div className={css.tall}>
          {p.groups.map((g, i) => (
            <div key={g.title} className={css.group}>
              <h2>{g.title}</h2>
              <ul className={css.reel} data-paper={i === 1 ? "" : undefined} data-footage={i === 2 ? "" : undefined}>
                {g.items.map((item, k) => <li key={item}><Still name={CLIPS[i].shots[k][0]} /><p>{item}</p></li>)}
              </ul>
            </div>
          ))}
        </div>
      </Timeline>
    </div>
  );
}