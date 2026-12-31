"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { PANEL_W, Reel, REEL_W, slide, Square } from "@/components/episode/Card";
import { clock, DAYS, LENGTH, PICKS, SKIPS } from "@/components/episode/sample";
import { direct, focusAt, FRAME, inside, LOOP, Picture, STILL } from "@/components/episode/scenes";
import { tellRobot } from "@/robot/signal";
import { FILM, LOUD } from "./film";
import win from "./window.module.css";
import css from "./hypercut.module.css";

const ALL = PICKS.map((_, i) => i);
/** Which day each cut goes out on, as a reel and as a Facebook post. Every day gets something. */
const REEL_DAY = [0, 1, 3, 4, 6], SQUARE_DAY = [2, 3, 5, 6, 1];
const LOOKING = 2900; // how long the demo takes over a 45-minute episode, in ms
const pct = (s: number) => `${((s / LENGTH) * 100).toFixed(3)}%`;

/** On the home page the demo is drawn before its section has arrived. It waits, paused, until it can be seen. */
const unseen = (el: Element | null) => !!el?.closest(".pinned .scene-in:not(.arrived)");

export function HyperCutScreen() {
  const [found, setFound] = useState(PICKS.length);
  const [now, setNow] = useState(2);
  const [kept, setKept] = useState<ReadonlySet<number>>(new Set(ALL));
  const [titles, setTitles] = useState<number[]>(ALL.map(() => 0));
  const [booked, setBooked] = useState(false);
  const [playing, setPlaying] = useState(false);

  const root = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const live = useRef({ t: STILL.talk, touched: false, scanning: false, move: (_: number) => {}, reel: null as SVGElement | null, panel: null as SVGElement | null, frame: [] as HTMLElement[], said: "" });

  const pick = PICKS[now], title = pick.titles[titles[now]];

  /** Everything that moves is written from here, once per picture. */
  const paint = useCallback(() => {
    const v = live.current, look = PICKS[now].look;
    v.move(v.t);
    if (v.reel) v.reel.style.transform = slide(look, v.t, REEL_W);
    if (v.panel) v.panel.style.transform = slide(look, v.t, PANEL_W);
    const x = inside(focusAt(look, v.t), REEL_W) - REEL_W / 2, [left, frame, right] = v.frame;
    if (frame) {
      frame.style.transform = `translateX(${((x / REEL_W) * 100).toFixed(2)}%)`;
      left.style.transform = `scaleX(${(x / FRAME.w).toFixed(4)})`;
      right.style.transform = `scaleX(${(1 - (x + REEL_W) / FRAME.w).toFixed(4)})`;
    }
    const said = clock(PICKS[now].at + v.t);
    if (time.current && v.said !== said) time.current.textContent = v.said = said;
  }, [now]);

  // a different moment: find its moving pieces, and start from its best frame
  useLayoutEffect(() => {
    const v = live.current, el = root.current!;
    v.move = direct(el, PICKS[now].look);
    v.reel = el.querySelector('[data-pic="reel"]'); v.panel = el.querySelector('[data-pic="panel"]');
    v.frame = [...el.querySelectorAll<HTMLElement>("[data-frame]")];
    v.t = STILL[PICKS[now].look];
    paint();
  }, [now, paint]);

  // The one loop. It stops when paused or scrolled away, and holds the picture while the page is moving: redrawing it then costs the scroll its smoothness.
  useEffect(() => {
    if (!playing || !root.current) return;
    let id = 0, last = 0, owed = 0, y = scrollY, still = 0;
    const tick = (at: number) => {
      id = requestAnimationFrame(tick);
      const step = last ? Math.min(0.06, (at - last) / 1000) : 0;
      last = at;
      if (scrollY !== y) { y = scrollY; still = at + 140; }
      if (at < still || unseen(root.current)) return;
      // thirty pictures a second is plenty for a video
      owed += step;
      if (owed < 0.03) return;
      live.current.t = (live.current.t + owed) % LOOP;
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

  // The first time it comes into view it goes through the whole episode, and the moments turn up one by one.
  useEffect(() => {
    const el = root.current!, v = live.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0, last = 0, gone = 0, y = scrollY, still = 0, had = 0;
    const end = () => { cancelAnimationFrame(id); v.scanning = false; setFound(PICKS.length); head.current?.removeAttribute("data-on"); };
    const tick = (at: number) => {
      if (v.touched) return end();
      id = requestAnimationFrame(tick);
      const step = last ? Math.min(50, at - last) : 0;
      last = at;
      if (scrollY !== y) { y = scrollY; still = at + 200; }
      if (at < still || unseen(el)) return;
      gone += step;
      const p = Math.min(1, gone / LOOKING);
      head.current?.setAttribute("data-on", "");
      head.current?.style.setProperty("transform", `translateX(${(p * 100).toFixed(2)}cqw)`);
      const n = PICKS.filter((k) => k.end < p * LENGTH).length;
      if (n > had) { had = n; setFound(n); setNow(n - 1); tellRobot("snip"); }
      if (p === 1) { end(); setPlaying(true); }
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (v.touched) return setPlaying(true);
      v.scanning = true;
      id = requestAnimationFrame(tick);
    }, { threshold: 0.55 });
    // it empties itself while nobody is looking
    if (el.getBoundingClientRect().top > innerHeight * 0.8 || unseen(el)) setFound(0);
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(id); };
  }, []);

  const touch = () => { live.current.touched = true; setFound(PICKS.length); };
  const choose = (i: number) => { touch(); setNow(i); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true); };
  const toggle = () => { touch(); const n = new Set(kept); if (!n.delete(now)) n.add(now); setKept(n); };
  const book = () => { touch(); setBooked(!booked); if (!booked) tellRobot("nod"); };

  const looking = found < PICKS.length, posts = kept.size * 2, out = !kept.has(now);
  const status = looking ? "Going through it\u2026" : booked && posts ? `${posts} posts this week` : `45 minutes in, ${kept.size} ${kept.size === 1 ? "cut" : "cuts"} out`;

  return (
    <div className={win.win} style={{ "--c": "#22d3ff" } as CSSProperties} ref={root} role="group" aria-label="HyperCut sample project">
      <div className={win.bar}>
        <b>The long way to the lake, full episode</b>
        <span aria-live="polite">{status}</span>
      </div>

      {/* the whole episode, with what was found in it */}
      <div className={css.strip} role="group" aria-label="Moments found in the episode">
        <div className={css.film} style={{ backgroundImage: FILM }} />
        <div className={css.loud} style={{ backgroundImage: LOUD }} />
        {SKIPS.map((k) => <span key={k.at} className={css.skip} data-on={!looking} style={{ left: pct(k.at), width: pct(k.end - k.at) }}><small>{k.name}</small></span>)}
        <div className={css.lane}><i ref={head} className={css.head} /></div>
        {PICKS.map((k, i) => (
          <button key={i} type="button" className={css.pick} style={{ left: pct((k.at + k.end) / 2), "--w": pct(k.end - k.at) } as CSSProperties} data-found={i < found} data-out={!kept.has(i)} aria-pressed={i === now} aria-label={`Cut ${i + 1}, at ${clock(k.at)}`} onClick={() => choose(i)}>
            <b>{i + 1}</b><i />
          </button>
        ))}
        <div className={css.times} aria-hidden="true">{[0, 15, 30, 45].map((m) => <small key={m} style={{ left: pct(m * 60) }}>{m}:00</small>)}</div>
      </div>

      {/* one wide picture in, two shapes out */}
      <div className={css.stage} data-empty={found === 0} data-out={out}>
        <div className={css.source}>
          <svg key={pick.look} viewBox={`0 0 ${FRAME.w} ${FRAME.h}`} aria-hidden="true"><Picture look={pick.look} /></svg>
          <i data-frame className={css.off} /><i data-frame className={css.frame} /><i data-frame className={css.off} />
          <span ref={time} className={css.time}>{clock(pick.at)}</span>
        </div>
        <div className={css.reel}><Reel key={pick.look} look={pick.look} title={title} /></div>
        <div className={css.square}><Square key={pick.look} look={pick.look} title={title} /></div>
        <div className={css.about}>
          <p className={css.why}><b>{pick.why}</b><span>Cut {now + 1}, {clock(pick.at)} to {clock(pick.end)}. Score {pick.score}.</span></p>
          <div className={css.keys}>
            <button type="button" className={`${win.go} ${win.quiet} ${css.play}`} aria-label={playing ? "Pause" : "Play"} onClick={() => { touch(); setPlaying(!playing); }}>
              <svg viewBox="0 0 20 20" width="20" height="20" fill="currentColor" aria-hidden="true">{playing ? <path d="M4 2.5h4.2v15H4Zm7.8 0H16v15h-4.200Z" /> : <path d="M4.5 2.2 17 10 4.5 17.800Z" />}</svg>
            </button>
            <button type="button" className={`${win.go} ${win.quiet}`} onClick={() => { touch(); setTitles(titles.map((n, i) => (i === now ? (n + 1) % 3 : n))); }}>New title</button>
            <button type="button" className={`${win.go} ${win.quiet}`} onClick={toggle}>{out ? "Put back" : "Leave out"}</button>
          </div>
        </div>
      </div>

      {/* and when each one goes out */}
      <div className={css.week}>
        <ol>
          {DAYS.map((d, day) => (
            <li key={d}>
              <span>{d}</span>
              <div>
                {ALL.map((i) => REEL_DAY[i] === day && <i key={`r${i}`} data-on={booked && kept.has(i)} style={{ "--d": day } as CSSProperties}>{i + 1}</i>)}
                {ALL.map((i) => SQUARE_DAY[i] === day && <i key={`s${i}`} data-square="" data-on={booked && kept.has(i)} style={{ "--d": day } as CSSProperties}>{i + 1}</i>)}
              </div>
            </li>
          ))}
        </ol>
        <button type="button" className={win.go} disabled={!posts} onClick={book}>{booked && posts ? "Clear the week" : `Schedule ${posts} posts`}</button>
      </div>
    </div>
  );
}
