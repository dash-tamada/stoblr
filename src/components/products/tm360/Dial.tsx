"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Face } from "@/brand/Face";
import type { Product } from "@/content/site";
import { tellRobot } from "@/robot/signal";
import { Art } from "./Art";
import { WIDE } from "./media";
import { GAP, ITEMS, LAST_BEAT, makeRing, TITLES } from "./ring";
import css from "./tm360.module.css";

const ease = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const upTo = (list: number[], p: number) => list.reduce((n, at, i) => (p >= at ? i : n), 0);

/** One ring, four acts: the day fills it, screenshots sit on it, rules sort it, and it unrolls into the report. */
export function Dial({ product: p }: { product: Product }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add(WIDE, () => {
      const canvas = el.querySelector("canvas")!, stage = canvas.parentElement!, spot = el.querySelector<HTMLElement>("[data-spot]")!;
      const acts = Array.from(el.querySelectorAll<HTMLElement>("[data-act]")).map((a) => ({ title: a.querySelector<HTMLElement>("h2")!, items: Array.from(a.querySelectorAll<HTMLElement>("li")) }));
      const words = acts.flatMap((a) => [a.title, ...a.items]);
      const ring = makeRing(canvas, getComputedStyle(document.body).fontFamily);
      let W = 0, H = 0, tall = 1, near = false, beat = -9;

      // words change by themselves, so the page can never be left halfway between two of them
      let shown: HTMLElement[] = [acts[0].title, acts[0].items[0]];
      const say = (next: HTMLElement[], down: boolean) => {
        const out = shown.filter((e) => !next.includes(e)), fresh = next.filter((e) => !shown.includes(e));
        if (!out.length && !fresh.length) return;
        shown = next;
        if (out.length) gsap.to(out, { opacity: 0, y: down ? -18 : 18, duration: 0.2, ease: "power2.in", overwrite: true });
        if (fresh.length) gsap.fromTo(fresh, { opacity: 0, y: down ? 26 : -26 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.14, stagger: 0.06, ease: "power3.out", overwrite: true });
      };

      let last = "";
      const draw = (b: number) => {
        const down = b >= beat;
        beat = b;
        if (near) ring.draw(b, b > place(0) + 0.001);
        // in the reports he moves up out of the way of the chart
        const up = ease((b - 11.36) / 0.44), R = Math.min(H * 0.475, W * 0.34);
        spot.style.transform = `translate3d(0,${((H * 0.115 - (H * 0.5 - R * 0.33)) * up).toFixed(2)}px,0) scale(${(1 - 0.26 * up).toFixed(4)})`;
        const act = upTo(TITLES, b), item = b < ITEMS[act][0] ? -1 : upTo(ITEMS[act], b), key = b > GAP[0] && b < GAP[1] ? "" : `${act}.${item}`;
        if (key !== last) {
          last = key;
          say(key ? [acts[act].title, ...(item < 0 ? [] : [acts[act].items[item]])] : [], down);
          if (down && key === "0.3") tellRobot("look");
          if (down && key === "2.1") tellRobot("shake");
          if (down && key === "3.3") tellRobot("nod");
        }
        const tone = b > 11.2 ? "colour" : "ink";
        if (el.dataset.tone !== tone) el.dataset.tone = tone;
      };

      const trigger = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom bottom", scrub: true, onUpdate: (s) => draw(place(s.progress)), onRefresh: (s) => draw(place(s.progress)) });
      function place(progress: number) { return ((progress * tall - H) / Math.max(1, tall - H)) * LAST_BEAT; }

      const fit = () => {
        // nothing to paint while the page is put away behind another one
        if (!stage.clientWidth || !stage.clientHeight) return;
        W = stage.clientWidth; H = stage.clientHeight; tall = el.offsetHeight;
        // sharp, but never more pixels than an ordinary graphics chip can fill sixty times a second
        if (near) ring.size(W, H, Math.min(devicePixelRatio || 1, Math.sqrt(4.2e6 / (W * H)), 2));
        draw(place(trigger.progress));
      };
      const size = new ResizeObserver(fit);
      size.observe(stage);
      // the canvas only exists while the section is close by
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting === near) return; near = e.isIntersecting; if (near) fit(); else ring.free(); }, { rootMargin: "70% 0px" });
      io.observe(el);
      let gone = false;
      void document.fonts?.ready.then(() => { if (!gone && near) fit(); });

      return () => {
        gone = true;
        trigger.kill(); size.disconnect(); io.disconnect(); ring.free();
        gsap.killTweensOf(words); gsap.set(words, { clearProps: "opacity,transform" });
        spot.style.transform = ""; el.dataset.tone = "ink";
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className={css.dial} data-scene="tm360" data-held data-tone="ink" aria-label={`What ${p.name} does`}>
      <div className={css.stage}>
        <canvas className={css.canvas} aria-hidden="true" />
        <div className={css.dialSpot} data-spot><Face mood={p.mood} /></div>
        {p.groups.map((g, i) => (
          <div key={g.title} className={css.act} data-act={i}>
            <Art n={i} className={css.art} />
            <h2>{g.title}</h2>
            <ul>{g.items.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}
