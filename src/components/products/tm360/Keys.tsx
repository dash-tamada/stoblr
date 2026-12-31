"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Face } from "@/brand/Face";
import { MOVING } from "./media";
import { KEYS, thousands } from "./sample";
import css from "./tm360.module.css";

/* A dash is a key that never had a letter. The number is how many letter keys wide it is, 0 fills the row. */
const ROWS: [string, number][][] = [
  [["-", 0], ..."QWERTYUIOP".split("").map((c): [string, number] => [c, 1]), ["-", 0]],
  [["-", 0], ..."ASDFGHJKL".split("").map((c): [string, number] => [c, 1]), ["-", 0]],
  [["-", 0], ..."ZXCVBNM".split("").map((c): [string, number] => [c, 1]), ["-", 0]],
  [["-", 0], ["-", 1.2], ["-", 5.6], ["-", 1.2], ["-", 0]],
];
const FLAT = ROWS.flat();
const PLACES = String(KEYS).length;
const span = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));

/** Which key goes down when. Every letter is hit once early on, then keys repeat. Same every time. */
const HITS: number[][] = (() => {
  const letters = FLAT.map((k, i) => (k[0] === "-" ? -1 : i)).filter((i) => i >= 0), rest = FLAT.map((_, i) => i), when: number[][] = FLAT.map(() => []);
  let seed = 7;
  const pick = (n: number) => { seed = (seed * 1103 + 12345) % 65521; return seed % n; };
  const order: number[] = [];
  while (letters.length) { order.push(letters.splice(pick(letters.length), 1)[0]); if (order.length % 5 === 0) order.push(FLAT.length - 3); }
  while (order.length < 72) order.push(rest[pick(rest.length)]);
  order.forEach((k, i) => when[k].push(0.05 + (i / order.length) * 0.86));
  return when;
})();
/** A few keys are still down in the picture that doesn't move. */
const RESTING = new Set([4, 14, 19, 27]);

/** The count is real, the letters aren't kept: each key loses its letter the moment it's pressed. */
export function Keys({ line }: { line: string }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add(MOVING, () => {
      const reels = Array.from(el.querySelectorAll<HTMLElement>("[data-reel]"));
      const keys = Array.from(el.querySelectorAll<HTMLElement>("[data-key]")).map((k) => ({ cap: k.firstElementChild as HTMLElement, hit: k.querySelector<HTMLElement>("b")!, letter: k.querySelector<HTMLElement>("span"), down: -1, gone: -1 }));
      // like the counter on a machine: a wheel moves on only as the one to its right comes round
      const count = { n: 0, settled: 0 };
      const roll = () => {
        reels.forEach((r, i) => {
          const unit = 10 ** (PLACES - 1 - i), x = count.n / unit, whole = Math.floor(x), part = x - whole, turn = unit === 1 ? part : Math.max(0, (part - 0.9) * 10);
          r.style.transform = `translate3d(0,${(-((whole % 10) + turn * (1 - count.settled)) * (100 / 11)).toFixed(3)}%,0)`;
        });
      };
      // the wheels come to rest on a whole number when the page stops, never between two digits
      const settle = gsap.to(count, { settled: 1, duration: 0.35, delay: 0.1, ease: "power2.out", paused: true, onUpdate: roll });
      const draw = (t: number) => {
        count.n = KEYS * span(t, 0.05, 0.93); count.settled = 0;
        roll(); settle.restart(true);
        keys.forEach((k, i) => {
          let down = 0;
          for (const at of HITS[i]) { const d = (t - at) / 0.034; if (d > -0.35 && d < 1) down = Math.max(down, d < 0 ? 1 + d / 0.35 : 1 - d); }
          const gone = HITS[i].length ? span(t, HITS[i][0] - 0.008, HITS[i][0] + 0.008) : 0;
          if (down !== k.down) { k.down = down; k.cap.style.transform = `translate3d(0,${(down * 9).toFixed(2)}%,0)`; k.hit.style.opacity = down.toFixed(3); }
          if (k.letter && gone !== k.gone) { k.gone = gone; k.letter.style.opacity = (1 - gone).toFixed(3); }
        });
      };
      const pinned = getComputedStyle(el.querySelector(`.${css.keysIn}`)!).position === "sticky";
      const s = ScrollTrigger.create({ trigger: el, start: pinned ? "top 45%" : "top 60%", end: pinned ? "bottom 105%" : innerWidth > 700 ? "bottom 92%" : "bottom 72%", scrub: true, onUpdate: (x) => draw(x.progress), onRefresh: (x) => draw(x.progress) });
      draw(s.progress);
      return () => {
        s.kill(); settle.kill();
        reels.forEach((r, i) => { r.style.transform = still(i); });
        keys.forEach((k, i) => { k.cap.style.transform = ""; k.hit.style.opacity = RESTING.has(i) ? "1" : "0"; if (k.letter) k.letter.style.opacity = "0"; });
      };
    });
    return () => mm.revert();
  }, []);

  const still = (i: number) => `translate3d(0,${(-Number(String(KEYS)[i]) * (100 / 11)).toFixed(3)}%,0)`;
  let n = -1;
  return (
    <section ref={root} className={css.keys} data-scene="tm360" data-tone="cream">
      <div className="day-off" aria-hidden="true"><div data-spot><Face mood="scan" /></div></div>
      <div className={css.keysIn}>
        <h2 className={css.say}>{line}</h2>
        <div className={css.count} aria-hidden="true">
          {String(KEYS).split("").map((_, i) => (
            <span key={i} className={css.wheel}>
              {PLACES - i === 3 && <em>,</em>}
              <span className={css.window}><span className={css.reel} data-reel style={{ transform: still(i) }}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, k) => <i key={k}>{d}</i>)}</span></span>
            </span>
          ))}
        </div>
        <p className={css.under}><span className={css.quiet}>{thousands(KEYS)} </span>key presses in the sample day</p>
        <div className={css.board} aria-hidden="true">
          {ROWS.map((row, r) => (
            <div key={r}>
              {row.map(([c, w], k) => {
                n += 1;
                return (
                  <i key={k} className={css.key} data-key style={w ? { flex: `0 0 calc(var(--k) * ${w})` } : { flex: "1 1 0" }}>
                    <u><b style={{ opacity: RESTING.has(n) ? 1 : 0 }} />{c !== "-" && <span style={{ opacity: 0 }}>{c}</span>}</u>
                  </i>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
