"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Face } from "@/brand/Face";
import { C, C2, Case, Cat, G, K, K2, L, Person, R } from "@/components/day/kit";
import { tellRobot } from "@/robot/signal";
import { WIDE } from "./media";
import css from "./tm360.module.css";

/* The sheet is 1440 wide, the floor is at 520. Both cables end inside the robot. */
const PORT_L = { x: 432, y: 364 }, PORT_R = { x: 1030, y: 286 }, PLUG = 956;
const BLOCK = { w: 50, h: 28 };
const PILE = Array.from({ length: 5 }, (_, i) => ({ x: 1098 + [0, 9, -5, 6, -2][i], y: 268 - BLOCK.h - i * (BLOCK.h + 3) }));
const CUT = 0.36, BACK = 0.72;

const span = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The same app on both: one window has its buttons on the right, the other on the left. */
function Window({ x, y, w, h, mac }: { x: number; y: number; w: number; h: number; mac?: boolean }) {
  const e = x + w;
  return (
    <>
      <R x={x} y={y} w={w} h={h} f={C} r={6} />
      <path d={`M${x} ${y + 26}V${y + 6}Q${x} ${y} ${x + 6} ${y}H${e - 6}Q${e} ${y} ${e} ${y + 6}V${y + 26}Z`} fill={K2} />
      {mac
        ? [16, 32, 48].map((d) => <circle key={d} cx={x + d} cy={y + 13} r={5} fill={d === 16 ? G : C2} />)
        : <path d={`M${e - 66} ${y + 14}h11M${e - 43} ${y + 8}h11v11h-11zM${e - 19} ${y + 8}l11 11M${e - 8} ${y + 8}l-11 11`} fill="none" stroke={C} strokeWidth={2.6} strokeLinecap="round" />}
      {[0.62, 0.86, 0.34, 0.74].map((k, i) => <g key={i}><R x={x + 14} y={y + 40 + i * 21} w={w - 28} h={11} f={C2} r={4} /><R x={x + 14} y={y + 40 + i * 21} w={(w - 28) * k} h={11} f={i === 2 ? K : G} r={4} /></g>)}
    </>
  );
}

function Desks() {
  return (
    <svg viewBox="0 0 1440 560" aria-hidden="true">
      {/* what the robot stands on */}
      <path d="M548 520V462Q548 432 578 432H862Q892 432 892 462V520Z" fill={K} /><path d="M852 432H862Q892 432 892 462V520H852Z" fill={K2} />
      <L d="M580 476H820" c={G} w={5} dash="2 15" />

      {/* a desktop */}
      <R x={92} y={446} w={96} h={14} r={7} /><path d="M80 330Q78 316 92 316Q106 316 108 330L112 452H94Z" fill={K} /><L d="M136 458V506M106 514H170" w={10} />
      <Person x={118} y={524} s={2} sit hair="curls" top={C} arms={[[4, -68, 24, -55, 45, -62]]} />
      <R x={30} y={398} w={424} h={15} r={4} /><R x={48} y={412} w={13} h={108} /><R x={352} y={412} w={84} h={108} /><path d="M362 448h64M362 484h64" stroke={G} strokeWidth={3} />
      <R x={150} y={389} w={84} h={9} r={3} f={K2} />
      <R x={222} y={216} w={214} h={160} r={13} /><path d="M424 216Q436 216 436 229V363Q436 376 424 376Z" fill={K2} /><R x={316} y={374} w={26} h={18} /><R x={284} y={389} w={90} h={9} r={3} />
      <Window x={233} y={227} w={190} h={136} />
      <path d="M46 398v-36h34v36z" fill={K} /><path d="M63 362q-26 -10 -22 -46q20 12 22 46q-3 -44 19 -56q10 38 -19 56q5 -30 32 -30q-5 27 -32 30z" fill={K} />

      {/* a laptop */}
      <R x={1246} y={446} w={96} h={14} r={7} /><path d="M1354 330Q1356 316 1342 316Q1328 316 1326 330L1322 452H1340Z" fill={K} /><L d="M1298 458V506M1264 514H1328" w={10} />
      <Person x={1316} y={524} s={2} flip sit hair="bun" top={C} arms={[[4, -68, 22, -55, 40, -62]]} />
      <R x={1012} y={398} w={398} h={15} r={4} /><R x={1380} y={412} w={13} h={108} /><R x={1030} y={412} w={13} h={108} />
      <path d="M1030 392V282Q1030 268 1044 268H1212Q1226 268 1226 282V392Z" fill={K} /><path d="M1212 268Q1226 268 1226 282V392H1214V268Z" fill={K2} /><path d="M1012 390H1256L1248 399H1020Z" fill={K2} />
      <Window x={1041} y={279} w={172} h={106} mac />
      <path d="M1356 398v-28h22v28z" fill={C} stroke={K} strokeWidth={4} /><L d="M1378 377q12 0 11 8t-11 8" w={4} />

      {/* the cat, on a flight case, at just the right height */}
      <Case x={916} y={418} w={84} h={102} line={G} /><Cat x={956} y={418} s={1.8} eye={G} />
    </svg>
  );
}

/** Two computers feed the robot. The cat pulls one cable, and that computer keeps its share until it's back. */
export function Offline({ line }: { line: string }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add(WIDE, () => {
      const all = (q: string) => Array.from(el.querySelectorAll<HTMLElement>(q));
      const scene = el.querySelector<HTMLElement>("[data-desks]")!, left = all('[data-go="left"]'), right = all('[data-go="right"]'), pile = all('[data-go="pile"]');
      const lead = el.querySelector<HTMLElement>("[data-lead]")!, tail = el.querySelector<HTMLElement>("[data-tail]")!;
      let u = 1, t = 0;
      const put = (e: HTMLElement, x: number, y: number, on: number, turn = 0) => { e.style.opacity = on.toFixed(3); e.style.transform = `translate3d(${(x * u).toFixed(2)}px,${(y * u).toFixed(2)}px,0) rotate(${turn.toFixed(2)}deg)`; };

      const draw = (at: number) => {
        if (at >= CUT && t < CUT) tellRobot("look");
        t = at;
        left.forEach((b, i) => { const f = (t * 8 + i / left.length) % 1; put(b, mix(PORT_L.x - 26, 640, f), PORT_L.y - BLOCK.h - 5, span(f, 0, 0.08)); });
        right.forEach((b, i) => {
          const f = (Math.min(t, CUT) * 8 + i / right.length) % 1, x = mix(PORT_R.x - 22, 780, f), stuck = span(t, CUT, CUT + 0.035);
          // whatever is on the cable when it goes falls off
          put(b, x, PORT_R.y - BLOCK.h - 5 + stuck * stuck * (520 - PORT_R.y), span(f, 0, 0.08) * (1 - span(stuck, 0.7, 1)), stuck * (i % 2 ? -70 : 60));
        });
        const cut = ease(span(t, CUT, CUT + 0.05)) * (1 - ease(span(t, BACK, BACK + 0.04)));
        const sway = cut * Math.sin(t * 60) * 3;
        lead.style.transform = `rotate(${(-78 * cut + sway).toFixed(2)}deg)`; tail.style.transform = `rotate(${(-14 * cut).toFixed(2)}deg)`;
        // the pile grows while it's cut off, and goes from the top down once it's back
        pile.forEach((b, i) => {
          const come = ease(span(t, CUT + 0.06 + i * 0.045, CUT + 0.1 + i * 0.045)), go = span(t, BACK + 0.045 + (PILE.length - 1 - i) * 0.03, BACK + 0.135 + (PILE.length - 1 - i) * 0.03);
          const hop = ease(span(go, 0, 0.42)), run = span(go, 0.42, 1), { x, y } = PILE[i], line = PORT_R.y - BLOCK.h - 5;
          const X = run > 0 ? mix(PORT_R.x - 46, 780, run) : mix(x, PORT_R.x - 46, hop), Y = run > 0 ? line : mix(y - (1 - come) * 46, line, hop) - Math.sin(hop * Math.PI) * 40;
          put(b, X, Y, come);
        });
      };
      const s = ScrollTrigger.create({ trigger: el, start: "top 40%", end: "bottom bottom", scrub: true, onUpdate: (x) => draw(x.progress), onRefresh: (x) => draw(x.progress) });
      const measure = () => { u = scene.clientWidth / 1440; draw(s.progress); };
      const size = new ResizeObserver(measure);
      size.observe(scene);
      measure();
      return () => {
        s.kill(); size.disconnect();
        gsap.set([...left, ...right, ...pile, lead, tail], { clearProps: "opacity,transform" });
      };
    });
    return () => mm.revert();
  }, []);

  /** Where each block is in the picture that doesn't move: one computer sending, the other saving up. */
  const still = (x: number, y: number) => ({ transform: `translate(calc(var(--u) * ${x}), calc(var(--u) * ${y}))` }) as CSSProperties;
  return (
    <section ref={root} className={css.line} data-scene="tm360" data-held data-tone="colour">
      <div className={css.lineIn}>
        <h2 className={css.say}>{line}</h2>
        <div className={css.desks} data-desks>
          <Desks />
          <i className={css.wire} style={{ left: `calc(var(--u) * ${PORT_L.x})`, top: `calc(var(--u) * ${PORT_L.y})`, width: "calc(var(--u) * 200)" }} />
          <i className={`${css.wire} ${css.lead}`} data-lead style={{ left: `calc(var(--u) * ${PLUG})`, top: `calc(var(--u) * ${PORT_R.y})`, width: `calc(var(--u) * ${PORT_R.x - PLUG})` }} />
          <i className={`${css.wire} ${css.tail}`} data-tail style={{ left: "calc(var(--u) * 800)", top: `calc(var(--u) * ${PORT_R.y})`, width: `calc(var(--u) * ${PLUG - 800})` }} />
          {[470, 530].map((x, i) => <i key={x} className={css.block} data-go="left" style={still(x + i * 14, PORT_L.y - BLOCK.h - 5)} />)}
          {[0, 1].map((i) => <i key={i} className={`${css.block} ${css.onlyMoving}`} data-go="right" />)}
          {PILE.map((b, i) => <i key={i} className={css.block} data-go="pile" style={still(b.x, b.y)} />)}
          <div className={css.deskSpot} data-spot><Face mood="scan" /></div>
        </div>
        <i className={css.floor} />
      </div>
    </section>
  );
}
