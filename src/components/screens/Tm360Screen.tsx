"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { tellRobot } from "@/robot/signal";
import win from "./window.module.css";
import css from "./tm360.module.css";

const APPS = ["Video editor", "Browser", "Chat", "Spreadsheet", "Mail"] as const;
type App = (typeof APPS)[number];
type Hour = { h: number; keys: number; apps: Partial<Record<App, number>> };

/** Sample day. Minutes the apps don't fill are idle, so every hour adds up to 60. */
const DAY: Hour[] = [
  { h: 9, keys: 1640, apps: { Mail: 18, Browser: 15, Chat: 11 } },
  { h: 10, keys: 1210, apps: { "Video editor": 47, Browser: 8 } },
  { h: 11, keys: 1385, apps: { "Video editor": 40, Chat: 12 } },
  { h: 12, keys: 2015, apps: { Browser: 26, Spreadsheet: 21 } },
  { h: 13, keys: 260, apps: { Chat: 8, Browser: 4 } },
  { h: 14, keys: 1175, apps: { "Video editor": 39, Browser: 12 } },
  { h: 15, keys: 1430, apps: { "Video editor": 50, Chat: 6 } },
  { h: 16, keys: 2240, apps: { Spreadsheet: 22, Mail: 16 } },
  { h: 17, keys: 1520, apps: { "Video editor": 31, Chat: 10, Mail: 8 } },
];
const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
const active = (d: Hour) => sum(Object.values(d.apps));
const TOTAL = sum(DAY.map(active));
const IDLE = DAY.length * 60 - TOTAL;
const KEYS = sum(DAY.map((d) => d.keys));

const hour = (h: number) => (h > 12 ? h - 12 : h);
const label = (h: number) => `${hour(h)} ${h < 12 ? "am" : "pm"}`;
const hm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`);
const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");

type Run = { app: App | null; at: number; min: number };
/** Lay each hour's minutes out as the stretches they'd really come in. Same result every time. */
const RUNS: Run[] = (() => {
  const out: Run[] = [];
  DAY.forEach((d, i) => {
    let seed = 71 + i * 37;
    const rnd = (n: number) => { seed = (seed * 1103 + 12345) % 65521; return seed % n; };
    const split = (app: App | null, min: number, parts: number) => {
      const cut: { app: App | null; min: number }[] = [];
      let rest = min;
      for (let p = parts; p > 1; p--) { const m = Math.max(1, Math.round(rest / p) - 2 + rnd(5)); cut.push({ app, min: m }); rest -= m; }
      return [...cut, { app, min: rest }];
    };
    const idle = 60 - active(d);
    const pool = [
      ...Object.entries(d.apps).flatMap(([a, m]) => split(a as App, m, m > 36 ? 4 : m > 20 ? 3 : m > 9 ? 2 : 1)),
      ...split(null, idle, idle > 40 ? 1 : idle > 14 ? 3 : idle > 5 ? 2 : 1),
    ];
    let at = i * 60, prev: App | null | undefined;
    while (pool.length) {
      const options = pool.map((_, k) => k).filter((k) => pool[k].app !== prev);
      const [r] = pool.splice(options.length ? options[rnd(options.length)] : 0, 1);
      out.push({ ...r, at });
      at += r.min;
      prev = r.app;
    }
  });
  return out;
})();
const APP_TOTAL = APPS.map((a) => sum(DAY.map((d) => d.apps[a] ?? 0)));
const SPAN = DAY.length * 60;

export function Tm360Screen() {
  const [picked, setPicked] = useState(3);
  const [over, setOver] = useState<number | null>(null);
  const bars = useRef<HTMLDivElement>(null);
  const at = over ?? picked;
  const d = DAY[at];
  const apps = APPS.filter((a) => d.apps[a]).sort((a, b) => d.apps[b]! - d.apps[a]!);

  const pick = (i: number) => {
    setPicked(i);
    setOver(null);
    tellRobot("look");
  };
  const onKey = (e: KeyboardEvent) => {
    const to = { ArrowLeft: Math.max(0, picked - 1), ArrowRight: Math.min(DAY.length - 1, picked + 1), Home: 0, End: DAY.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to);
    bars.current?.querySelectorAll("button")[to]?.focus();
  };

  return (
    <div className={win.win} style={{ "--c": "#fbbf24" } as CSSProperties} role="group" aria-label="TM360 sample day">
      <div className={win.bar}>
        <b>Karthik's day</b>
        <span>9 am to 6 pm</span>
      </div>

      <div className={css.totals}>
        <p><b>{hm(TOTAL)}</b> <span>active</span></p>
        <p><b>{hm(IDLE)}</b> <span>idle</span></p>
      </div>

      <div className={css.chart} style={{ "--at": at } as CSSProperties} onPointerLeave={() => setOver(null)}>
        <div className={css.band} aria-hidden="true"><i /></div>
        <span className={css.name} />
        <div className={css.bars} ref={bars} role="group" aria-label="Pick an hour" onKeyDown={onKey}>
          {DAY.map((x, i) => (
            <button key={x.h} type="button" aria-pressed={i === picked} data-on={i === at} tabIndex={i === picked ? 0 : -1}
              aria-label={`${label(x.h)}: ${active(x)} minutes active, ${60 - active(x)} idle`}
              onClick={() => pick(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setOver(i)}>
              <span className={css.bar}><i style={{ height: `${(active(x) / 60) * 100}%` }} /></span>
              <small>{hour(x.h)}<em> {x.h < 12 ? "am" : "pm"}</em></small>
            </button>
          ))}
        </div>
        <span className={css.sum} />

        {APPS.map((a, n) => (
          <div key={a} className={css.row}>
            <span className={css.name}>{a}</span>
            <svg className={css.strip} viewBox={`0 0 ${SPAN} 10`} preserveAspectRatio="none" aria-hidden="true">
              {RUNS.map((r) => r.app === a && <rect key={r.at} x={r.at + 0.4} y="0" width={r.min - 0.8} height="10" data-on={Math.floor(r.at / 60) === at} />)}
            </svg>
            <span className={css.sum}>{hm(APP_TOTAL[n])}</span>
          </div>
        ))}
      </div>

      <div className={css.hour} aria-live={over === null ? "polite" : "off"}>
        <p className={css.when}><b>{label(d.h)} to {label(d.h + 1)}</b><span>{active(d)} min active, {60 - active(d)} min idle</span></p>
        <ul>
          {apps.map((a) => <li key={a}><span>{a}</span><i><u style={{ transform: `scaleX(${d.apps[a]! / 60})` }} /></i><b>{d.apps[a]} min</b></li>)}
        </ul>
        <p className={css.keys}><b>{thousands(d.keys)}</b> key presses this hour, {thousands(KEYS)} all day. Counted, never read: what was typed isn't recorded.</p>
      </div>
    </div>
  );
}
