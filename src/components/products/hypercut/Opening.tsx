"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { tellRobot } from "@/robot/signal";
import { put, release, show } from "./acts";
import { ACT, ease, mix, span } from "./plan";
import css from "./hypercut.module.css";

const OPENS = 1.1, HOLDS = 0.45; // in screens of scroll

/** The name is cut, the page parts along the cut, and the working editor is underneath. */
export function Opening({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add(ACT, () => {
      const one = (q: string) => el.querySelector<HTMLElement>(q)!;
      const stage = one("[data-stage]"), upper = one("[data-upper]"), lower = one("[data-lower]"), a = one("[data-a]"), b = one("[data-b]"), spot = one("[data-spot]"), under = one("[data-under]"), demo = one("[data-demo]");
      let H = 1, cut = 0, em = 1, progress = 0, dock = { y: 0, s: 1 }, wait = "translateY(110vh)";

      const render = () => {
        const q = Math.min(1, (progress * (OPENS + HOLDS)) / OPENS), slip = ease(span(q, 0, 0.62)), part = ease(span(q, 0.1, 1));
        put(a, `translateX(${(-(0.015 + slip * 0.36) * em).toFixed(2)}px)`);
        put(b, `translateX(${((0.045 + slip * 0.4) * em).toFixed(2)}px)`);
        put(upper, `translateY(${(-part * (cut + 30)).toFixed(2)}px)`);
        put(lower, `translateY(${(part * (H - cut + 30)).toFixed(2)}px)`);
        show(upper, part < 1); show(lower, part < 1); // the editor stays reachable by keyboard even while it is covered
        // out of the way until the cut opens, so it doesn't start playing behind the page
        put(demo, part > 0 ? `translateY(${((1 - part) * 46).toFixed(2)}px)` : wait);
        const sit = ease(span(q, 0.14, 0.94));
        put(spot, `translateY(${(dock.y * sit).toFixed(2)}px) scale(${mix(1, dock.s, sit).toFixed(4)})`);
      };
      const measure = () => {
        H = stage.clientHeight; cut = lower.offsetTop; em = parseFloat(getComputedStyle(b).fontSize);
        // he comes to rest on the top edge of the editor's window
        const s = (H * 0.145) / spot.offsetWidth;
        dock = { s, y: under.offsetTop + demo.offsetTop - spot.offsetTop - spot.offsetHeight * s + 3 };
        render();
      };
      const trigger = ScrollTrigger.create({ trigger: el, start: "top top", end: "bottom bottom", scrub: true, onUpdate: (t) => { progress = t.progress; render(); }, onRefresh: (t) => { progress = t.progress; measure(); } });
      const size = new ResizeObserver(measure);
      size.observe(stage); size.observe(demo);
      measure();
      const hello = window.setTimeout(() => { if (progress < 0.1) tellRobot("snip"); }, 700);
      // Drawing the editor for the first time is slow, so have it done behind the page while nothing moves.
      // Two fifths of it on the stage is enough for that, and too little for it to start playing.
      const early = window.setTimeout(() => { wait = `translateY(${(H - under.offsetTop - demo.offsetTop - demo.offsetHeight * 0.4).toFixed(0)}px)`; render(); }, 1800);

      // the keyboard can reach things that are still covered: bring them into view
      const onFocus = (e: FocusEvent) => {
        const top = el.getBoundingClientRect().top + scrollY, inside = under.contains(e.target as Node);
        if (inside && progress * (OPENS + HOLDS) < OPENS * 0.95) window.scrollTo({ top: top + H * (OPENS + 0.05), behavior: "instant" });
        else if (!inside && progress > 0.1) window.scrollTo({ top, behavior: "instant" });
      };
      el.addEventListener("focusin", onFocus);
      return () => { clearTimeout(hello); clearTimeout(early); el.removeEventListener("focusin", onFocus); trigger.kill(); size.disconnect(); [upper, lower, a, b, spot, under, demo].forEach(release); };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className={css.open} data-scene="hypercut" data-held="" data-tone="colour">
      <div className={css.stage} data-stage>{children}</div>
      <i className={css.mark} data-tone="cream" />
    </section>
  );
}
