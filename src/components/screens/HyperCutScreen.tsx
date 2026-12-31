"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { tellRobot } from "@/robot/signal";
import { FRAMES, LakeScene } from "./LakeScene";
import win from "./window.module.css";
import css from "./hypercut.module.css";

/** One take, word by word. `d` is tenths of a second, so the sums stay exact. */
type Word = { t: string; d: number; line: number; filler?: boolean };
const WORDS: Word[] = [
  { t: "So", d: 4, line: 0 }, { t: "um", d: 6, line: 0, filler: true }, { t: "today", d: 6, line: 0 }, { t: "we're", d: 4, line: 0 },
  { t: "like", d: 5, line: 1, filler: true }, { t: "shooting", d: 8, line: 1 }, { t: "the", d: 3, line: 1 }, { t: "the", d: 4, line: 1, filler: true },
  { t: "last", d: 5, line: 2 }, { t: "scene", d: 6, line: 2 }, { t: "you know", d: 8, line: 2, filler: true },
  { t: "down", d: 5, line: 3 }, { t: "by", d: 3, line: 3 }, { t: "the", d: 3, line: 3 }, { t: "lake.", d: 8, line: 3 },
];
const TOTAL = WORDS.reduce((n, w) => n + w.d, 0) / 10;
const START = WORDS.map((_, i) => WORDS.slice(0, i).reduce((n, w) => n + w.d, 0) / 10);
const END = WORDS.map((w, i) => START[i] + w.d / 10);
const FILLERS = WORDS.flatMap((w, i) => (w.filler ? [i] : []));
const LINES = [0, 1, 2, 3];
const FPS = 25;

const wordAt = (s: number) => Math.max(0, END.findIndex((e) => s < e - 1e-6));
/** How loud the take is at a moment: a swell per word with speech-like ripple inside it. */
const level = (s: number) => {
  const i = wordAt(s), p = (s - START[i]) / (END[i] - START[i]);
  return Math.sin(Math.PI * Math.min(1, Math.max(0, p))) ** 0.6 * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7 + s * 23) * Math.cos(s * 9.1 + i)));
};
const WAVE = (() => {
  let d = "";
  for (let k = 0; k < 260; k++) {
    const h = Math.round(3 + 43 * level(((k + 0.5) / 260) * TOTAL));
    d += `M${k * 3 + 1.5} ${50 - h}V${50 + h}`;
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 100" preserveAspectRatio="none"><path d="${d}" stroke="#22d3ff" stroke-width="1.700"/></svg>`)}")`;
})();

type Cut = ReadonlySet<number>;
const kept = (cut: Cut, before = WORDS.length) => WORDS.reduce((n, w, i) => (i < before && !cut.has(i) ? n + w.d : n), 0) / 10;
/** Move a source time out of anything that has been cut, forwards, looping at the end. */
const settle = (cut: Cut, s: number) => {
  if (s >= TOTAL - 1e-6) s = 0;
  let i = wordAt(s);
  for (let n = 0; n < WORDS.length && cut.has(i); n++) {
    i = (i + 1) % WORDS.length;
    s = START[i];
  }
  return s;
};
const toEdit = (cut: Cut, s: number) => { const i = wordAt(s); return kept(cut, i) + (cut.has(i) ? 0 : s - START[i]); };
const toSource = (cut: Cut, e: number) => {
  for (let i = 0; i < WORDS.length; i++) {
    if (cut.has(i)) continue;
    const d = WORDS[i].d / 10;
    if (e < d) return START[i] + e;
    e -= d;
  }
  return settle(cut, 0);
};
const pad = (n: number) => String(n).padStart(2, "0");
const timecode = (s: number) => { const f = Math.floor(s * FPS + 1e-4); return `00:${pad(Math.floor(f / FPS))}:${pad(f % FPS)}`; };

/** On the home page the demo is drawn before its section has arrived. It waits, paused, until it can be seen. */
const unseen = (el: Element | null) => !!el?.closest(".pinned .scene-in:not(.arrived)");

export function HyperCutScreen() {
  const [cut, setCut] = useState<Cut>(new Set());
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);

  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<SVGSVGElement>(null);
  const head = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const scrub = useRef<HTMLInputElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const live = useRef({ src: 0, cut: cut, playing: false, touched: false, layers: [] as [Element, number][] });

  /** Everything that shows the time is written from here, once per frame. */
  const paint = useCallback(() => {
    const v = live.current;
    v.src = settle(v.cut, v.src);
    const e = toEdit(v.cut, v.src);
    head.current?.style.setProperty("transform", `translateX(${((e / TOTAL) * 100).toFixed(3)}cqw)`);
    if (clock.current) clock.current.textContent = timecode(e);
    if (scrub.current) scrub.current.value = e.toFixed(2);
    for (const [el, depth] of v.layers) el.setAttribute("transform", `translate(${(-depth * (v.src / TOTAL)).toFixed(2)} 0)`);
    meter.current?.style.setProperty("--level", v.playing ? level(v.src).toFixed(2) : "0");
    setCurrent(wordAt(v.src));
  }, []);

  useEffect(() => {
    live.current.layers = [...(scene.current?.querySelectorAll("[data-depth]") ?? [])].map((el) => [el, Number(el.getAttribute("data-depth"))]);
    paint();
  }, [paint]);

  useEffect(() => {
    live.current.cut = cut;
    if (kept(cut) === 0) setPlaying(false);
    paint();
  }, [cut, paint]);

  // The one loop. It stops when paused or scrolled away, and holds the picture while the page is moving: redrawing it then costs the scroll its smoothness.
  useEffect(() => {
    live.current.playing = playing;
    paint();
    if (!playing || !root.current) return;
    let id = 0, last = 0, owed = 0, y = scrollY, still = 0;
    const tick = (now: number) => {
      id = requestAnimationFrame(tick);
      const step = last ? Math.min(0.06, (now - last) / 1000) : 0;
      last = now;
      if (scrollY !== y) { y = scrollY; still = now + 140; }
      if (now < still || unseen(root.current)) return;
      // thirty pictures a second is plenty for a video
      owed += step;
      if (owed < 0.03) return;
      live.current.src += owed;
      owed = 0;
      paint();
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(id);
      last = 0;
      if (e.isIntersecting) id = requestAnimationFrame(tick);
    });
    io.observe(root.current);
    return () => { io.disconnect(); cancelAnimationFrame(id); };
  }, [playing, paint]);

  const change = useCallback((next: Cut, byHand = true) => {
    if (byHand) live.current.touched = true;
    if (next.size > live.current.cut.size) tellRobot("snip");
    setCut(next);
  }, []);

  // First time it comes into view: press play, and let the first "um" go as a hint.
  useEffect(() => {
    if (!root.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0, y = -1;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (live.current.touched) return;
      setPlaying(true);
      const hint = () => {
        if (unseen(root.current) || scrollY !== y) { y = scrollY; timer = window.setTimeout(hint, 300); }
        else if (!live.current.touched) change(new Set([1]), false);
      };
      timer = window.setTimeout(hint, 1500);
    }, { threshold: 0.55 });
    io.observe(root.current);
    return () => { io.disconnect(); clearTimeout(timer); };
  }, [change]);

  const toggle = (i: number) => {
    const n = new Set(cut);
    if (!n.delete(i)) n.add(i);
    change(n);
  };
  const left = kept(cut);
  const clean = FILLERS.every((i) => cut.has(i));
  const nothing = left === 0;
  const line = WORDS[current].line;

  const cells = (kind: string) =>
    WORDS.map((w, i) => (
      <span key={i} className={css.cell} data-cut={cut.has(i)} data-first={i === 0 || cut.has(i - 1)} data-last={i === WORDS.length - 1 || cut.has(i + 1)} style={{ width: cut.has(i) ? "0%" : `${(w.d / TOTAL) * 10}%`, "--at": (START[i] / TOTAL).toFixed(5) } as CSSProperties}>
        <i className={kind} />
      </span>
    ));

  return (
    <div className={win.win} style={{ "--c": "#22d3ff" } as CSSProperties} ref={root} role="group" aria-label="HyperCut sample project">
      <div className={win.bar}>
        <b>Lake shoot, take 4</b>
        <span aria-live="polite">{cut.size ? `${(TOTAL - left).toFixed(1)} s cut, ${left.toFixed(1)} s left` : `${TOTAL.toFixed(1)} s, nothing cut yet`}</span>
      </div>

      <div className={css.top}>
        <div className={css.monitor}>
          <LakeScene ref={scene} className={css.scene} />
          {nothing
            ? <p className={css.black}>Every word is cut. Put one back to see the shot.</p>
            : (
              <p className={css.caption} aria-hidden="true">
                {WORDS.map((w, i) => w.line === line && !cut.has(i) && <span key={i} data-now={i === current}>{w.t}</span>)}
              </p>
            )}
          <div className={css.meter} ref={meter} aria-hidden="true"><i /><i /></div>
        </div>
        <div className={css.script}>
          <p className={css.label}>Transcript</p>
          <p className={css.words}>
            {WORDS.map((w, i) => (
              <button key={i} type="button" className={css.word} aria-pressed={cut.has(i)} aria-label={`${cut.has(i) ? "Put back" : "Cut"} "${w.t}"`} data-filler={!!w.filler} data-now={i === current && playing} onClick={() => toggle(i)}>
                {w.t}
              </button>
            ))}
          </p>
        </div>
      </div>

      <div className={css.transport}>
        <button type="button" className={`${win.go} ${css.play}`} aria-label={playing ? "Pause" : "Play"} disabled={nothing} onClick={() => { live.current.touched = true; setPlaying(!playing); }}>
          <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M4 2.500h4.200v15H4Zm7.800 0H16v15h-4.200Z" /> : <path d="M4.500 2.200 17 10 4.500 17.800Z" />}
          </svg>
        </button>
        <p className={css.clock}><span ref={clock}>{timecode(0)}</span> <small>/ {timecode(left)}</small></p>
        <button type="button" className={`${win.go} ${win.quiet}`} onClick={() => change(clean ? new Set() : new Set([...cut, ...FILLERS]))}>
          {clean ? "Put everything back" : "Remove filler words"}
        </button>
      </div>

      <div className={css.timeline}>
        <span className={css.name} />
        <div className={css.ruler}>
          {Array.from({ length: Math.ceil(TOTAL) }, (_, s) => <small key={s} style={{ left: `${(s / TOTAL) * 100}%` }}>{s}s</small>)}
          <input ref={scrub} type="range" min={0} max={Math.max(0.04, left - 0.02)} step={0.02} defaultValue={0} aria-label="Playhead" disabled={nothing}
            onInput={(e) => { live.current.touched = true; live.current.src = toSource(cut, Number(e.currentTarget.value)); paint(); }} />
        </div>
        <span className={css.name}>Video</span>
        <div className={`${css.lane} ${css.video}`} style={{ "--art": FRAMES } as CSSProperties}>{cells(css.clip)}</div>
        <span className={css.name}>Captions</span>
        <div className={`${css.lane} ${css.captions}`}>
          {LINES.map((n) => {
            const own = WORDS.map((w, i) => ({ ...w, i })).filter((w) => w.line === n && !cut.has(w.i));
            const d = own.reduce((s, w) => s + w.d, 0);
            return <span key={n} className={css.cell} data-cut={!d} style={{ width: `${(d / TOTAL) * 10}%` }}><i className={css.line} data-now={n === line}>{own.map((w) => w.t).join(" ")}</i></span>;
          })}
        </div>
        <span className={css.name}>Sound</span>
        <div className={`${css.lane} ${css.sound}`} style={{ "--art": WAVE } as CSSProperties}>{cells(css.wave)}</div>
        <div className={css.over} aria-hidden="true"><span ref={head} className={css.playhead} /></div>
      </div>
    </div>
  );
}
