"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Face } from "@/brand/Face";
import { Screen } from "@/components/screens";
import type { Product } from "@/content/site";
import { MOVING } from "./media";
import css from "./tm360.module.css";

/* The edge of an enormous clock face coming up behind the page. One hour is 8 degrees of it. */
const STEP = 8, SPAN = 7;
const D = Math.PI / 180, at = (deg: number, r: number) => `${(Math.sin(deg * D) * r).toFixed(1)} ${(1000 - Math.cos(deg * D) * r).toFixed(1)}`;
const HOURS = Array.from({ length: SPAN * 2 + 1 }, (_, i) => ({ deg: (i - SPAN) * STEP, h: ((i - SPAN + 23) % 12) + 1 }));
const marks = (every: number, from: number, to: number) => {
  let d = "";
  for (let a = -SPAN * STEP; a <= SPAN * STEP + 0.01; a += every) d += `M${at(a, from)}L${at(a, to)}`;
  return d;
};

export function Opening({ product: p }: { product: Product }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(el);
    mm.add(MOVING, () => {
      // the morning goes by while you scroll to the demo
      gsap.fromTo("[data-rim]", { rotate: 0 }, { rotate: -STEP * 3, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true } });
      gsap.from("[data-demo] > figure", { y: () => (innerWidth > 700 ? 110 : 30), scale: 0.94, ease: "none", scrollTrigger: { trigger: "[data-demo]", start: "top 96%", end: "top 30%", scrub: true } });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} data-scene="tm360" data-tone="colour">
      <section className={css.open}>
        <div className={css.sun} aria-hidden="true">
          <div className={css.roll}>
            <svg viewBox="-870 0 1740 520" className={css.rim} data-rim>
              <path d={marks(STEP / 6, 984, 968)} stroke="#0b0b0b" strokeWidth={2} />
              <path d={marks(STEP, 984, 956)} stroke="#0b0b0b" strokeWidth={5} />
              {HOURS.map(({ deg, h }) => <text key={deg} transform={`translate(${at(deg, 926)}) rotate(${deg})`} y={9}>{h}</text>)}
            </svg>
          </div>
        </div>
        <div className={css.lockup}>
          <h1><span>TM</span><span>360</span></h1>
          <div className={css.openSpot} data-spot><Face mood={p.mood} /></div>
        </div>
        <h2>{p.headline}</h2>
        <p>{p.intro}</p>
        {p.link ? <a className="btn" href={p.link.href}>{p.link.label}</a> : <a className="btn" href="#contact">Ask for a demo</a>}
      </section>
      <section className={css.demo} data-demo data-tone="cream" aria-label={`Try ${p.name}`}><Screen slug={p.slug} /></section>
    </div>
  );
}
