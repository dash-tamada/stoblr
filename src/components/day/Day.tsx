"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EYES_AT_REST, eyesPath, FACE, PIECES } from "@/brand/geometry";
import css from "./Day.module.css";
import { B, C, G, K, V } from "./kit";
import { CARD, CUTS_AT, Far, Mid, Near, Scene, STRIP, Van } from "./scenes";

type Moment = { at: string; tag: string; hue: string; sky: string; say: string; how: string; /** how far the eyes are open, 0 to 1 */ open: number; /** left edge, width, top edge */ crop: [number, number, number] };

const REST = EYES_AT_REST;
const MOMENTS: Moment[] = [
  { at: "7:00 am", tag: "DASH", hue: V, sky: C, say: "The light kit goes out.", how: "Its purchase order was raised and approved in DASH, so the van is loaded before the office opens.", open: 0.3, crop: [270, 616, 70] },
  { at: "9:30 am", tag: "DASH", hue: V, sky: C, say: "Everyone clocks in at the door.", how: "DASH checks that you're inside the office's circle, then starts your day. Running late counts from here too.", open: 0.82, crop: [40, 640, -34] },
  { at: "11:15 am", tag: "HyperCut", hue: B, sky: B, say: "Forty-five minutes at the lake.", how: "It's one long episode. By tonight, HyperCut will have found the best parts and cut them into reels.", open: 1, crop: [30, 770, 128] },
  { at: "1:10 pm", tag: "TM360", hue: G, sky: G, say: "Nobody's at the desk.", how: "It's lunch. TM360 counts the time as idle and shows it in the hour it happened.", open: 0.62, crop: [90, 590, 58] },
  { at: "4:30 pm", tag: "DASH", hue: V, sky: V, say: "A visitor walks in.", how: "They pick who they're here to see and take a photo at the tablet. DASH tells the host on WhatsApp.", open: REST, crop: [240, 600, 40] },
  { at: "6:20 pm", tag: "HyperCut", hue: B, sky: K, say: "Five reels by dinner.", how: "HyperCut went through the whole episode, picked the moments and gave each one a title. Next, they go on the calendar.", open: 0.42, crop: [186, 616, 50] },
  { at: "8:00 pm", tag: "TM360", hue: G, sky: K, say: "Lights out. The hours add up.", how: "TM360 totals the day by app, site and hour. A computer that lost its connection sends its part later.", open: 0, crop: [178, 536, -36] },
];
const LAST = MOMENTS.length;
const NIGHT = 6;
/** Phones get a shorter day: these two moments are left out. */
const NOT_ON_PHONES = [0, 5];

/* where the mascot hangs in the sky at each step: x as a share of the width, y of its centre in units from the top */
const PATH: [number, number][] = [[0.86, 604], [0.8, 330], [0.77, 262], [0.75, 262], [0.75, 262], [0.77, 268], [0.79, 262], [0.79, 262]];
const PATH_X = PATH.map((p) => p[0]), PATH_Y = PATH.map((p) => p[1]);
const OPEN = [0.13, ...MOMENTS.map((m) => m.open)];
/** Half the mascot's width, in units, with a little air. */
const HALF = 176 + 26;
/** The two HyperCut moments: his mouth is cut right across and the jaw slides, as it does in the 3D scene. */
const CUTS = [3, 6];
const STEP = 940;
const FOCUS = 0.64;
const VAN = { from: 660 - 470 + STEP, to: 770 - 470 + 3 * STEP };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
/** Lingers on each scene, then moves on; never quite stops, so the scroll always answers. */
const linger = (t: number) => { const i = Math.floor(t), f = t - i; return i + mix(f, ease(f), 0.62); };
const along = (list: number[], t: number) => { const i = clamp(Math.floor(t), 0, list.length - 1), n = Math.min(i + 1, list.length - 1); return mix(list[i], list[n], ease(clamp(t - i))); };

function Words({ m }: { m: Moment }) {
  const night = m.sky === K;
  return (
    <div className={css.words} style={{ color: night ? C : K }}>
      <p className={css.tag} style={night || m.sky === C ? { background: m.hue, color: K } : { background: K, color: m.hue }}>{m.tag}</p>
      <p className={css.time}>{m.at}</p>
      <h3>{m.say}</h3>
      <p className={css.how}>{m.how}</p>
    </div>
  );
}

/** The sun, and later the moon, is the mascot. The lids are a straight edge that comes down over both eyes. */
function Mascot({ color, open = REST, x, split = false }: { color: string; open?: number; x?: number; split?: boolean }) {
  return (
    <div className={css.sun} style={{ color, ...(x === undefined ? {} : { "--x": x }) } as CSSProperties} data-sun>
      <div className={css.mascot}>
        <svg viewBox={`0 0 ${FACE.w} ${FACE.h}`} fill="currentColor" aria-hidden="true">
          <path d={FACE.earLeft} /><path d={FACE.earRight} /><path d={PIECES.crown} />
          {!split && <path d={PIECES.cheek} className={css.cheek} data-cheek />}
          <path d={PIECES.jaw} data-jaw transform={split ? "translate(24 0)" : undefined} />
          <path d={eyesPath(open)} data-eyes />
        </svg>
      </div>
    </div>
  );
}

export function Day() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);

    // small loops only run while the section is on screen
    const live = new IntersectionObserver(([e]) => el.classList.toggle(css.live, e.isIntersecting), { rootMargin: "80px" });
    live.observe(el);

    const mm = gsap.matchMedia(el);
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const wide = el.querySelector<HTMLElement>("[data-wide]")!;
      const one = <T extends Element = HTMLElement>(q: string) => wide.querySelector<T>(q)!;
      const all = <T extends Element = HTMLElement>(q: string) => Array.from(wide.querySelectorAll<T>(q));
      const stage = one("[data-stage]"), ruler = one("[data-ruler]"), world = one("[data-world]"), van = one("[data-van]");
      const skies = all("[data-sky]").map((s) => ({ n: Number(s.dataset.sky), s, hold: s.querySelector<HTMLElement>("[data-hold]")! }));
      const scenes = all<SVGSVGElement>("[data-world] > svg");
      const suns = all("[data-sun]").map((s) => ({ s, eyes: s.querySelector<SVGElement>("[data-eyes]")!, drawn: "", jaw: s.querySelector<SVGElement>("[data-jaw]")!, cheek: s.querySelector<SVGElement>("[data-cheek]")! }));
      const far = all("[data-far]"), mid = all("[data-mid]"), near = one("[data-near]");
      const wheels = all<SVGGElement>("[data-van] [data-wheel]");
      const frame = one<SVGGElement>("[data-frame]"), scan = one<SVGPathElement>("[data-scan]"), cuts = all<SVGGElement>("[data-cut]");
      const offs = all<SVGGElement>('[data-win="off"]').map((w, i) => ({ w, at: ((i * 37) % 53) / 53 }));

      let W = 0, u = 1;
      const state = { t: 0, blink: 0 };
      const move = (e: HTMLElement | SVGElement, x: number, y = 0) => { e.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`; };
      const show = (e: HTMLElement | SVGElement, on: boolean) => { const v = on ? "" : "hidden"; if (e.style.visibility !== v) e.style.visibility = v; };

      const render = () => {
        const t = state.t, w = linger(Math.min(t, LAST)) + Math.max(0, t - LAST) * 0.12;

        // each sky cuts in from the right, in the pause between two moments, and carries its own words
        const edges: number[] = [];
        for (const { n, s, hold } of skies) {
          const e = n === 0 ? 0 : 1 - ease(clamp((t - (n - 0.62)) / 0.4));
          edges[n] = e;
          const x = Math.round(e * W * 1.02 - (n ? (1 - e) * 20 * u : 0));
          move(s, x); move(hold, -x);
        }
        for (const { n, s } of skies) show(s, edges[n] < 1 && !(edges[n + 1] === 0 && n + 1 !== 7 && n !== NIGHT));

        // the header reads this to stay legible on ink
        const tone = edges[NIGHT] < 0.35 ? "ink" : "cream";
        if (el.dataset.tone !== tone) el.dataset.tone = tone;

        // depth
        move(world, FOCUS * W - w * STEP * u);
        for (const f of far) move(f, -w * STEP * 0.24 * u);
        for (const m of mid) move(m, -w * STEP * 0.55 * u);
        move(near, FOCUS * W - w * STEP * 1.32 * u);
        const reach = (FOCUS * W) / u / STEP + 0.62;
        scenes.forEach((s, n) => show(s, Math.abs(n - w) < reach));

        // the mascot
        // at sunrise it goes up beside the title, then swings in over the street
        const rise = ease(clamp(t / 0.5)), swing = ease(clamp((t - 0.55) / 0.45));
        const dawn = Math.min(PATH_X[0], FOCUS + (300 * u) / W); // between the tea stall and the store
        const x = Math.min(W - HALF * u, (t < 1 ? mix(mix(dawn, 0.9, rise), PATH_X[1], swing) : along(PATH_X, t)) * W);
        const y = (t < 1 ? mix(PATH_Y[0], PATH_Y[1], rise) : along(PATH_Y, t)) * u;
        const after = clamp((t - LAST) / 0.3);
        const open = mix(along(OPEN, t), 0, after) * (t < LAST - 0.5 ? 1 - state.blink : 1);
        const eyes = eyesPath(open), looking = `translate(${(Math.sin(t * Math.PI * 2) * 11).toFixed(1)} 0)`;
        const cut = Math.max(...CUTS.map((c) => ease(clamp((0.4 - Math.abs(t - c)) / 0.14))));
        for (const s of suns) {
          move(s.s, x, y);
          if (s.drawn !== eyes + looking) { s.drawn = eyes + looking; s.eyes.setAttribute("d", eyes); s.eyes.setAttribute("transform", looking); }
          s.jaw.style.transform = `translateX(${(cut * 26).toFixed(1)}px)`; s.cheek.style.transform = `scaleX(${(1 - cut).toFixed(3)})`;
        }

        // things that happen
        const drive = ease(clamp((t - 1.12) / 1.7));
        move(van, mix(VAN.from, VAN.to, drive) * u);
        const turn = `rotate(${(drive * 5600).toFixed(1)}deg)`;
        for (const o of wheels) o.style.transform = turn;
        // the reel's frame finds her on the monitor
        frame.style.transform = `translateX(${(-70 * (1 - ease(clamp((t - 2.62) / 0.42)))).toFixed(1)}px)`;
        // in the evening the episode is read once, and each reel leaves the strip as the line passes it
        const read = clamp((t - 5.6) / 0.42);
        scan.style.transform = `translateX(${((read - 1) * STRIP.w).toFixed(1)}px)`;
        cuts.forEach((c, i) => {
          const out = clamp((read - CUTS_AT[i]) / 0.2), e = ease(out), k = mix(STRIP.h / CARD.h, 1, e);
          show(c, out > 0);
          c.setAttribute("transform", `translate(${mix(CUTS_AT[i] * STRIP.w - (CARD.w * STRIP.h) / CARD.h / 2, i * CARD.pitch, e).toFixed(2)} ${mix(0, CARD.y, e).toFixed(2)}) scale(${k.toFixed(4)})`);
        });
        for (const o of offs) { const v = t < 6.5 + o.at * 0.62 ? "1" : "0"; if (o.w.style.opacity !== v) o.w.style.opacity = v; }
      };

      const measure = () => {
        W = stage.clientWidth;
        u = ruler.getBoundingClientRect().width / 1000;
        render();
      };
      measure();
      const size = new ResizeObserver(measure);
      size.observe(stage);

      const scroll = gsap.to(state, {
        t: LAST + 0.42, ease: "none", onUpdate: render,
        scrollTrigger: { trigger: wide, start: "top top", end: "bottom bottom", scrub: 0.5 },
      });
      const blink = gsap.timeline({ repeat: -1, repeatDelay: 4.8, defaults: { onUpdate: () => { if (el.classList.contains(css.live)) render(); } } })
        .to(state, { blink: 1, duration: 0.09, ease: "power1.in" }, 0.2).to(state, { blink: 0, duration: 0.16, ease: "power1.out" }, 0.32);

      return () => { el.dataset.tone = "cream"; size.disconnect(); scroll.scrollTrigger?.kill(); scroll.kill(); blink.kill(); };
    });

    return () => { live.disconnect(); mm.revert(); };
  }, []);

  return (
    <section ref={root} id="day" className={css.day} data-tone="cream">
      {/* wide screens: one long street, pinned while it goes by */}
      <div className={css.wide} data-wide>
        <div className={css.stage} data-stage>
          <i className={css.ruler} data-ruler />
          <div className={css.sky} data-sky="0" style={{ background: C }}>
            <div className={css.hold} data-hold>
              <h2 className={css.title}>One working day</h2>
            </div>
          </div>
          {MOMENTS.slice(0, NIGHT - 1).map((m, i) => (
            <div key={m.at} className={css.sky} data-sky={i + 1} style={{ background: m.sky }}>
              <div className={css.hold} data-hold><Words m={m} /></div>
              <i className={css.cut} />
            </div>
          ))}
          <Mascot color={K} />
          <div className={css.far} data-far><Far c={K} o={0.13} /></div>
          <div className={css.mid} data-mid><Mid c={K} o={0.24} /></div>

          <div className={css.sky} data-sky={NIGHT} style={{ background: K }}>
            <div className={css.hold} data-hold>
              <Words m={MOMENTS[NIGHT - 1]} />
              <div className={`${css.sky} ${css.half}`} data-sky={LAST} style={{ background: K }}>
                <div className={css.hold} data-hold><Words m={MOMENTS[LAST - 1]} /></div>
                <i className={css.cut} style={{ background: C }} />
              </div>
              <Mascot color={C} />
              <div className={css.far} data-far><Far c="#6f6d5f" o={0.34} windows /></div>
              <div className={css.mid} data-mid><Mid c="#6f6d5f" o={0.42} /></div>
            </div>
          </div>

          <div className={css.ground} />
          <div className={css.world} data-world>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <Scene key={n} n={n} className={css.scene} style={{ "--n": n } as CSSProperties} />)}
            <div className={css.van} data-van><svg viewBox="0 -6 216 118" aria-hidden="true"><Van /></svg></div>
            <i className={css.kerb} />
          </div>
          <div className={css.near} data-near><Near /></div>
        </div>
      </div>

      {/* phones, reduced motion, no JavaScript: the same day, top to bottom */}
      <div className={css.tall}>
        <div className={css.opening}>
          <h2 className={css.title}>One working day</h2>
          <Scene n={0} crop={[30, 540, 84]} className={css.crop} />
        </div>
        <ol>
          {MOMENTS.map((m, i) => (
            <li key={m.at} className={NOT_ON_PHONES.includes(i) ? css.skip : undefined} style={{ background: m.sky, color: m.sky === K ? C : K }}>
              <Words m={m} />
              <Mascot color={m.sky === K ? C : K} open={Math.max(0.16, m.open)} x={i / (MOMENTS.length - 1)} split={CUTS.includes(i + 1)} />
              <Scene n={i + 1} crop={m.crop} withVan={i !== 1} className={css.crop} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
