import type { CSSProperties, ReactNode } from "react";
import { B, C, C2, Cat, K, Person, WAVE } from "@/components/day/kit";
import { CORAL, FLAT, GRADED, LakeView, Live, NIGHT, Rider, SAND, STREET, TEAL, Take } from "./footage";
import { CLIPS, FRAME_Y, frameParts, KEYS, rampY, ROW, SAID, SAY, SHAPES, SHOT, TRACKS, type SaidWord, type ShotName, type TrackKind } from "./plan";
import css from "./hypercut.module.css";

/*
 * Sixteen pictures, one for each line of the feature list. As drawn here each one is finished,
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

/* ================= Cut ================= */
function Clip({ kind, x, w, l, r, n }: { kind: TrackKind; x: number; w: number; l: number; r: number; n: number }) {
  const h = ROW.h, base = { title: C, film: B, chips: SLATE, sound: DEEP }[kind];
  const frames = Math.max(1, Math.round(w / 92)), fw = w / frames;
  return (
    <g>
      <path d={slab(x, 0, w, h, l, r)} fill={base} />
      {kind === "title" && <path d={`M${x + 16} 24H${x + w * 0.72}M${x + 16} 42H${x + w * 0.45}`} stroke={K} strokeWidth={9} strokeLinecap="round" />}
      {kind === "chips" && <path d={`M${x + 16} 33H${x + w * 0.4}M${x + w * 0.4 + 18} 33H${x + w - 18}`} stroke={C} strokeWidth={9} strokeLinecap="round" />}
      {kind === "sound" && <path d={bars(x + 8, h / 2, w - 16, 9, 1.35, n * 5)} stroke={B} strokeWidth={4.6} strokeLinecap="round" />}
      {kind === "film" && Array.from({ length: frames }, (_, i) => (
        <g key={i} transform={`translate(${(x + i * fw).toFixed(1)} 0)`}>
          {i > 0 && <rect x={-1.5} width={3} height={h} fill={K} />}
          <circle cx={fw * 0.76} cy={20} r={8} fill={C} /><path d={`M10 57H${fw - 10}`} stroke={K} strokeWidth={5} strokeLinecap="round" />
          <Person x={fw * 0.4} y={57} s={0.44} hair={n % 2 ? "bun" : "cap"} top={K} arms={[[4, -70, 20, -62, 34, -78]]} />
        </g>
      ))}
    </g>
  );
}
function Tracks() {
  return TRACKS.map(([kind, s, a, b, e], i) => (
    <g key={i} transform={`translate(0 ${ROW.y + i * ROW.pitch})`}>
      <g data-row={i}>
        <g data-part="left"><Clip kind={kind} x={s} w={a - s} l={15} r={0} n={i} /></g>
        <g data-part="waste" style={{ opacity: 0 }}><Clip kind={kind} x={a} w={b - a} l={0} r={0} n={i + 2} /></g>
        <g data-part="right" style={move(`translateX(${a - b + 5}px)`)}><Clip kind={kind} x={b} w={e - b} l={0} r={15} n={i + 1} /></g>
      </g>
    </g>
  ));
}

function Keys() {
  const line = Array.from({ length: 64 }, (_, i) => { const x = KEYS[0][0] + ((KEYS[3][0] - KEYS[0][0]) * i) / 63; return `${x.toFixed(1)} ${rampY(x).toFixed(1)}`; }).join("L");
  return (
    <>
      <rect x={0} y={2} width={470} height={462} rx={46} fill={B} />
      <path d={`M0 398H92L${line}H470V418Q470 464 424 464H46Q0 464 0 418Z`} fill="#17a9cf" />
      <path d={`M0 398H92L${line}H470`} fill="none" stroke={K} strokeWidth={11} strokeLinejoin="round" />
      {KEYS.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-38 0H38" stroke={C} strokeWidth={5} /><circle cx={-38} r={8} fill={C} /><circle cx={38} r={8} fill={C} />
          <g data-part="key" data-i={i}><rect x={-15} y={-15} width={30} height={30} rx={6} transform="rotate(45)" fill={C} stroke={K} strokeWidth={8} /></g>
        </g>
      ))}
      {/* inside the mask, held by the tracker, riding the speed */}
      <g data-part="rider" style={move(`translate(310px,${KEYS[2][1]}px)`)}>
        <circle cy={-86} r={66} fill={C} />
        <Cat x={-6} y={-42} s={2.5} c={K} eye={B} />
        <path d="M-76 -132v-30h30M76 -132v-30h-30M-76 -40v30h30M76 -40v30h-30" fill="none" stroke={K} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </>
  );
}

const CAMS: [number, number, number][] = [[0.52, 41, 52], [0.96, 40, 100], [1.72, 38, 176]];
function Multicam() {
  return (
    <>
      {CAMS.map(([s, px, feet], c) => (
        <g key={c} transform={`translate(0 ${4 + c * 156})`}>
          <g data-part="cam" data-i={c}>
            <path d={slab(15, 0, 470, 144, 20, 20)} fill={DEEP} />
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i}>
                <svg x={22 + i * 91.6} y={7} width={89} height={62} viewBox="0 0 89 62">
                  <rect width={89} height={62} fill={[B, C, "#17a9cf"][c]} /><circle cx={70} cy={15} r={7 + c * 2} fill={c === 1 ? B : C} />
                  {c < 2 && <rect y={c ? 57 : 50} width={89} height={12} fill={K} />}
                  <Person x={px + (i % 2 ? 2 : 0)} y={feet} s={s} hair="long" top={K} arms={[[4, -70, 20, -62 - (i % 2) * 6, 34, -76]]} />
                </svg>
              </g>
            ))}
            <path d={bars(24, 107, 452, 11.3, 1.15, c * 3)} stroke={B} strokeWidth={5.4} strokeLinecap="round" />
            <path d="M262 76V138" stroke={C} strokeWidth={11} strokeLinecap="round" />
          </g>
        </g>
      ))}
      {/* the clap lines up, then the edit hops between angles */}
      <g data-part="sync"><path d="M262 -14V474" stroke={C} strokeWidth={5} strokeDasharray="3 15" strokeLinecap="round" /></g>
      {[[2, 0], [3, 2], [4, 1]].map(([i, c]) => <g key={i} data-part="pick" data-x={22 + i * 91.6}><rect x={20 + i * 91.6} y={9 + c * 156} width={93} height={66} rx={9} fill="none" stroke={C} strokeWidth={8} /></g>)}
    </>
  );
}

function Reel() {
  return (
    <>
      <path d="M220 460L176 460L212 400Q220 390 228 400L264 460Z" fill={B} />
      <g data-part="plank" style={move("translate(220px,390px)")}>
        <rect x={-216} y={-10} width={432} height={20} rx={10} fill={C} />
        {/* what it stands in for */}
        <circle cx={-110} cy={-144} r={130} fill="none" stroke={SLATE} strokeWidth={6} strokeDasharray="5 17" strokeLinecap="round" />
        <g data-part="film" style={move("translate(-110px,-10px) scale(.42)")}>
          <g data-part="roll" style={move("translateY(-134px)")}>
            <circle r={134} fill={C} />
            {[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2 - 0.4; return <circle key={i} cx={+(Math.cos(a) * 78).toFixed(1)} cy={+(Math.sin(a) * 78).toFixed(1)} r={31} fill={K} />; })}
            <circle r={17} fill={K} /><circle r={122} fill="none" stroke={K} strokeWidth={5} />
          </g>
        </g>
        <g transform="translate(128 -10)">
          <rect x={-62} y={-100} width={124} height={86} rx={12} fill={B} /><rect x={-51} y={-89} width={102} height={64} rx={5} fill={K} /><path d="M-10 -72L18 -57L-10 -42Z" fill={C} />
          <path d="M-80 -14H80V-10Q80 0 68 0H-68Q-80 0 -80 -10Z" fill={B} />
        </g>
      </g>
    </>
  );
}

/* ================= Cut by text ================= */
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

/** [row, first column, columns] of each written word on the laptop. */
export const TYPED: [number, number, number][] = [[0, 0, 4], [0, 5, 3], [0, 9, 4], [1, 0, 2], [1, 3, 5], [1, 9, 3], [2, 0, 5], [2, 6, 2], [2, 9, 4], [3, 0, 3], [3, 4, 4]];
function Laptop() {
  return (
    <>
      <Cat x={128} y={62} s={2.1} loaf c={K} eye={B} />
      <rect x={24} y={60} width={472} height={316} rx={34} fill={K} /><rect x={46} y={82} width={428} height={276} rx={16} fill={B} />
      <path d="M-22 376H542V384Q542 414 508 414H12Q-22 414 -22 384Z" fill={K} /><path d="M210 376H310Q306 390 292 390H228Q214 390 210 376Z" fill={C2} />
      {TYPED.map(([r, c, n], i) => (
        <g key={i} transform={`translate(${68 + c * 30} ${118 + r * 64})`}>
          <g data-part="heard" data-x={68 + c * 30} data-w={n * 30 - 8} style={{ opacity: 0 }}><path d={bars(0, 10, n * 30 - 6, 15, 1.5, i * 3)} stroke={K} strokeWidth={8} strokeLinecap="round" /></g>
          <g data-part="typed"><rect width={n * 30 - 12} height={20} rx={10} fill={K} /></g>
        </g>
      ))}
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

/* ================= Publish ================= */
function Reframe() {
  const parts = frameParts({ x: 640, y: FRAME_Y, w: SHAPES[1][0], h: SHAPES[1][1] }, STREET);
  return (
    <>
      <use href={`#${STREET.id}`} />
      <g data-part="follow" style={move("translate(640px,430px)")}><Rider /></g>
      {parts.map((t, i) => (
        <g key={i} data-part="frame" style={move(t)}>
          {i < 4 ? <rect width={1} height={1} fill={K} /> : i < 8 ? <><path d="M-4 -4H44V0A44 44 0 0 0 0 44H-4Z" fill={K} /><path d="M0 44A44 44 0 0 1 44 0" fill="none" stroke={C} strokeWidth={8} /></> : <rect width={1} height={1} fill={C} />}
        </g>
      ))}
    </>
  );
}
/** The same moment in all four shapes, for the stacked page. */
function Shapes() {
  const at: [number, number, number, number][] = [[0, 0, 1000, 562], [0, 586, 227, 403], [251, 586, 403, 403], [678, 586, 322, 403]];
  return at.map(([x, y, w, h]) => {
    const s = h / 330, r = 44;
    return (
      <g key={x + y} transform={`translate(${x} ${y})`}>
        <svg width={w} height={h} viewBox={`${640 - w / s / 2} 122 ${w / s} 330`}>
          <use href={`#${STREET.id}`} /><g transform="translate(640 430)"><Rider /></g>
        </svg>
        <path d={`M-2 -2H${w + 2}V${h + 2}H-2ZM${r} 4Q4 4 4 ${r}V${h - r}Q4 ${h - 4} ${r} ${h - 4}H${w - r}Q${w - 4} ${h - 4} ${w - 4} ${h - r}V${r}Q${w - 4} 4 ${w - r} 4Z`} fill={K} fillRule="evenodd" />
        <rect x={4} y={4} width={w - 8} height={h - 8} rx={42} fill="none" stroke={C} strokeWidth={9} />
      </g>
    );
  });
}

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

/** [column, row, channel] of every post on the calendar. */
export const POSTS: [number, number, number][] = [[0, 1, 0], [1, 0, 1], [1, 2, 2], [2, 1, 1], [2, 3, 0], [3, 0, 2], [3, 2, 0], [4, 1, 2], [4, 3, 1], [5, 0, 0], [5, 2, 1]];
function Calendar() {
  return (
    <>
      <path d={slab(0, 14, 520, 60, 26, 26)} fill={C} /><path d="M96 0V34M260 0V34M424 0V34" stroke={B} strokeWidth={16} strokeLinecap="round" />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={(i % 6) * 88} y={86 + Math.floor(i / 6) * 96} width={80} height={88} rx={18} fill="#2b2a26" />)}
      {POSTS.map(([c, r, n], i) => (
        <g key={i} transform={`translate(${c * 88} ${86 + r * 96})`}>
          <g data-part="post" data-x={c * 88 + 40} data-y={r}>
            <rect width={80} height={88} rx={18} fill={[C, B, CORAL][n]} /><path d="M29 28Q29 21 35 24L58 39Q63 44 58 49L35 64Q29 67 29 60Z" fill={n === 2 ? C : K} />
          </g>
        </g>
      ))}
    </>
  );
}

/* ================= putting them on a page ================= */
const DRAW: Record<ShotName, (p: { still?: boolean }) => ReactNode> = {
  tracks: Tracks, keys: Keys, multicam: Multicam, reel: Reel,
  delete: () => <Said shot="delete" />, fillers: () => <Said shot="fillers" />, tongues: Tongues, laptop: Laptop,
  wheels: Wheels, mixer: Mixer, title: Title, swap: Swap,
  reframe: Reframe, sources: Sources, kits: Kits, calendar: Calendar,
};
export function Shot({ name, x, w }: { name: ShotName; x: number; w: number }) {
  const Draw = DRAW[name];
  return <svg data-shot={name} viewBox={`0 0 ${w} ${SHOT.h}`} className={css.shot} style={{ "--x": x, "--w": w } as CSSProperties} aria-hidden="true"><Draw /></svg>;
}
/** The dark lanes the first clip's tracks run along. */
export function Lanes() {
  return <svg viewBox="0 0 2090 590" preserveAspectRatio="none" className={css.fill} aria-hidden="true">{TRACKS.map((_, i) => <rect key={i} y={SHOT.top + ROW.y + i * ROW.pitch} width={2090} height={ROW.h} fill={LANE} />)}</svg>;
}
export function Footage({ grade }: { grade: "flat" | "graded" }) {
  return <svg viewBox="0 0 2740 590" preserveAspectRatio="none" className={css.fill} aria-hidden="true"><LakeView grade={grade === "flat" ? FLAT : GRADED} /></svg>;
}

/** On a phone these keep their picture. The other features are only a line of text there. */
const ON_PHONES: ShotName[] = ["tracks", "delete", "fillers", "tongues", "wheels", "reframe"];
/** The stacked page's version: cropped to the picture, already finished. */
export function Still({ name }: { name: ShotName }) {
  const [, x, w] = CLIPS.flatMap((c) => c.shots).find((s) => s[0] === name)!;
  const Draw = DRAW[name];
  let box = `0 0 ${w} ${SHOT.h}`, art: ReactNode = <Draw />;
  if (name === "delete") { box = "0 0 1021 470"; art = <Said shot="delete" open />; }
  if (name === "fillers") { box = "0 0 1087 470"; art = <Said shot="fillers" open />; }
  if (name === "tongues") art = <Tongues still />;
  if (name === "laptop") box = "-26 6 572 414";
  if (name === "reel") box = "-28 106 496 364";
  if (name === "reframe") { box = "-2 -2 1004 994"; art = <Shapes />; }
  if (name === "wheels" || name === "mixer" || name === "title" || name === "swap") {
    const pad = name === "mixer" || name === "swap" ? 80 : 40;
    box = `${-pad} -26 ${w + pad * 2} 520`;
    art = <><g transform={`translate(${name === "swap" ? 44 - x : -x} -26)`}><LakeView grade={GRADED} /></g><Draw /></>;
  }
  return <svg viewBox={box} className={css.still} data-phone={ON_PHONES.includes(name) ? name : undefined} aria-hidden="true">{art}</svg>;
}
