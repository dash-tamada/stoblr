"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Face } from "@/brand/Face";
import type { Product } from "@/content/site";
import { attention, tellRobot } from "@/robot/signal";
import css from "./Dash.module.css";
import { ROOMS } from "./rooms";

/** Scroll is measured in lines read: how many lines' worth of scroll the ride between two floors takes. */
const RIDE = 1.7;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/**
 * DASH runs the building, so its page is the building. The lift stays in the middle of the
 * screen with the robot in it and the floors go by; on each floor one line is read at a time
 * and the thing it's about lights up in the rooms.
 */
export function Lift({ groups }: { groups: Product["groups"] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add("(min-width: 1000px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)", () => {
      const stage = el.querySelector<HTMLElement>("[data-stage]")!, lamps = [...el.querySelectorAll<HTMLElement>("[data-lamp]")];
      const floors = [...el.querySelectorAll<HTMLElement>("[data-floor]")].map((f) => ({
        el: f, lines: [...f.querySelectorAll<HTMLElement>("li")], props: [...f.querySelectorAll<SVGElement>("[data-prop]")],
      }));
      // where each floor starts, counted in lines
      const starts: number[] = [];
      let total = 0;
      floors.forEach((f, i) => { starts[i] = total; total += f.lines.length + (i < floors.length - 1 ? RIDE : 0); });

      let pitch = 0, on = "", stop = -1;
      const render = (p: number) => {
        const t = p * total;
        let i = floors.length - 1;
        while (i > 0 && t < starts[i]) i--;
        const left = t - starts[i] - floors[i].lines.length, ride = clamp(left / RIDE), at = i + ease(ride);
        floors.forEach((f, n) => {
          const away = n - at, seen = Math.abs(away) < 1.12;
          const v = seen ? "" : "hidden";
          if (f.el.style.visibility !== v) f.el.style.visibility = v;
          if (seen) f.el.style.transform = `translate3d(0,${(away * pitch).toFixed(1)}px,0)`;
        });
        // the line being read; between floors, nothing
        const line = left > 0 ? -1 : clamp(Math.floor(t - starts[i]), 0, floors[i].lines.length - 1), now = `${i}/${line}`;
        if (now !== on) {
          on = now;
          floors.forEach((f, n) => {
            f.lines.forEach((l, k) => l.classList.toggle(css.on, n === i && k === line));
            f.props.forEach((x) => x.classList.toggle(css.lit, n === i && Number(x.dataset.prop) === line));
          });
          const prop = floors[i].props[line];
          attention.x = prop ? Number(prop.parentElement!.dataset.side) : 0;
          attention.y = prop ? 0 : 1;
        }
        const here = Math.round(at);
        if (here !== stop) {
          if (stop >= 0) tellRobot("nod");
          stop = here;
          lamps.forEach((l, n) => l.classList.toggle(css.on, n === here));
        }
      };
      const measure = () => { pitch = floors[0].el.offsetHeight; };
      measure();
      const st = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => render(s.progress), onRefresh: (s) => { measure(); render(s.progress); } });
      render(st.progress);
      const size = new ResizeObserver(() => { measure(); render(st.progress); });
      size.observe(stage);
      return () => {
        size.disconnect(); st.kill(); attention.x = attention.y = 0;
        floors.forEach((f) => { f.el.style.transform = f.el.style.visibility = ""; });
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className={css.lift} data-scene="lift" data-tone="ink" data-held="aboard" aria-label="What DASH does">
      <div className={css.stage} data-stage>
        {groups.map((g, i) => {
          const Rooms = ROOMS[i];
          return (
            <div key={g.title} className={css.floor} data-floor>
              <h2>{g.title}</h2>
              <ul>{g.items.map((x) => <li key={x}>{x}</li>)}</ul>
              <Rooms />
            </div>
          );
        })}
        <div className={css.car}>
          <div className={css.lamps} aria-hidden="true">{groups.map((g) => <i key={g.title} data-lamp />)}</div>
          <div className={css.spot} data-spot><Face mood="tiles" /></div>
        </div>
      </div>
    </section>
  );
}