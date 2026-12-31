"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { tellRobot } from "@/robot/signal";
import { direct, put, show } from "./acts";
import { ACT, AT, CLIPS, ease, PACE, placeAt, span, type ShotName } from "./plan";
import css from "./hypercut.module.css";

const REST = 70; // a breath at the end, before the page moves on

/** The pinned strip. The pictures arrive already drawn, as children; this only moves them. */
export function Timeline({ children, label }: { children: ReactNode; label: string }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add(ACT, () => {
      const wide = el.querySelector<HTMLElement>("[data-wide]")!;
      const all = <T extends Element = HTMLElement>(q: string, from: ParentNode = wide) => [...from.querySelectorAll<T>(q)];
      const strips = all("[data-strip]"), graded = wide.querySelector<HTMLElement>("[data-graded]")!, unit = wide.querySelector<HTMLElement>("[data-unit]")!;

      // the robot's jaw jumps whenever something is cut, but only going forwards
      const cut = new Set<string>();
      let snapped = 0, awake = false;
      const snip = (id: string, done: boolean) => {
        if (cut.has(id) === done) return;
        if (!done) { cut.delete(id); return; }
        cut.add(id);
        const now = performance.now();
        if (awake && now - snapped > 260) { snapped = now; tellRobot("snip"); }
      };

      const clips = CLIPS.map((c, i) => ({
        x: AT[i].clip, w: c.w,
        parts: all(`[data-clip="${i}"]`),
        acts: c.shots.map(([name, x]) => ({ x, name, act: direct(all<SVGSVGElement>(`[data-shot="${name}"]`)[0], name as ShotName, (id, done) => snip(name + id, done)) })),
        caps: all(`[data-caps="${i}"] li`),
      }));
      const names = AT.map((a, i) => { const box = all(`[data-name="${i}"]`)[0]; return { box, at: a.name, half: (CLIPS[i].font * CLIPS[i].em) / 2, font: CLIPS[i].font, top: box.querySelector<HTMLElement>("[data-a]")!, low: box.querySelector<HTMLElement>("[data-b]")! }; });
      // whatever comes after a cut word waits further along until the gap has closed
      const waiting = clips[1].acts.map((a) => all<SVGSVGElement>(`[data-shot="${a.name}"]`)[0]);

      let u = 1, reach = 800, on = -1, said: HTMLElement | undefined, progress = 0;
      const render = () => {
        const p = placeAt(progress * (PACE.length + REST)), shift = `translate3d(${(-p * u).toFixed(2)}px,0,0)`;
        for (const s of strips) put(s, shift);
        clips.forEach((c, i) => {
          const seen = c.x - p < reach && c.x + c.w - p > -reach;
          for (const part of c.parts) show(part, seen);
          if (i === 2) show(graded, seen && p > c.x);
          if (!seen) return;
          const x = p - c.x;
          const um = i === 1 ? 301 * (1 - ease(span(x, 646, 768))) : 0;
          const rest = i === 1 ? um + 345 * (1 - ease(span(x, 1703, 1825))) + 288 * (1 - ease(span(x, 1946, 2068))) : 0;
          c.acts.forEach((a, k) => {
            const wait = k === 0 ? 0 : k === 1 ? um : rest;
            if (i === 1) put(waiting[k], `translateX(${(wait * u).toFixed(2)}px)`);
            a.act(x - a.x - wait);
          });
        });
        for (const w of names) {
          const near = Math.abs(w.at - p) < reach + w.half;
          show(w.box, near);
          if (!near) continue;
          const e = ease(span(p, w.at - w.half * 0.5, w.at + w.half * 0.9)), far = e * 0.13 * w.font * u;
          put(w.top, `translateX(${(-far).toFixed(2)}px)`); put(w.low, `translateX(${far.toFixed(2)}px)`);
        }
        // one caption at a time
        let now: HTMLElement | undefined, id = -1;
        clips.forEach((c, i) => {
          if (p < c.x + 10 || (i < clips.length - 1 && p > c.x + c.w - 20)) return;
          let k = 0;
          while (k < c.acts.length - 1 && p - c.x > c.acts[k + 1].x - 20) k++;
          now = c.caps[k]; id = i * 4 + k;
        });
        if (id !== on) { on = id; said?.removeAttribute("data-on"); now?.setAttribute("data-on", ""); said = now; }
      };
      const measure = () => { u = unit.getBoundingClientRect().width / 1000; reach = el.clientWidth / u / 2 + 60; render(); };

      const trigger = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => { progress = s.progress; render(); }, onRefresh: (s) => { progress = s.progress; measure(); } });
      const size = new ResizeObserver(measure);
      size.observe(el.querySelector("[data-stage]")!);
      measure();
      awake = true;
      return () => { trigger.kill(); size.disconnect(); said?.removeAttribute("data-on"); };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className={css.time} data-scene="hypercut" data-held="" data-tone="colour" aria-label={label} style={{ "--run": Math.round(PACE.length + REST) } as CSSProperties}>
      <div className={css.timeStage} data-stage>{children}</div>
    </section>
  );
}
