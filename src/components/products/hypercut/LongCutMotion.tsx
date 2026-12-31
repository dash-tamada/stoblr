"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LENGTH } from "@/components/episode/sample";
import { FRAME } from "@/components/episode/scenes";
import { REEL_W } from "@/components/episode/Card";
import { tellRobot } from "@/robot/signal";
import { fade, put, show } from "./acts";
import { ACT, clamp, ease, mix, span } from "./plan";
import { BIG, COLUMN, columnAt, FILM, FILM_W, FROM, inWide, LINES, PAIR, REELS, ROW, SHOTS, SIDE, SOLO, STAGE_Y, TALL, WEEK, WHEN, WIDE } from "./reels";
import css from "./reels.module.css";

const LEFT = 186, RIGHT = 458; // where the two people sit in the wide picture

/** The pinned scene. The pictures arrive already drawn, as children; this only moves them. */
export function LongCutMotion({ children, label }: { children: ReactNode; label: string }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add(ACT, () => {
      const wide = el.querySelector<HTMLElement>("[data-wide]")!;
      const one = (q: string, from: ParentNode = wide) => from.querySelector<HTMLElement>(q)!;
      const all = (q: string, from: ParentNode = wide) => [...from.querySelectorAll<HTMLElement>(q)];
      const unit = one("[data-unit]"), film = one("[data-film]"), blade = one("[data-blade]"), count = one("[data-count]"), full = one("[data-full]"), week = one("[data-week]");
      const skips = all("[data-skip]").map((s) => ({ s, at: (Number(s.dataset.skip) + 0.5) * FILM.pitch }));
      const holes = all("[data-hole]"), lines = all("[data-line]"), columns = all("[data-day]");
      const reels = all("[data-reel]").map((card) => ({ card, title: one("[data-title]", card) }));
      const squares = all("[data-square]"), solo = one("[data-pic]", reels[SOLO].card);

      let u = 1, half = 800, progress = 0, on = -1, minute = "", awake = false;
      const cued = new Set<string>();
      // the robot reacts, but only on the way forwards
      const cue = (id: string, done: boolean, what: "snip" | "nod") => {
        if (cued.has(id) === done) return;
        if (!done) { cued.delete(id); return; }
        cued.add(id);
        if (awake) tellRobot(what);
      };
      /** Middle of the card at x, y, at a share of its full size. */
      const place = (card: HTMLElement, x: number, y: number, s: number, size: { w: number; h: number }) => put(card, `translate3d(${((x - size.w / 2) * u).toFixed(2)}px,${((y - size.h / 2) * u).toFixed(2)}px,0) scale(${s.toFixed(4)})`);

      const render = () => {
        const d = progress * WHEN.end;
        // the film runs under the robot, then clears the stage
        const p = d < WHEN.read ? mix(FROM, FILM_W + 90, d / WHEN.read) : FILM_W + 90 + (d - WHEN.read) * 4;
        const running = p < FILM_W + half + 60;
        show(film, running);
        if (running) {
          put(film, `translate3d(${(-p * u).toFixed(2)}px,0,0)`);
          for (const { s, at } of skips) { const e = span(p, at - 40, at + 150); put(s, `translateY(${(e * e * 150 * u).toFixed(1)}px) rotate(${(e * 5).toFixed(2)}deg)`); fade(s, 1 - e); }
        }
        const reading = 1 - span(d, WHEN.read - 40, WHEN.read + 90);
        fade(blade, reading); show(blade, reading > 0);
        fade(count, reading); show(count, reading > 0);
        const now = `${Math.round((clamp(p, 0, FILM_W) / FILM_W) * (LENGTH / 60))}:00`;
        if (now !== minute) count.textContent = minute = now;

        const big = ease(span(d, WHEN.title, WHEN.title + 260)), alone = ease(span(d, WHEN.solo, WHEN.solo + 260)), pair = ease(span(d, WHEN.pair, WHEN.pair + 260));
        const who = ease(span(d, WHEN.solo + 360, WHEN.solo + 470)) - ease(span(d, WHEN.solo + 660, WHEN.solo + 770)), focus = mix(LEFT, RIGHT, who);
        const booked = (day: number) => ease(span(d, WHEN.week + 90 + day * 62, WHEN.week + 330 + day * 62));

        const seenWide = alone * (1 - pair);
        show(full, seenWide > 0); fade(full, seenWide);
        if (seenWide > 0) place(full, 0, mix(BIG.y, STAGE_Y, alone), mix(BIG.s, 1, alone), WIDE);

        reels.forEach(({ card, title }, i) => {
          const r = REELS[i], cut = span(p, r.along, r.along + 330), up = ease(cut);
          cue(`r${i}`, p > r.along, "snip");
          fade(holes[i], cut > 0 ? 1 : 0);
          show(card, cut > 0 && (i === SOLO || alone < 1 || booked(WEEK.findIndex((w) => !w.square && w.pick === i)) > 0));
          if (!cut) return;
          let x = mix(r.along - p, ROW.x(i), up), y = mix(FILM.y, ROW.y, up), s = mix(FILM.h / TALL.h, ROW.s, up);
          x = mix(x, BIG.x(i), big); y = mix(y, BIG.y, big); s = mix(s, BIG.s, big);
          const t = span(d, WHEN.title + 200 + i * 46, WHEN.title + 330 + i * 46);
          fade(title, t); put(title, `translateY(${((1 - ease(t)) * 34 * u).toFixed(1)}px)`);
          if (i === SOLO) {
            x = mix(mix(x, inWide(focus), alone), PAIR.tall, pair); y = mix(y, STAGE_Y, alone); s = mix(s, 1, alone);
            put(solo, `translateX(${((-(focus - REEL_W / 2) / FRAME.w) * 100).toFixed(3)}%)`);
          } else x += Math.sign(i - SOLO) * alone * (half + 200);
          const day = WEEK.findIndex((w) => !w.square && w.pick === i), b = booked(day);
          place(card, mix(x, columnAt(day), b), mix(y, COLUMN.y, b), mix(s, COLUMN.tall, b), TALL);
        });

        squares.forEach((card) => {
          const pick = Number(card.dataset.square), day = WEEK.findIndex((w) => w.square && w.pick === pick), b = booked(day), twin = pick === SOLO;
          show(card, twin ? pair > 0 : b > 0);
          if (twin) place(card, mix(mix(PAIR.tall, PAIR.square, pair), columnAt(day), b), mix(STAGE_Y, COLUMN.y, b), mix(mix(0.86, 1, pair), COLUMN.square, b), { w: SIDE, h: SIDE });
          else place(card, columnAt(day), mix(1130, COLUMN.y, b), mix(0.6, COLUMN.square, b), { w: SIDE, h: SIDE });
        });

        const opened = span(d, WHEN.week, WHEN.week + 200);
        show(week, opened > 0);
        if (opened > 0) columns.forEach((c, i) => { const e = ease(clamp(opened * 1.7 - i * 0.1)); fade(c, e); put(c, `translateY(${((1 - e) * 70 * u).toFixed(1)}px)`); });
        cue("week", d > WHEN.week + 700, "nod");

        let k = 0;
        while (k < LINES.length - 1 && d >= LINES[k + 1][1]) k++;
        if (k !== on) { lines[on]?.removeAttribute("data-on"); lines[k].setAttribute("data-on", ""); on = k; }
      };
      const measure = () => { u = unit.getBoundingClientRect().width / 1000; half = el.clientWidth / u / 2; render(); };

      const trigger = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => { progress = s.progress; render(); }, onRefresh: (s) => { progress = s.progress; measure(); } });
      const size = new ResizeObserver(measure);
      size.observe(el.querySelector("[data-stage]")!);
      measure();
      awake = true;
      return () => { trigger.kill(); size.disconnect(); lines[on]?.removeAttribute("data-on"); };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className={css.long} data-scene="reels" data-held="" data-tone="ink" aria-label={label} style={{ "--run": Math.round(WHEN.end) } as CSSProperties}>
      <div className={css.stage} data-stage>{children}</div>
    </section>
  );
}
