import type { CSSProperties, ReactNode } from "react";
import { B, C, K, WAVE } from "@/components/day/kit";
import { CORAL, FLAT, GRADED, LakeView, Live, NIGHT, SAND, TEAL, Take } from "./footage";
import { CLIPS, SAID, SAY, SHOT, type SaidWord, type ShotName } from "./plan";
import css from "./hypercut.module.css";

/*
 * One picture for each line of the feature list. As drawn here each one is finished,
 * so it reads on a phone or with motion off; Timeline.tsx winds them back and plays them.
 * Moving pieces carry `data-part`.
 */

const LANE = "#1d1c19", SLATE = "#45433c", DEEP = "#0e3a45";
const move = (transform: string): CSSProperties => ({ transform });

/** Straight sides where it was sliced, round where it wasn't. */
const slab = (x: number, y: number, w: number, h: number, l: number, r: number) =>
  `M${x + l} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + l}Q${x} ${y + h} ${x} ${y + h - l}V${y + l}Q${x} ${y} ${x + l} ${y}Z`;
const bars = (x: number, y: number, w: number, step: number, k: number, from = 0) =>
  Array.from({ length: Math.max(1, Math.floor(w / step)) }, (_, i) => { const v = WAVE[(i * 7 + from) % WAVE.length] * k; return `M${(x + step / 2 + i * step).toFixed(1)} ${(y - v / 2).toFixed(1)}v${v.toFixed(1)}`; }).join("");

/* ================= Edit ================= */
const FILM = { y: 14, h: 176 }, MID = 328;
function Word({ w, x }: { w: SaidWord; x: number }) {
  const step = w.w / Math.round(w.w / 27);
  return (
    <g data-word={w.id}>
      <g transform={`translate(${x} 0)`}>
        <g transform={`translate(0 ${FILM.y})`}><Take w={w.w} h={FILM.h} pose={w.pose} /></g>
        {w.text ? (
          <>
            <g data-part="bars" style={{ opacity: 0 }}><path d={bars(0, MID, w.w, step, 3.6, w.w)} stroke={K} strokeWidth={14} strokeLinecap="round" /></g>
            <g data-part="text"><text x={-4} y={SAY.base} fontSize={SAY.font} className={css.said} fill={w.cut ? "#8f8d78" : K}>{w.text}</text></g>
          </>
        ) : <path d={`M10 ${MID}H${w.w - 10}`} stroke={K} strokeWidth={14} strokeLinecap="round" strokeDasharray="1 27" />}
        {w.cut && <g data-part="strike"><rect x={-14} y={MID + 8} width={w.w + 28} height={22} rx={11} fill={B} /></g>}
      </g>
    </g>
  );
}
/** `open` leaves the waste in, struck out but not yet closed up: the clearest single picture of what happens. */
function Said({ shot, open }: { shot: "delete" | "fillers"; open?: boolean }) {
  let gap = 0;
  const words = SAID.filter((w) => w.shot === shot);
  const placed = words.map((w) => { const x = w.x + (open ? gap : 0); gap += w.cut ?? 0; return { w, x }; });
  const order = [...placed.filter((p) => p.w.cut), ...placed.filter((p) => !p.w.cut)];
  return (open ? placed.filter((p) => p.w.id !== "at") : order).map(({ w, x }) => <Word key={w.id} w={w} x={x} />);
}

const LAKES: [string, string][] = [["lake", "en"], ["\u0c38\u0c30\u0c38\u0c4d\u0c38\u0c41", "te"], ["\u091d\u0940\u0932", "hi"], ["\u0b8f\u0bb0\u0bbf", "ta"]];
function Tongues({ still }: { still?: boolean }) {
  return (
    <>
      <g transform={`translate(0 ${FILM.y})`}><Take w={600} h={FILM.h} pose={6} /></g>
      {still
        ? LAKES.map(([t, l], i) => <text key={l} lang={l} x={i % 2 ? 448 : 152} y={i < 2 ? 306 : 428} textAnchor="middle" fontSize={l === "en" ? 118 : l === "te" ? 78 : 92} className={l === "en" ? css.said : css.tongue} fill={K}>{t}</text>)
        : (
          <>
            <g data-part="bars" style={{ opacity: 0 }}><path d={bars(0, MID, 400, 27, 3.6, 4)} stroke={K} strokeWidth={14} strokeLinecap="round" /></g>
            {LAKES.map(([t, l], i) => <g key={l} data-part="tongue" data-i={i} style={i ? { opacity: 0 } : undefined}><text lang={l} x={i ? 0 : -4} y={SAY.base - (i ? 12 : 0)} fontSize={l === "en" ? SAY.font : l === "te" ? 150 : 176} className={i ? css.tongue : css.said} fill={K}>{t}</text></g>)}
          </>
        )}
    </>
  );
}

/* ================= Finish ================= */
const HUES = ["#ff5b4d", "#ff8a3d", "#ffc23d", "#e5e04a", "#8fdc4f", "#37d67a", "#35d8b6", "#3cc4f0", "#4d8dff", "#7a6bff", "#b25cf0", "#f2559c"];
export const PUCKS: [number, number, number][] = [[-22, 24, -70], [18, -14, 50], [30, -26, 120]];
const arc = (r0: number, r1: number, a0: number, a1: number) => {
  const p = (r: number, a: number) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  return `M${p(r1, a0)}A${r1} ${r1} 0 0 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z`;
};
const SCOPE: [string, number[]][] = [["#ff5b4d", [70, 96, 122, 110, 84, 64]], ["#37d67a", [52, 80, 104, 118, 92, 58]], ["#4d8dff", [92, 74, 60, 82, 104, 86]]];
function Wheels() {
  return (
    <>
      {PUCKS.map(([dx, dy, turn], i) => (
        <g key={i} transform={`translate(${112 + i * 214} 340)`}>
          <circle r={100} fill={K} />
          <g data-part="ring" data-i={i} style={move(`rotate(${turn}deg)`)}>
            {HUES.map((h, k) => <path key={h} d={arc(68, 86, (k / 12) * Math.PI * 2 + 0.03, ((k + 1) / 12) * Math.PI * 2 - 0.03)} fill={h} />)}
          </g>
          <path d="M-52 0H52M0 -52V52" stroke={SLATE} strokeWidth={4} />
          <g data-part="puck" data-i={i} style={move(`translate(${dx}px,${dy}px)`)}><circle r={16} fill={C} stroke={K} strokeWidth={5} /></g>
        </g>
      ))}
      <rect x={646} y={240} width={234} height={200} rx={38} fill={K} />
      <path d="M668 290H858M668 340H858M668 390H858" stroke={SLATE} strokeWidth={3} />
      {SCOPE.map(([c, v], i) => (
        <g key={c} transform={`translate(${674 + i * 66} 340)`}>
          <g data-part="scope"><path d={v.map((h, k) => `M${k * 10 + 2} ${(h * 0.62 - 6 + (k % 3) * 5).toFixed(1)}v${-(h * 1.12).toFixed(1)}`).join("")} stroke={c} strokeWidth={6.4} strokeLinecap="round" /></g>
        </g>
      ))}
    </>
  );
}

/** Where each channel sits before the mix, and how high its fader ends up. */
export const CHANNELS: [number, number][] = [[0.42, 60], [1.24, 150], [0.62, 84], [1.12, 128], [0.3, 40]];
function Mixer() {
  return (
    <>
      <rect width={430} height={446} y={0} rx={46} fill={K} />
      {CHANNELS.map(([, cap], i) => (
        <g key={i} transform={`translate(${36 + i * 76} 0)`}>
          <rect x={0} y={44} width={24} height={270} rx={12} fill={LANE} />
          <g data-part="level" data-i={i} style={move("translateY(314px)")}><path d={slab(0, -190, 24, 190, 12, 12)} fill={i === 3 ? C : B} /></g>
          <rect x={41} y={44} width={7} height={270} rx={3.5} fill={SLATE} />
          <g data-part="fader" data-i={i} style={move(`translateY(${cap}px)`)}><rect x={26} y={42} width={37} height={62} rx={10} fill={C} /><path d="M32 73H57" stroke={K} strokeWidth={6} /></g>
        </g>
      ))}
      {/* the loudness target */}
      <path d="M24 124H406" stroke={CORAL} strokeWidth={6} strokeDasharray="16 11" />
      <g data-part="noise" style={{ opacity: 0 }}><path d={`M30 380L${Array.from({ length: 62 }, (_, i) => `${36 + i * 6} ${380 + (i % 2 ? -1 : 1) * (6 + ((i * 7) % 11) * 1.7)}`).join("L")}`} fill="none" stroke={C} strokeWidth={5} strokeLinejoin="round" /></g>
      <g data-part="clean"><path d="M30 380H96Q112 380 120 362T144 380T170 398T196 380H262Q276 380 286 356T312 380T340 402T366 380H400" fill="none" stroke={C} strokeWidth={9} strokeLinecap="round" /></g>
    </>
  );
}

const TITLE: [string, number][] = [["Your", 46], ["title", 400]];
function Title() {
  return (
    <>
      <g data-part="bar"><rect x={0} y={22} width={740} height={186} rx={48} fill={B} /></g>
      {TITLE.map(([t, x], i) => <g key={t} data-part="letters" data-i={i}><text x={x} y={184} fontSize={200} className={css.said} fill={K}>{t}</text></g>)}
      <g data-part="under"><path d={slab(48, 214, 400, 62, 24, 24)} fill={K} /><text x={78} y={256} fontSize={36} fontWeight={680} className={css.said} fill={C} style={{ letterSpacing: "0.01em" }}>and a smaller line under it</text></g>
    </>
  );
}

function Project({ c, ink, hue }: { c: string; ink: string; hue: string }) {
  return (
    <>
      <path d="M-92 -96Q-92 -122 -66 -122H42L92 -72V96Q92 122 66 122H-66Q-92 122 -92 96Z" fill={c} /><path d="M42 -122L92 -72H58Q42 -72 42 -88Z" fill={hue} />
      <text x={-70} y={-54} fontSize={52} className={css.said} fill={ink}>XML</text>
      <path d="M-70 -22H10M22 -22H70M-70 8H-30M-18 8H44M-70 38H24M36 38H70M-70 68H-10M2 68H56" stroke={ink} strokeWidth={17} strokeLinecap="round" /><path d="M-70 8H-30M36 38H70" stroke={hue} strokeWidth={17} strokeLinecap="round" />
    </>
  );
}
function Swap() {
  return (
    <>
      <path d="M96 76Q220 -14 336 62" fill="none" stroke={K} strokeWidth={15} strokeLinecap="round" /><path d="M350 24L346 74L298 66" fill="none" stroke={K} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M344 402Q220 486 104 414" fill="none" stroke={K} strokeWidth={15} strokeLinecap="round" /><path d="M92 452L94 402L142 410" fill="none" stroke={K} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
      <g data-part="fileB" style={move("translate(100px,240px)")}><Project c={C} ink={K} hue={CORAL} /></g>
      <g data-part="fileA" style={move("translate(340px,240px)")}><Project c={K} ink={C} hue={B} /></g>
    </>
  );
}

/* ================= Live ================= */
function Sources() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(0 ${6 + i * 156})`}>
          <rect width={226} height={142} rx={24} fill={C} />
          <svg x={8} y={8} width={210} height={126} viewBox="0 0 210 126"><Live n={i} /></svg>
          <circle cx={194} cy={32} r={10} fill={C} stroke={K} strokeWidth={5} />
        </g>
      ))}
      <rect x={306} y={6} width={230} height={454} rx={40} fill={C} /><rect x={316} y={16} width={210} height={434} rx={28} fill={LANE} />
      {[0, 1, 2].map((i) => (
        <g key={i} data-part="slice" data-i={i} style={move(`translate(316px,${34 + i * 133}px)`)}>
          <svg width={210} height={i === 2 ? 130 : 126} viewBox="0 0 210 126" preserveAspectRatio="xMidYMid slice"><Live n={i} /></svg>
        </g>
      ))}
    </>
  );
}

const KITS: { bg: string; ink: string; font: CSSProperties; dots: string[]; mark: ReactNode }[] = [
  { bg: C, ink: NIGHT, font: { fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 700 }, dots: [CORAL, NIGHT, SAND], mark: <><circle r={24} fill={CORAL} /><circle r={9} fill={C} /></> },
  { bg: B, ink: K, font: { fontFamily: "var(--archivo), Arial, sans-serif", fontWeight: 900, fontStretch: "125%" }, dots: [K, C, TEAL], mark: <path d="M-24 -18H24L0 24Z" fill={K} /> },
  { bg: CORAL, ink: C, font: { fontFamily: "'Courier New', Courier, monospace", fontWeight: 700 }, dots: [C, NIGHT, SAND], mark: <path d="M-24 0A24 24 0 0 1 24 0ZM-24 8H24V22H-24Z" fill={C} /> },
];
function Kits() {
  return KITS.map((k, i) => (
    <g key={i} transform={`translate(${74 + i * 166} ${[214, 250, 214][i]})`}>
      <g data-part="blank" data-i={i} style={{ opacity: 0 }}><rect x={-72} y={-196} width={144} height={392} rx={34} fill={LANE} stroke={SLATE} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" /></g>
      <g data-part="kit" data-i={i}>
        <rect x={-75} y={-199} width={150} height={398} rx={36} fill={k.bg} />
        <g transform="translate(0 -138)">{k.mark}</g>
        <text x={0} y={34} fontSize={[84, 62, 88][i]} textAnchor="middle" fill={k.ink} style={k.font}>Aa</text>
        {k.dots.map((d, n) => <circle key={d} cx={(n - 1) * 42} cy={142} r={17} fill={d} />)}
      </g>
    </g>
  ));
}

/* ================= putting them on a page ================= */
const DRAW: Record<ShotName, (p: { still?: boolean }) => ReactNode> = {
  sources: Sources, kits: Kits,
  delete: () => <Said shot="delete" />, fillers: () => <Said shot="fillers" />, tongues: Tongues,
  wheels: Wheels, mixer: Mixer, title: Title, swap: Swap,
};
export function Shot({ name, x, w }: { name: ShotName; x: number; w: number }) {
  const Draw = DRAW[name];
  return <svg data-shot={name} viewBox={`0 0 ${w} ${SHOT.h}`} className={css.shot} style={{ "--x": x, "--w": w } as CSSProperties} aria-hidden="true"><Draw /></svg>;
}
export function Footage({ grade }: { grade: "flat" | "graded" }) {
  return <svg viewBox="0 0 2740 590" preserveAspectRatio="none" className={css.fill} aria-hidden="true"><LakeView grade={grade === "flat" ? FLAT : GRADED} /></svg>;
}

/** On a phone these keep their picture. The other features are only a line of text there. */
const ON_PHONES: ShotName[] = ["sources", "delete", "tongues", "wheels"];
/** The stacked page's version: cropped to the picture, already finished. */
export function Still({ name }: { name: ShotName }) {
  const [, x, w] = CLIPS.flatMap((c) => c.shots).find((s) => s[0] === name)!;
  const Draw = DRAW[name];
  let box = `0 0 ${w} ${SHOT.h}`, art: ReactNode = <Draw />;
  if (name === "delete") { box = "0 0 1021 470"; art = <Said shot="delete" open />; }
  if (name === "fillers") { box = "0 0 1087 470"; art = <Said shot="fillers" open />; }
  if (name === "tongues") art = <Tongues still />;
  if (name === "wheels" || name === "mixer" || name === "title" || name === "swap") {
    const pad = name === "mixer" || name === "swap" ? 80 : 40;
    box = `${-pad} -26 ${w + pad * 2} 520`;
    art = <><g transform={`translate(${name === "swap" ? 44 - x : -x} -26)`}><LakeView grade={GRADED} /></g><Draw /></>;
  }
  return <svg viewBox={box} className={css.still} data-phone={ON_PHONES.includes(name) ? name : undefined} aria-hidden="true">{art}</svg>;
}
