import type { CSSProperties, ReactNode } from "react";
import { B, C, C2, Cat, K, L, Person, R } from "@/components/day/kit";

/**
 * The footage. Each shot is drawn once, in tones rather than colours, and shown as many
 * times as needed: the same lake comes up flat from the camera and graded from the editor.
 */

type Tones = CSSProperties;
const tones = (t: Record<string, string>) => t as Tones;
/** Straight out of the camera: grey, low contrast. */
export const FLAT = tones({ "--s1": "#b3b5ae", "--s2": "#bbbdb5", "--s3": "#c3c5bd", "--sun": "#d0d1c9", "--h1": "#a4a69f", "--h2": "#90938d", "--w1": "#9ea29d", "--w2": "#959994", "--gl": "#bdbfb7", "--bk": "#7c7f7a", "--fig": "#646761" });
/** The same picture, finished. */
export const GRADED = tones({ "--s1": "#ff9a5c", "--s2": "#ffb672", "--s3": "#ffd79c", "--sun": "#fff6d8", "--h1": "#d26a5a", "--h2": "#1c5966", "--w1": "#1a8595", "--w2": "#126e7d", "--gl": "#ffe3b0", "--bk": "#0a2d36", "--fig": "#061b21" });

export const LAKE = { id: "hc-lake", w: 2740, h: 590 };
export const STREET = { id: "hc-street", w: 1000, h: 470 };
export const CORAL = "#e8705a", TEAL = "#17808f", SAND = "#ffd79c", NIGHT = "#0a2d36";

const FIG = "var(--fig)", GL = "var(--gl)", BK = "var(--bk)";
const crew = { skin: FIG, top: FIG, leg: FIG, hairC: FIG };

function Lake() {
  return (
    <g id={LAKE.id}>
      <rect width={2740} height={590} fill="var(--s1)" />
      <path d="M0 116Q340 74 700 124T1400 114T2100 128T2740 108V590H0Z" fill="var(--s2)" />
      <path d="M0 222Q300 188 680 230T1400 218T2100 234T2740 214V590H0Z" fill="var(--s3)" />
      <circle cx={330} cy={176} r={128} fill="var(--s3)" /><circle cx={330} cy={176} r={86} fill="var(--sun)" />
      <path d="M560 92h132a17 17 0 0 1 0 34H520a13 13 0 0 1 0-26h22q4-8 18-8ZM1010 66h96a14 14 0 0 1 0 28H960a11 11 0 0 1 0-22h32q4-6 18-6ZM2110 76h140a17 17 0 0 1 0 34h-200a13 13 0 0 1 0-26h38q6-8 22-8Z" fill="var(--s3)" />
      <path d="M0 336V262Q120 196 250 250Q380 184 520 238Q640 180 760 250Q900 150 1060 236Q1200 186 1330 246Q1480 160 1640 240Q1780 190 1920 244Q2060 150 2230 236Q2360 186 2480 244Q2600 190 2740 236V336Z" fill="var(--h1)" />
      <path d="M0 336V300Q160 262 330 304Q520 260 700 306Q900 268 1080 304Q1260 274 1420 308Q1640 266 1840 306Q2040 272 2220 304Q2460 264 2740 300V336Z" fill="var(--h2)" />
      {[70, 108, 540, 612, 648, 990, 1240, 1290, 1900, 1944, 2320, 2368, 2600].map((x, i) => { const h = 34 + (i % 3) * 11; return <path key={x} d={`M${x - 20} 334q-3 -${h - 4} 20 -${h}q23 4 20 ${h}z`} fill="var(--h2)" />; })}
      <rect y={334} width={2740} height={256} fill="var(--w1)" />
      <path d="M0 452Q400 434 800 456T1600 446T2400 458T2740 446V590H0Z" fill="var(--w2)" />
      <path d="M262 356h140M290 378h80M246 402h166M300 426h64M270 452h122M560 366h70M700 398h96M980 372h120M1040 404h70M1180 380h90M2180 372h110M2330 402h90M2480 370h130M2560 420h80M1250 470h80M2300 488h120" stroke={GL} strokeWidth={7} strokeLinecap="round" />
      {/* the jetty and everyone on it */}
      {[1350, 1500, 1650, 1800, 1950, 2090].map((x) => <R key={x} x={x} y={440} w={14} h={86} f={BK} />)}
      <R x={1320} y={430} w={820} h={18} f={BK} r={4} /><path d="M1324 431H2136" stroke={GL} strokeWidth={3} />
      <Person x={1500} y={430} s={1.2} hair="long" {...crew} arms={[[4, -70, 24, -62, 40, -78]]} />
      <g transform="translate(1690 430)"><L d="M0 -84L-26 0M0 -84V0M0 -84L26 0" c={FIG} w={6} /><rect x={-26} y={-116} width={54} height={36} rx={7} fill={FIG} /><path d="M-26 -106h-14l-12 -8v34l12 -8h14z" fill={FIG} /><circle cx={-8} cy={-124} r={12} fill={FIG} /><circle cx={18} cy={-126} r={14} fill={FIG} /></g>
      <Person x={1746} y={430} s={1.2} flip hair="cap" {...crew} arms={[[4, -70, 18, -60, 32, -76]]} />
      <Person x={1872} y={430} s={1.2} flip hair="phones" {...crew} arms={[[4, -72, 14, -96, 24, -116], [4, -72, -2, -98, -8, -124]]} /><L d="M1902 278L1590 300" c={FIG} w={5} /><path d="M1548 296q2 -10 14 -9l28 3q10 2 9 11t-12 9l-28 -3q-12 -2 -11 -11z" fill={FIG} />
      <L d="M2040 430V290M2040 330l-26 100M2040 330l28 100" c={FIG} w={6} /><path d="M1996 252l74 24v44l-74 26z" fill={FIG} /><path d="M1990 248l12 4v92l-12 4z" fill={GL} />
      {/* one passenger */}
      <g transform="translate(2216 0)"><path d="M-70 418H80Q70 452 40 452H-34Q-60 452 -70 418Z" fill={FIG} /><path d="M-64 424H72" stroke={GL} strokeWidth={3} /><L d="M20 418V312" c={FIG} w={6} /><path d="M28 318Q82 348 76 402H28Z" fill={GL} /><Cat x={-18} y={420} s={1.2} c={FIG} /></g>
      <path d="M0 590V548Q210 514 470 552T980 560T1500 552T2100 562T2740 538V590Z" fill={BK} />
      <path d="M40 560q-6 -50 -30 -76M52 560q0 -66 14 -104M66 560q6 -44 34 -66M2640 560q-4 -54 -26 -82M2654 560q2 -64 18 -98M2668 560q6 -40 30 -58" fill="none" stroke={BK} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
}

function Shop({ x, w, h, c, side, lit = SAND }: { x: number; w: number; h: number; c: string; side: string; lit?: string }) {
  const y = 392 - h, n = Math.round(w / 34), sw = (w - 20) / n;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} fill={c} /><rect x={w - 26} width={26} height={h} fill={side} /><rect x={-5} width={w + 10} height={12} fill={NIGHT} />
      {[0, 1].map((i) => <g key={i} transform={`translate(${26 + i * (w * 0.4)} 34)`}><rect width={w * 0.27} height={48} rx={6} fill={i ? lit : NIGHT} /><path d={`M${w * 0.135} 0v48`} stroke={i ? NIGHT : lit} strokeWidth={3} /></g>)}
      <rect x={18} y={h - 100} width={w - 62} height={100} fill={NIGHT} /><rect x={30} y={h - 84} width={(w - 62) * 0.5} height={52} rx={5} fill={lit} />
      {Array.from({ length: n }, (_, i) => <path key={i} d={`M${10 + i * sw} ${h - 124}h${sw}v28a${sw / 2} 10 0 0 1 -${sw} 0z`} fill={i % 2 ? C : NIGHT} />)}
    </g>
  );
}
function Street() {
  return (
    <g id={STREET.id}>
      <rect width={1000} height={470} fill={SAND} />
      <circle cx={690} cy={96} r={54} fill="#fff6d8" />
      <path d="M0 400V210H70V150H150V230H250V120H320V190H420V90H500V200H600V160H700V230H760V130H850V200H930V110H1000V400Z" fill="#ffb672" />
      <Shop x={-30} w={190} h={236} c={CORAL} side="#c4533f" /><Shop x={176} w={166} h={300} c={TEAL} side="#0f6472" /><Shop x={358} w={210} h={216} c="#f6e3b8" side="#dcc48f" lit="#ff9a5c" />
      <Shop x={584} w={170} h={276} c={CORAL} side="#c4533f" /><Shop x={770} w={230} h={236} c={TEAL} side="#0f6472" />
      <path d="M0 128Q170 176 340 116T700 120T1000 96M0 146Q170 196 340 134T700 138T1000 112" fill="none" stroke={NIGHT} strokeWidth={3} />
      {[164, 572, 762].map((x) => <g key={x}><rect x={x} y={90} width={9} height={302} fill={NIGHT} /><rect x={x - 18} y={104} width={45} height={7} fill={NIGHT} /></g>)}
      <Person x={352} y={394} s={1} hair="bun" hairC={NIGHT} skin={NIGHT} top={C} leg={NIGHT} arms={[[4, -70, 20, -58, 32, -72]]} />
      <Person x={738} y={394} s={1} flip hair="curls" hairC={NIGHT} skin={NIGHT} top="#ff9a5c" leg={NIGHT} arms={[[4, -70, 16, -52, 30, -58]]} />
      <rect y={390} width={1000} height={80} fill="#10404c" /><rect y={390} width={1000} height={8} fill="#f6e3b8" />
      <path d="M-20 444H1000" stroke={C} strokeWidth={6} strokeDasharray="52 44" />
    </g>
  );
}

/** Put once on the page; everything else points at it. */
export function Reels() {
  return <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden="true"><defs><Lake /><Street /></defs></svg>;
}
export const LakeView = ({ grade }: { grade: Tones }) => <use href={`#${LAKE.id}`} style={grade} />;

/** The one being filmed on the street: rider, and the cat behind. Wheels touch the ground at 0,0. */
export function Rider() {
  return (
    <g data-part="rider">
      <g data-part="bob">
        <g transform="translate(-104 0) scale(2.36)">
          <path d="M0 -26Q2 -46 20 -46H44Q48 -24 60 -22L68 -62H76L78 -22Q60 -8 40 -14H26Q24 -28 0 -26Z" fill={B} />
          <path d="M-2 -54Q22 -58 42 -52V-45H0Z" fill={K} /><L d="M63 -73L76 -66" c={K} w={5.5} /><circle cx={76} cy={-52} r={4.4} fill={C} />
          <path d="M6 -34H34" stroke={K} strokeWidth={2.6} strokeLinecap="round" />
          <Person x={27} y={-11} s={0.98} sit hair="short" skin={K} top={C} leg={K} arms={[[4, -68, 20, -52, 37, -61]]} />
          <path d="M16 -103Q15 -118 29 -118Q43 -118 43 -104V-99H33L31 -103Z" fill={B} />
          <Cat x={3} y={-54} s={0.74} c={K} eye={C} />
        </g>
      </g>
      {[-76, 75].map((x) => <g key={x} transform={`translate(${x} -31)`}><circle r={31} fill={K} /><g data-part="wheel"><circle r={13} fill={C} /><path d="M-13 0H13M0 -13V13" stroke={K} strokeWidth={4} /></g></g>)}
    </g>
  );
}

/* ---------- small takes, for clips and monitors ---------- */
const POSES: number[][][] = [
  [[6, -70, 22, -82, 26, -104]],
  [[6, -70, 24, -78, 12, -97]],
  [[4, -70, 24, -64, 44, -78]],
  [[4, -70, 20, -54, 36, -66]],
  [[4, -70, 24, -58, 30, -80], [-4, -70, -24, -58, -30, -80]],
  [[2, -70, 6, -54, 4, -38]],
  [[4, -70, 26, -74, 50, -76]],
];
/** One word's worth of video: the presenter at the lake, `n` frames of it. */
export function Take({ w, h, pose, paper = C }: { w: number; h: number; pose: number; paper?: string }) {
  const n = Math.max(1, Math.round(w / 224)), fw = w / n;
  return (
    <g>
      <rect width={w} height={h} rx={22} fill={B} />
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${(i * fw).toFixed(1)} 0)`}>
          <circle cx={fw * 0.8} cy={42} r={19} fill={C} />
          <path d={`M0 ${h - 40}V${h - 66}Q${fw * 0.22} ${h - 100} ${fw * 0.46} ${h - 70}Q${fw * 0.74} ${h - 104} ${fw} ${h - 66}V${h - 40}Z`} fill="#17a9cf" />
          <rect y={h - 41} width={fw} height={41} fill={K} />
          <Person x={fw * 0.42} y={h - 24} s={1.16} hair="long" flip={pose === 5} skin={K} top={pose === 1 || pose === 4 ? K : C} leg={K} arms={POSES[pose].map((a) => a.map((v, k) => (k % 2 ? v : v + (i % 2 ? -2 : 0))))} />
          {i > 0 && <rect x={-2} width={4} height={h} fill={paper} />}
        </g>
      ))}
      {/* the clip's round corners, in the colour of what it lies on */}
      <path d={`M0 0H22A22 22 0 0 0 0 22ZM${w} 0V22A22 22 0 0 0 ${w - 22} 0ZM${w} ${h}H${w - 22}A22 22 0 0 0 ${w} ${h - 22}ZM0 ${h}V${h - 22}A22 22 0 0 0 22 ${h}Z`} fill={paper} stroke={paper} strokeWidth={1} />
    </g>
  );
}

/** Three things happening at once, for the live sources. Each is 210 x 126. */
export function Live({ n }: { n: number }) {
  const set: ReactNode[] = [
    <g key="a"><rect width={210} height={126} fill={TEAL} /><rect x={16} y={14} width={74} height={50} rx={8} fill={SAND} /><path d="M24 56l16 -20l12 12l10 -16l20 24z" fill={CORAL} /><Person x={132} y={128} s={0.94} half hair="long" skin={K} top={C} hairC={K} arms={[[4, -70, 20, -56, 34, -66]]} /><path d="M70 96H210V126H60Z" fill={K} /></g>,
    <g key="b"><rect width={210} height={126} fill={NIGHT} /><path d="M60 0L18 126H92ZM150 0L118 126H196Z" fill={CORAL} opacity={0.75} /><Person x={104} y={118} s={0.96} hair="curls" skin={C} top={B} leg={C} hairC={C2} arms={[[4, -70, 18, -76, 14, -88], [-4, -70, -22, -78, -34, -98]]} /><rect y={112} width={210} height={14} fill={K} /></g>,
    <g key="c"><rect width={210} height={126} fill={SAND} /><path d="M0 74Q60 54 120 70T210 62V126H0Z" fill="#2f9d86" /><rect x={20} y={86} width={170} height={12} rx={6} fill="#f6e3b8" /><Person x={88} y={102} s={0.86} stride={11} hair="cap" skin={K} top={C} leg={C} arms={[[4, -70, 22, -66, 34, -76]]} /><L d="M118 40L146 14" c={K} w={8} /><path d="M46 100V70M53 100V70M60 100V70" stroke={K} strokeWidth={4} /><circle cx={178} cy={34} r={6} fill={CORAL} /></g>,
  ];
  return set[n];
}
