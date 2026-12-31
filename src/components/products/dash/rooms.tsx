import type { CSSProperties, ReactNode } from "react";
import { C, C2, Case, Cat, K, K2, L, Person, R } from "@/components/day/kit";
import css from "./Dash.module.css";

/*
 * Four floors, two rooms on each, one thing in the rooms for every line DASH's list has.
 * Every room is drawn on the same 490 x 550 sheet with its floor at 536. `P` is the part
 * that lights up in DASH violet when its line is on.
 */
const P = "var(--p)", FLOOR = 536;

function Prop({ i, x, y, w, h, children }: { i: number; x: number; y: number; w: number; h: number; children: ReactNode }) {
  const at = (n: number) => `calc(var(--u) * ${n})`;
  return <svg className={css.prop} data-prop={i} viewBox={`${x} ${y} ${w} ${h}`} style={{ left: at(x), top: at(y), width: at(w), height: at(h) } as CSSProperties}>{children}</svg>;
}

function Room({ right, back, children }: { right?: boolean; back?: ReactNode; children: ReactNode }) {
  return (
    <div className={`${css.room} ${right ? css.right : css.left}`} data-side={right ? 1 : -1} aria-hidden="true">
      <svg className={css.back} viewBox="0 0 490 550">
        <R x={0} y={0} w={490} h={540} f={C} />
        <path d={right ? "M490 0H440V506L490 536Z" : "M0 0H50V506L0 536Z"} fill={C2} />
        <R x={0} y={FLOOR} w={490} h={14} />
        {back}
      </svg>
      {children}
    </div>
  );
}

const Sheet = ({ x, y, w = 62, h = 88, f = C }: { x: number; y: number; w?: number; h?: number; f?: string }) => <rect x={x} y={y} width={w} height={h} rx={5} fill={f} stroke={K} strokeWidth={4.5} />;
const Tick = ({ x, y, s = 1, c = K }: { x: number; y: number; s?: number; c?: string }) => <L d={`M${x - 9 * s} ${y}l${6 * s} ${7 * s}l${12 * s} ${-15 * s}`} c={c} w={5 * s} />;
const Badge = ({ x, y, r = 17 }: { x: number; y: number; r?: number }) => <><circle cx={x} cy={y} r={r} fill={P} stroke={K} strokeWidth={4.5} /><Tick x={x - 1} y={y} s={r / 19} /></>;
const Plant = ({ x, y = FLOOR, s = 1 }: { x: number; y?: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill={K}><path d="M-22 0L-26 -42H26L22 0Z" /><path d="M0 -40q-34 -14 -30 -62q28 16 30 62q-4 -60 26 -76q14 50 -26 76q8 -40 44 -40q-8 36 -44 40z" /></g>;
const Win = ({ x, y }: { x: number; y: number }) => <><R x={x} y={y} w={172} h={124} r={6} /><R x={x + 10} y={y + 10} w={71} h={104} f={C2} /><R x={x + 91} y={y + 10} w={71} h={104} f={C2} /><R x={x - 8} y={y + 122} w={188} h={9} /></>;
const Desk = ({ x, y, w, drawers }: { x: number; y: number; w: number; drawers?: boolean }) => (
  <>
    <R x={x} y={y} w={w} h={13} r={3} /><R x={x + 10} y={y + 12} w={11} h={FLOOR - y - 12} />
    {drawers ? <><R x={x + w - 84} y={y + 12} w={76} h={FLOOR - y - 12} /><path d={`M${x + w - 74} ${y + 46}h56M${x + w - 74} ${y + 76}h56`} stroke={C} strokeWidth={4} /></> : <R x={x + w - 21} y={y + 12} w={11} h={FLOOR - y - 12} />}
  </>
);
const Screen = ({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: ReactNode }) => <><R x={x} y={y} w={w} h={h} r={9} /><R x={x + w / 2 - 10} y={y + h - 2} w={20} h={22} /><R x={x + w / 2 - 30} y={y + h + 14} w={60} h={8} r={3} />{children}</>;
const Bag = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><L d="M12 2v-12h20v12" w={5} /><R x={0} y={0} w={44} h={34} r={5} f={K2} /></g>;

function People() {
  return (
    <>
      <Room back={<Win x={44} y={52} />}>
        <Prop i={0} x={30} y={214} w={230} h={326}>
          <ellipse cx={144} cy={524} rx={106} ry={17} fill="none" stroke={P} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 16" />
          <g transform="translate(144 262) scale(1.45)"><path d="M0 32Q-24 4 -24 -10A24 24 0 0 1 24 -10Q24 4 0 32Z" fill={P} stroke={K} strokeWidth={3.4} /><circle cy={-10} r={9} fill={K} /></g>
          <Person x={134} y={530} s={1.72} hair="long" top={P} arms={[[4, -70, 18, -52, 34, -62]]} />
          <rect x={186} y={400} width={24} height={40} rx={6} fill={C} stroke={K} strokeWidth={4.5} /><Tick x={198} y={420} s={0.62} />
        </Prop>
        <Prop i={1} x={268} y={66} w={210} h={474}>
          <R x={278} y={84} w={190} h={178} r={14} /><R x={290} y={122} w={166} h={128} f={C} r={4} /><R x={312} y={70} w={12} h={34} r={6} /><R x={422} y={70} w={12} h={34} r={6} />
          {Array.from({ length: 15 }, (_, n) => <R key={n} x={299 + (n % 5) * 31} y={132 + Math.floor(n / 5) * 38} w={24} h={30} r={4} f={n >= 6 && n <= 9 ? P : C2} />)}
          <L d="M448 530L424 352" w={7} /><path d="M330 384Q352 296 426 306Q484 322 482 378Z" fill={K} /><path d="M376 374Q388 310 426 306Q438 330 432 376Z" fill={P} />
          <L d="M326 446v-20h42v20" w={7} /><R x={288} y={446} w={118} h={88} r={11} /><R x={308} y={446} w={13} h={88} f={P} /><R x={372} y={446} w={13} h={88} f={P} />
        </Prop>
      </Room>
      <Room right back={<><R x={268} y={148} w={180} h={10} r={3} />{[[278, 26, 74, K], [308, 22, 66, K2], [334, 28, 80, K], [368, 20, 60, K2]].map(([x, w, h, f]) => <R key={x as number} x={x as number} y={148 - (h as number)} w={w as number} h={h as number} f={f as string} r={3} />)}<Plant x={424} y={148} s={0.62} /></>}>
        <Prop i={2} x={30} y={58} w={200} h={200}>
          <circle cx={130} cy={158} r={94} fill={K} /><circle cx={130} cy={158} r={78} fill={C} /><path d="M130 158V80A78 78 0 0 1 130 236Z" fill={P} />
          {Array.from({ length: 12 }, (_, n) => <path key={n} d="M130 86v12" stroke={K} strokeWidth={6} transform={`rotate(${n * 30} 130 158)`} />)}
          <L d="M130 158V110M130 158L168 180" w={9} /><circle cx={130} cy={158} r={9} fill={K} />
        </Prop>
        <Prop i={3} x={18} y={300} w={246} h={238}>
          <Desk x={22} y={432} w={236} drawers />
          <path d="M66 374V306H146V374Z" fill={C} stroke={K} strokeWidth={4.5} /><path d="M80 324h52M80 338h34" stroke={K} strokeWidth={5} /><R x={80} y={350} w={52} h={14} f={P} />
          <R x={44} y={370} w={124} h={62} r={10} /><circle cx={148} cy={392} r={6} fill={P} /><path d="M58 412h76" stroke={C} strokeWidth={5} />
          <Sheet x={190} y={400} w={52} h={30} f={C} /><path d="M200 412h32M200 420h20" stroke={K} strokeWidth={3.6} />
        </Prop>
        <Prop i={4} x={262} y={218} w={220} h={320}>
          <R x={366} y={226} w={114} h={310} r={6} /><R x={377} y={238} w={92} h={298} f={P} />
          <Person x={426} y={534} s={1.6} flip hair="curls" arms={[[4, -70, 20, -84, 24, -104]]} /><Bag x={432} y={452} />
          <Person x={308} y={534} s={1.72} hair="bun" arms={[[4, -70, 22, -66, 40, -72]]} />
        </Prop>
      </Room>
    </>
  );
}

function Money() {
  return (
    <>
      <Room back={<><R x={296} y={386} w={160} h={150} r={12} /><circle cx={376} cy={458} r={38} fill="none" stroke={C} strokeWidth={6} /><L d="M376 432V484M350 458H402" c={C} w={6} /><Cat x={410} y={386} s={1.5} eye={C} loaf /></>}>
        <Prop i={0} x={20} y={300} w={250} h={238}>
          <Person x={74} y={534} s={1.72} hair="cap" arms={[[4, -70, 24, -58, 44, -66], [2, -66, 20, -46, 44, -48]]} />
          <g transform="translate(126 366) rotate(-7)"><rect width={136} height={92} rx={11} fill={C} stroke={K} strokeWidth={5} /><R x={13} y={15} w={42} h={50} f={P} r={4} /><circle cx={34} cy={33} r={9} fill={K} /><path d="M18 65Q34 38 50 65Z" fill={K} /><path d="M68 24h54M68 40h40M68 56h48" stroke={K} strokeWidth={6} /></g>
          <Badge x={254} y={440} r={20} />
        </Prop>
        <Prop i={1} x={70} y={66} w={390} h={190}>
          <L d="M74 88Q265 118 456 88" w={6} />
          {[96, 222, 348].map((x, n) => <g key={x}><R x={x + 37} y={[88, 94, 88][n]} w={12} h={24} /><Sheet x={x} y={[106, 114, 106][n]} w={86} h={122} f={n === 2 ? P : C} /></g>)}
          <path d="M112 134h54M112 152h36M112 170h46M238 142h54M238 160h36" stroke={K} strokeWidth={6} /><Badge x={284} y={204} r={18} />
          <circle cx={391} cy={166} r={27} fill="none" stroke={K} strokeWidth={6} /><Tick x={390} y={166} s={1.15} />
        </Prop>
      </Room>
      <Room right back={<><Win x={270} y={54} /><Plant x={250} s={1.15} /></>}>
        <Prop i={2} x={24} y={60} w={226} h={216}>
          <R x={28} y={64} w={218} h={206} r={13} />
          {[44, 113, 182].map((x) => <g key={x}><R x={x} y={92} w={50} h={48} f={C} /><path d={`M${x - 5} 82h60l4 20h-68z`} fill={P} /><R x={x + 16} y={114} w={18} h={26} /><path d={`M${x + 25} 148v26`} stroke={C} strokeWidth={5} strokeDasharray="5 6" /><R x={x + 3} y={180} w={44} h={62} f={C} r={4} /><path d={`M${x + 11} 196h28M${x + 11} 208h18`} stroke={K} strokeWidth={4.5} /><R x={x + 11} y={220} w={28} h={11} f={P} /></g>)}
        </Prop>
        <Prop i={3} x={16} y={360} w={200} h={178}>
          <Desk x={20} y={452} w={186} />
          <path d="M44 398L56 366H150L138 398Z" fill={K2} /><R x={44} y={396} w={96} h={56} r={7} /><R x={82} y={412} w={22} h={14} f={C} r={3} />
          {[0, 1, 2, 3].map((n) => <rect key={n} x={152} y={438 - n * 12} width={38} height={12} rx={6} fill={P} stroke={K} strokeWidth={3.6} />)}
          <circle cx={106} cy={380} r={14} fill={P} stroke={K} strokeWidth={4} />
        </Prop>
        <Prop i={4} x={280} y={270} w={204} h={268}>
          <Desk x={322} y={424} w={160} />
          <Screen x={336} y={300} w={136} h={102}><g fill="none" stroke={P} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round"><path d="M376 350a28 28 0 0 1 48 -18M432 352a28 28 0 0 1 -48 18" /><path d="M426 312v22h-22M382 390v-22h22" /></g></Screen>
          <Person x={300} y={536} s={1.6} sit hair="phones" arms={[[4, -68, 20, -56, 30, -68]]} />
        </Prop>
      </Room>
    </>
  );
}

function Work() {
  return (
    <>
      <Room back={<><R x={300} y={150} w={150} h={10} r={3} /><g transform="translate(316 86)"><R x={0} y={18} w={74} h={46} r={4} /><path d="M0 14L70 -4L74 10L4 28Z" fill={K} /><path d="M14 11l10 11M34 5l10 11M54 0l10 11" stroke={C} strokeWidth={6} /></g><Cat x={424} y={150} s={1.4} eye={C} /></>}>
        <Prop i={0} x={36} y={56} w={236} h={212}>
          <R x={40} y={60} w={228} h={202} r={13} /><path d="M116 78V244M192 78V244" stroke={K2} strokeWidth={5} />
          {[[52, 80], [52, 136], [52, 192], [128, 80], [128, 136]].map(([x, y]) => <R key={`${x}${y}`} x={x} y={y} w={52} h={46} r={6} f={C} />)}
          <path d="M145 90l20 13l-20 13zM145 146l20 13l-20 13z" fill={K} /><path d="M61 94h32M61 106h20M61 150h32M61 162h20M61 206h32M61 218h20" stroke={K} strokeWidth={4.5} />
          {[80, 136, 192].map((y) => <g key={y}><R x={204} y={y} w={52} h={46} r={6} f={P} /><Tick x={229} y={y + 23} s={1.1} /></g>)}
        </Prop>
        <Prop i={1} x={30} y={300} w={440} h={238}>
          {[0, 1, 2, 3, 4, 5].map((n) => <rect key={n} x={62 + n * 64} y={304} width={54} height={30} rx={6} fill={n === 2 || n === 3 ? P : C2} stroke={K} strokeWidth={4.5} />)}
          <Person x={250} y={506} s={1.5} half hair="bun" top={P} arms={[[4, -70, 22, -56, 34, -78]]} />
          <R x={128} y={438} w={244} h={14} r={5} /><R x={238} y={450} w={24} h={78} /><R x={200} y={524} w={100} h={12} r={4} />
          <path d="M158 438l10 -34h44l-10 34zM342 438l-10 -34h-44l10 34z" fill={K2} />
          <Person x={92} y={536} s={1.6} sit hair="short" arms={[[4, -68, 22, -52, 38, -62]]} /><R x={62} y={476} w={58} h={12} r={4} /><R x={84} y={486} w={12} h={50} />
          <Person x={408} y={536} s={1.6} sit flip hair="curls" arms={[[4, -68, 22, -52, 38, -62]]} /><R x={380} y={476} w={58} h={12} r={4} /><R x={404} y={486} w={12} h={50} />
        </Prop>
      </Room>
      <Room right back={<L d="M368 0V66M330 104Q334 66 368 66Q402 66 406 104Z" w={6} />}>
        <Prop i={2} x={24} y={56} w={240} h={186}>
          <R x={28} y={60} w={230} h={176} r={8} /><R x={42} y={74} w={202} h={148} f={C} /><circle cx={204} cy={106} r={16} fill={P} />
          <path d="M42 168Q84 106 128 148Q170 104 244 158V222H42Z" fill={K2} /><path d="M42 184H244V222H42Z" fill={P} /><path d="M70 198h50M140 208h62" stroke={K} strokeWidth={5} strokeLinecap="round" />
          <g transform="translate(110 134) scale(1.1)"><path d="M0 32Q-24 4 -24 -10A24 24 0 0 1 24 -10Q24 4 0 32Z" fill={C} stroke={K} strokeWidth={4} /><circle cy={-10} r={8} fill={K} /></g>
        </Prop>
        <Prop i={3} x={18} y={286} w={236} h={252}>
          <R x={22} y={290} w={10} h={246} /><R x={240} y={290} w={10} h={246} />{[368, 450].map((y) => <R key={y} x={22} y={y} w={228} h={9} />)}
          <R x={46} y={322} w={72} h={46} r={6} /><circle cx={84} cy={345} r={15} fill={P} stroke={C} strokeWidth={4} /><R x={58} y={312} w={24} h={12} r={3} />
          <path d="M150 368V338L186 322V368Z" fill={K} /><path d="M186 322l22 -8v54h-22z" fill={P} /><Case x={44} y={398} w={92} h={52} c={P} line={K} /><Case x={150} y={408} w={74} h={42} />
          <circle cx={82} cy={502} r={31} fill={K} /><circle cx={82} cy={502} r={9} fill={C} /><Case x={132} y={476} w={98} h={60} c={K2} />
        </Prop>
        <Prop i={4} x={262} y={236} w={222} h={302}>
          <Person x={296} y={534} s={1.55} hair="cap" /><Person x={448} y={534} s={1.55} flip hair="long" /><Person x={372} y={534} s={1.72} hair="short" top={P} arms={[[4, -70, 20, -86, 22, -110]]} />
          <L d="M326 330V306H350M418 330V306H394" c={P} w={9} /><path d="M356 264h32l-16 24z" fill={P} stroke={K} strokeWidth={4.5} strokeLinejoin="round" />
        </Prop>
      </Room>
    </>
  );
}

function Building() {
  return (
    <>
      <Room back={<><Win x={54} y={56} /><circle cx={376} cy={124} r={48} fill={K} /><circle cx={376} cy={124} r={37} fill={C} /><L d="M376 124V98M376 124L396 134" w={7} /></>}>
        <Prop i={0} x={18} y={300} w={240} h={238}>
          <Desk x={22} y={450} w={190} />
          <R x={52} y={372} w={100} h={70} r={8} /><path d="M66 386h72v42h-72z" fill={P} /><L d="M112 386l-14 16l12 8l-10 18" w={5} /><R x={40} y={440} w={126} h={11} r={4} />
          <L d="M76 356q-9 -10 1 -20t1 -22M104 356q-9 -10 1 -20" c={K2} w={5} />
          <Person x={226} y={534} s={1.72} flip hair="cap" top={P} arms={[[4, -70, 22, -56, 38, -60]]} /><L d="M160 430L146 414" w={8} />
        </Prop>
        <Prop i={1} x={268} y={286} w={210} h={252}>
          <Person x={306} y={534} s={1.72} hair="long" arms={[[4, -70, 24, -58, 44, -70], [-4, -70, -14, -52, -12, -38]]} /><Bag x={266} y={470} />
          <L d="M408 530H458M433 530V420" w={9} /><g transform="rotate(-8 432 366)"><R x={390} y={306} w={88} h={112} r={11} /><R x={399} y={316} w={70} h={92} f={P} r={4} /><circle cx={434} cy={346} r={13} fill={K} /><path d="M408 392Q434 352 460 392Z" fill={K} /></g>
        </Prop>
      </Room>
      <Room right back={<Plant x={452} s={1.1} />}>
        <Prop i={2} x={34} y={0} w={256} h={204}>
          <L d="M94 0V56M230 0V56" w={7} /><R x={40} y={52} w={244} h={146} r={14} /><path d="M54 66H270V184H54Z" fill={P} />
          <path d="M92 108h34l54 -28v92l-54 -28h-34q-12 0 -12 -18t12 -18z" fill={K} /><path d="M102 144h22l8 30h-22z" fill={K} /><L d="M200 104q14 22 0 44M220 90q24 36 0 72" w={8} />
        </Prop>
        <Prop i={3} x={14} y={244} w={250} h={294}>
          <path d="M34 250h92q16 0 16 16v36q0 16 -16 16H94l-18 22v-22H34q-16 0 -16 -16v-36q0 -16 16 -16z" fill={P} stroke={K} strokeWidth={4.5} /><path d="M42 274h74M42 294h46" stroke={K} strokeWidth={6} strokeLinecap="round" />
          <path d="M172 280h70q14 0 14 14v26q0 14 -14 14h-18l-16 18v-18h-36q-14 0 -14 -14v-26q0 -14 14 -14z" fill={K} /><path d="M186 307h.1M207 307h.1M228 307h.1" stroke={C} strokeWidth={9} strokeLinecap="round" />
          <Person x={72} y={534} s={1.66} hair="curls" arms={[[4, -70, 20, -56, 32, -76]]} /><Person x={206} y={534} s={1.66} flip hair="bun" arms={[[4, -70, 20, -56, 32, -76]]} />
        </Prop>
        <Prop i={4} x={276} y={262} w={208} h={276}>
          <Desk x={284} y={440} w={148} />
          <Screen x={280} y={304} w={156} h={114}>{[26, 48, 36, 62, 14, 54, 40].map((h, n) => <R key={n} x={295 + n * 18.5} y={402 - h} w={12} h={h} f={P} r={3} />)}</Screen>
          <Cat x={350} y={304} s={1.4} />
        </Prop>
      </Room>
    </>
  );
}

export const ROOMS = [People, Money, Work, Building];
