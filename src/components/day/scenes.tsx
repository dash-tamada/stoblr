import type { ReactNode } from "react";
import { FACE } from "@/brand/geometry";
import { B, C, C2, Case, Cat, EYE, G, K, K2, L, Lamp, Person, R, SHEET, Tree, V } from "./kit";
import css from "./Day.module.css";

/*
 * Light always comes from the upper right, where the eye hangs: right-hand
 * faces are the lit tone (K2 on ink), left-hand walls the shadow tone (C2 on cream).
 */

export function Van({ className }: { className?: string }) {
  return (
    <g className={className}>
      {/* roof rack with the light kit on it */}
      <L d="M22 14H132M34 14v10M120 14v10" w={5} />
      <L d="M30 6H124M44 -1H112" w={6} />
      <path d="M8 92V40Q8 24 26 24H146Q168 24 180 44L192 64Q212 68 212 84V92Z" fill={V} />
      <path d="M8 92V74H212V92Z" fill={K} opacity={0.22} />
      <path d="M144 34H146Q162 34 171 50L178 64H144Z" fill={K} />
      <path d="M158 36L176 62" stroke={C} strokeWidth={3} />
      <path d="M96 34h38v30h-38z" fill={K} />
      <circle cx={114} cy={53} r={9} fill={C} /><path d="M100 64Q114 52 130 64Z" fill={C} />
      <L d="M88 32V88M138 34V88" w={2.5} />
      {/* the mark, small, on the side */}
      <g transform="translate(24 40) scale(.16)" fill={K}><path d={FACE.head} /><path d={FACE.earLeft} /><path d={FACE.earRight} /><rect x={76} y={29} width={174} height={70} rx={35} fill={V} /><path d={EYE.d} transform="translate(93 33)" /><path d={EYE.d} transform="translate(180 33)" /><rect x={42} y={168} width={208} height={16} fill={V} /><rect x={76} y={29} width={174} height={28} fill={V} /></g>
      <R x={204} y={72} w={9} h={8} f={C} r={2} />
      {[52, 170].map((x) => (
        <g key={x} transform={`translate(${x} 92)`}>
          <circle r={19} fill={K} />
          <g data-wheel><circle r={9} fill={C} /><path d="M-9 0H9M0 -9V9" stroke={K} strokeWidth={3} /></g>
        </g>
      ))}
    </g>
  );
}

/* ---------- 0. before anyone is up: the tea stall ---------- */
function Dawn() {
  return (
    <>
      <L d="M566 112Q740 170 1010 172M566 126Q740 190 1010 190M-1600 150Q-300 206 556 112M-1600 170Q-300 232 556 126" w={2.5} />
      <R x={556} y={94} w={10} h={306} /><R x={527} y={108} w={68} h={8} /><R x={535} y={122} w={52} h={6} />
      {[322, 346, 402].map((x, i) => <path key={x} d={`M${x} ${[141, 138, 132][i]}q-9 -3 -12 -12q12 -1 16 5q5 -4 8 2z`} fill={K} />)}
      <g transform="translate(-150 0)">
      {/* stall */}
      <R x={392} y={214} w={9} h={186} /><R x={640} y={214} w={9} h={186} />
      <R x={398} y={306} w={246} h={94} /><R x={614} y={306} w={30} h={94} f={K2} />
      <R x={384} y={292} w={276} h={15} r={3} />
      <path d="M414 324h50v58h-50zM476 324h50v58h-50zM538 324h50v58h-50z" fill="none" stroke={C} strokeWidth={2.5} />
      <path d="M372 178H668L684 236H356Z" fill={K} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${409 + i * 74} 178h37l${-2 + i * 3} 58h-41z`} fill={C} />)}
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${356 + i * 41} 235a20.5 13 0 0 0 41 0z`} fill={i % 2 ? C : K} />)}
      <path d="M372 178H668L684 236M356 236L372 178" fill="none" stroke={K} strokeWidth={4} />
      <Cat x={606} y={178} loaf eye={C} />
      {/* kettle, glasses, buns on a string */}
      <path d="M428 292Q420 252 452 250Q484 252 476 292ZM474 268L500 254L496 266L478 284Z" fill={K} /><L d="M432 256Q452 226 472 256" w={5} />
      <L d="M500 246q-8 -10 2 -20t2 -22M516 250q-7 -9 1 -17t1 -18" c={K2} w={3.5} className={css.steam} />
      {[548, 566, 584].map((x) => <g key={x}><path d={`M${x} 270h12l-2 22h-8z`} fill={C} stroke={K} strokeWidth={2.5} /><path d={`M${x + 1.5} 278h9l-1.4 12h-6z`} fill={K} /></g>)}
      <Person x={524} y={330} half hair="cap" top={K} arms={[[-6, -70, -34, -52, -58, -66], [8, -70, 26, -50, 40, -44]]} />
      <L d="M620 236v14" w={2.5} /><path d="M612 250q8 -6 16 0l-3 22q-5 6 -10 0z" fill={K2} />
      {/* first customer, first paper */}
      <R x={204} y={366} w={126} h={9} /><R x={216} y={372} w={8} h={28} /><R x={310} y={372} w={8} h={28} />
      <Person x={262} y={406} sit hair="curls" top={K} leg={K} arms={[[4, -68, 18, -48, 32, -56]]} />
      <path d="M284 322l34 -8v44l-34 8z" fill={C} stroke={K} strokeWidth={3} /><path d="M290 334l22 -5M290 343l22 -5M290 352l14 -3" stroke={K} strokeWidth={2.5} />
      <R x={226} y={352} w={12} h={14} f={C} /><path d="M226 352h12l-2 14h-8z" fill="none" stroke={K} strokeWidth={2.5} />
      {/* bicycle with the rest of the papers */}
      <g transform="translate(76 400)">
        <circle cx={0} cy={-25} r={23} fill="none" stroke={K} strokeWidth={4.5} /><circle cx={84} cy={-25} r={23} fill="none" stroke={K} strokeWidth={4.5} />
        <L d="M0 -25L26 -62H66L84 -25M26 -62L42 -25H0M42 -25L66 -62M62 -74H78M26 -62V-70M18 -71H36" w={4.5} />
        <path d="M-14 -72H20V-52H-14Z" fill={C} stroke={K} strokeWidth={3} /><path d="M-14 -62H20" stroke={K} strokeWidth={3} />
      </g>
      </g>
      <Lamp x={-130} on h={286} />
    </>
  );
}

/* ---------- 1. the equipment store ---------- */
function Store({ withVan }: { withVan?: boolean }) {
  return (
    <>
      <g transform="translate(-90 0)">
      <path d="M96 118H520V400H96Z" fill={K} /><R x={492} y={118} w={42} h={282} f={K2} />
      <R x={84} y={104} w={460} h={16} />
      <R x={150} y={64} w={74} h={42} /><path d="M146 64h82l-10 -14h-62z" fill={K} /><R x={206} y={64} w={18} h={42} f={K2} />
      <L d="M330 104V56M314 70H346M318 60H342" w={3.5} />
      {/* sign: a lamp head */}
      <circle cx={446} cy={174} r={27} fill={C} /><path d="M432 162h18l12 -8v40l-12 -8h-18z" fill={K} /><L d="M441 186v12" w={4} />
      {/* open shutter, shelves inside */}
      <R x={128} y={178} w={274} h={222} f={C} /><path d="M128 178H176V400H128Z" fill={C2} />
      {[0, 1, 2].map((i) => <R key={i} x={128} y={178 + i * 11} w={274} h={7} f={K2} />)}
      <R x={188} y={266} w={122} h={6} /><R x={188} y={330} w={122} h={6} />
      <Case x={194} y={236} w={48} h={30} /><Case x={248} y={228} w={56} h={38} c={V} line={K} />
      <Case x={192} y={296} w={64} h={34} /><circle cx={282} cy={314} r={15} fill="none" stroke={K} strokeWidth={7} />
      <Case x={196} y={360} w={104} h={40} />
      <L d="M352 400L362 250L374 400M362 250V228M340 400h0" w={5} /><path d="M340 196h46l8 34h-62z" fill={K} /><path d="M346 202h34l5 22h-44z" fill={C} />
      <Cat x={222} y={236} eye={C} c={K} s={0.9} />
      {/* wall lamp, tap, crates */}
      <g transform="translate(-506 0)"><R x={538} y={352} w={64} h={48} f={K} r={4} /><path d="M544 366h52M544 382h52" stroke={C} strokeWidth={2.5} /><Case x={546} y={318} w={46} h={34} c={K2} /></g>
      {/* two people loading; the clipboard has a tick */}
      <Person x={572} stride={12} hair="cap" top={K} arms={[[4, -70, 22, -52, 42, -50]]} className={css.sway} /><Case x={600} y={330} w={50} h={34} c={V} line={K} />
      <Person x={716} flip hair="bun" top={V} arms={[[4, -70, 20, -54, 34, -64]]} />
      <g transform="translate(658 312) rotate(-8)"><R x={0} y={0} w={28} h={36} f={C} r={3} /><rect x={0} y={0} width={28} height={36} rx={3} fill="none" stroke={K} strokeWidth={3} /><L d="M7 18l5 6l9 -12" c={K} w={4} /></g>
      </g>
      {withVan && <g transform="translate(660 289)"><Van /></g>}
    </>
  );
}

/* ---------- 2. the front door ---------- */
const PANES = [0, 1, 2, 3, 4];
function FrontDoor() {
  return (
    <>
      <R x={232} y={34} w={440} h={366} /><R x={640} y={34} w={46} h={366} f={K2} />
      <R x={220} y={22} w={478} h={14} />
      <R x={292} y={-24} w={82} h={34} r={5} /><L d="M304 10v14M362 10v14M300 -6H366" w={5} /><path d="M300 -8h66" stroke={C} strokeWidth={2.5} />
      <L d="M600 22V-38M584 -18H616M590 -30H610" w={3.5} />
      {[0, 1, 2].map((r) => PANES.map((c) => {
        const x = 258 + c * 76, y = 62 + r * 70, k = r * 5 + c;
        return (
          <g key={k}>
            <R x={x} y={y} w={56} h={46} f={C} /><path d={`M${x} ${y}h14v46h-14z`} fill={C2} />
            {k === 1 && <path d={`M${x} ${y}h56v26h-56z`} fill={C2} />}
            {k === 3 && <><path d={`M${x + 16} ${y + 46}q0 -22 12 -22t12 22z`} fill={K} /><circle cx={x + 28} cy={y + 17} r={7} fill={K} /></>}
            {k === 5 && <><path d={`M${x + 30} ${y + 46}v-12`} stroke={K} strokeWidth={3} /><path d={`M${x + 30} ${y + 36}q-16 -2 -14 -18q14 2 14 18q0 -18 14 -22q2 18 -14 22z`} fill={K} /></>}
            {k === 7 && <path d={`M${x} ${y + 12}h56M${x} ${y + 22}h56M${x} ${y + 32}h56`} stroke={K} strokeWidth={3} />}
            {k === 9 && <><R x={x + 22} y={y + 16} w={26} h={18} /><path d={`M${x + 35} ${y + 34}v12`} stroke={K} strokeWidth={4} /></>}
            {k === 11 && <Cat x={x + 30} y={y + 46} eye={C} />}
            {k === 13 && <path d={`M${x} ${y}h56l-20 30h-36z`} fill={C2} />}
          </g>
        );
      }))}
      {/* entrance */}
      <R x={300} y={286} w={216} h={12} f={C} /><path d="M300 298h216l-12 8h-192z" fill={C2} />
      <R x={330} y={306} w={156} h={94} f={C} /><R x={330} y={306} w={72} h={94} f={V} /><R x={412} y={306} w={74} h={94} f={V} />
      <path d="M338 314h20v86h-20zM420 314h20v86h-20z" fill={C} opacity={0.35} /><L d="M394 346v20M420 346v20" w={5} />
      <R x={546} y={300} w={64} h={52} f={C} /><path d="M546 300h16v52h-16z" fill={C2} /><path d="M562 352q0 -20 17 -20t17 20z" fill={V} /><circle cx={579} cy={322} r={9} fill={K} />
      {/* the circle DASH checks a clock-in against */}
      <L d="M34 400A376 376 0 0 1 786 400" c={V} w={7} dash="2 17" className={css.ring} />
      <g transform="translate(408 246)"><path d="M0 32Q-24 4 -24 -10A24 24 0 0 1 24 -10Q24 4 0 32Z" fill={V} /><circle cy={-10} r={9} fill={K} /></g>
      {/* arriving */}
      <Person x={176} stride={11} hair="long" top={V} arms={[[4, -70, 18, -52, 34, -62]]} /><Phone x={212} y={322} />
      <Person x={104} stride={9} hair="cap" top={K} arms={[[4, -70, 18, -52, 32, -60], [-4, -70, -14, -52, -10, -36]]} /><Phone x={138} y={324} /><R x={82} y={364} w={26} h={20} r={3} />
      <Person x={-8} stride={19} hair="curls" top={K} arms={[[4, -70, 24, -66, 34, -84], [-6, -70, -26, -58, -38, -70]]} className={css.run} />
      <path d="M20 306h12l-2 15h-8z" fill={K} />
      {/* scooters */}
      <Scooter x={722} /><Scooter x={812} c={K2} />
      <Tree x={-84} s={0.95} />
    </>
  );
}
function Phone({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}><rect width={17} height={28} rx={4} fill={C} stroke={K} strokeWidth={3} /><L d="M4.500 14l3 4l5 -8" c={K} w={2.6} /></g>;
}
function Scooter({ x, c = K }: { x: number; c?: string }) {
  return (
    <g transform={`translate(${x} 400)`}>
      <circle cx={12} cy={-13} r={13} fill={c} /><circle cx={76} cy={-13} r={13} fill={c} /><circle cx={12} cy={-13} r={5} fill={C} /><circle cx={76} cy={-13} r={5} fill={C} />
      <path d="M0 -26Q2 -44 20 -44H44Q48 -24 60 -22L68 -62H76L78 -22Q60 -8 40 -14H26Q24 -28 0 -26Z" fill={c} /><path d="M2 -52Q22 -56 42 -50V-44H2Z" fill={c} /><L d="M64 -72L76 -66" c={c} w={6} />
    </g>
  );
}

/* ---------- 3. the shoot at the lake ---------- */
function Lake({ withVan }: { withVan?: boolean }) {
  return (
    <>
      {/* far shore, water */}
      <path d="M-150 330Q-60 262 90 268Q190 214 330 262Q470 236 560 268Q700 206 850 262Q960 262 1080 330Z" fill={C} />
      <path d="M-150 330Q-60 262 90 268Q190 214 214 232Q180 280 210 330Z" fill={C2} /><path d="M560 268Q700 206 742 224Q690 276 730 330Z" fill={C2} />
      <R x={-150} y={328} w={1240} h={72} f={C} />
      <path d="M-150 328H1090" stroke={K} strokeWidth={5} />
      {[60, 120, 610, 650, 676].map((x, i) => <path key={x} d={`M${x - 16} 328q-2 -${26 + (i % 3) * 9} 16 -${28 + (i % 3) * 9}q18 2 16 ${28 + (i % 3) * 9}z`} fill={K} />)}
      <path d="M560 344h180M600 356h240M540 368h130M770 344h120M690 380h150M-90 352h120M40 368h110M260 346h90" stroke={B} strokeWidth={6} strokeLinecap="round" className={css.ripple} />
      {/* boat */}
      <g transform="translate(503 124) scale(.63)"><g className={css.bob}><path d="M96 338H222Q214 362 190 362H124Q104 362 96 338Z" fill={K} /><path d="M100 344H218" stroke={C} strokeWidth={3} /><L d="M176 338V268" w={5} /><path d="M182 272Q222 296 218 330H182Z" fill={K2} /><Cat x={142} y={338} eye={C} /></g></g>
      {/* near bank, boulders */}
      <path d="M-150 402V392Q-20 380 60 390H560V402Z" fill={K} />
      <path d="M-196 400Q-204 362 -150 356Q-96 346 -58 360Q-28 372 -30 400Z" fill={K} /><path d="M-84 353Q-24 362 -30 400H-64Q-58 370 -84 353Z" fill={K2} /><g transform="translate(0 6)"><path d="M-178 350Q-188 318 -146 312Q-96 304 -72 322Q-60 344 -84 348Q-130 342 -178 350Z" fill={K} /><path d="M-104 310Q-58 316 -68 338Q-74 348 -84 348Q-82 324 -104 310Z" fill={K2} /><path transform="translate(0 7)" d="M-160 306Q-158 282 -128 282Q-104 284 -108 303Q-134 300 -160 306Z" fill={K} /></g>
      {/* jetty with the actor on it */}
      <path d="M440 372H812V386H440Z" fill={K} /><path d="M470 372h2M520 372h2M570 372h2M620 372h2M670 372h2M720 372h2M770 372h2" stroke={B} strokeWidth={3} />
      <R x={500} y={386} w={9} h={20} /><R x={610} y={386} w={9} h={20} /><R x={720} y={386} w={9} h={20} /><R x={790} y={386} w={9} h={20} />
      <g transform="translate(700 0)">
        <L d="M18 300V214" w={4} /><path d="M-40 222Q-34 176 20 174Q74 176 78 222Q60 208 48 222Q34 208 20 222Q6 208 -8 222Q-22 208 -40 222Z" fill={K} /><path d="M20 174Q74 176 78 222Q60 208 48 222Q50 190 20 174Z" fill={K2} />
        <Person x={0} y={372} hair="long" top={B} skin={K} leg={K} arms={[[6, -70, 18, -62, 18, -76]]} /><path d="M-15 334H16L26 354H-24Z" fill={B} /><path d="M-24 354H26" stroke={K} strokeWidth={3} />
      </g>
      {/* two cameras on her, one boom over her */}
      <CameraRig x={262} /><Person x={222} hair="cap" top={K} arms={[[6, -70, 20, -66, 34, -72]]} />
      <CameraRig x={420} /><Person x={380} hair="bun" top={K} arms={[[6, -70, 20, -66, 34, -72]]} />
      <Person x={520} y={372} hair="phones" hairC={K} top={K} arms={[[4, -72, 16, -96, 4, -114], [4, -72, 24, -98, 26, -126]]} />
      <L d="M496 273L648 190" w={5} /><path transform="translate(-1 22)" d="M640 164q22 -16 30 -4q4 12 -22 20z" fill={K} />
      {/* the monitor cart: the wide shot, and the upright frame a reel will be cut from */}
      <g transform="translate(58 214)">
        <L d="M26 176L36 84M126 176L116 84M20 140H132" w={5} /><circle cx={26} cy={178} r={8} fill={K} /><circle cx={126} cy={178} r={8} fill={K} />
        <R x={0} y={0} w={152} h={90} r={9} /><svg x={8} y={8} width={136} height={74}>
          <R x={0} y={0} w={136} h={74} f={C} /><path d="M0 52V40Q18 26 40 36Q62 22 86 36Q112 24 136 38V52Z" fill={C2} /><R x={0} y={52} w={136} h={22} /><path d="M14 60h26M52 66h30M104 61h22" stroke={B} strokeWidth={3} strokeLinecap="round" />
          <path d="M20 50h32q-2 7 -8 7h-16q-6 0 -8 -7zM38 49V24q14 8 12 22z" fill={K} />
          <path d="M80 26Q82 9 98 8Q114 9 116 26Q110 21 104 26Q98 21 92 26Q86 21 80 26Z" fill={K} /><L d="M103 50V20" w={2} /><Person x={96} y={56} s={0.36} hair="long" top={B} arms={[[6, -70, 18, -62, 18, -76]]} />
          <g data-frame><rect x={78} y={3} width={39} height={68} rx={4} fill="none" stroke={B} strokeWidth={5} /></g>
        </svg>
      </g>
      {/* kite */}
      <g className={css.kite}><path d="M856 60L884 20L912 66L880 106Z" fill={K} /><path d="M884 20L912 66L880 106Z" fill={K2} /><path d="M856 60L912 66M884 20L880 106" stroke={B} strokeWidth={3} /><L d="M880 106q-14 12 -4 24t-6 24" w={3.5} /></g>
      <L d="M880 106Q884 250 912 330" w={2} /><Person x={918} y={400} s={0.72} flip hair="curls" top={K} arms={[[4, -72, 14, -86, 10, -100]]} />
      {withVan && <g transform="translate(770 289)"><Van /></g>}
    </>
  );
}
function CameraRig({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <L d="M14 330L-4 398M14 330L16 398M14 330L36 398" w={5} />
      <R x={-6} y={304} w={40} h={26} r={4} /><path d="M34 310h14l10 -6v26l-10 -6h-14z" fill={K} /><circle cx={2} cy={299} r={10} fill={K} /><circle cx={23} cy={297} r={12} fill={K} /><circle cx={23} cy={297} r={4} fill={B} /><circle cx={2} cy={299} r={3.4} fill={B} />
    </g>
  );
}

/* ---------- rooms ---------- */
function Room({ x, y, w, wall = C, shade = C2, children, frame = K, lit = K2 }: { x: number; y: number; w: number; wall?: string; shade?: string; frame?: string; lit?: string; children?: ReactNode }) {
  const h = 400 - y;
  return (
    <>
      <path d={`M${x} 400V${y}H${x + w - 46}Q${x + w} ${y} ${x + w} ${y + 46}V400Z`} fill={frame} />
      <path d={`M${x + w - 46} ${y}Q${x + w} ${y} ${x + w} ${y + 46}V400H${x + w - 16}V${y + 52}Q${x + w - 16} ${y + 16} ${x + w - 52} ${y + 16}V${y}Z`} fill={lit} />
      <path d={`M${x + 16} ${400 - 10}V${y + 16}H${x + w - 52}Q${x + w - 16} ${y + 16} ${x + w - 16} ${y + 52}V390Z`} fill={wall} />
      <path d={`M${x + 16} 390V${y + 16}H${x + 70}V${y + h - 44}Z`} fill={shade} />
    </>
  );
}

/* ---------- 4. lunch ---------- */
function Lunch() {
  return (
    <>
      <Room x={96} y={76} w={556} />
      {/* window with someone's plants, clock at ten past one, notes */}
      <R x={196} y={120} w={118} h={108} /><R x={204} y={128} w={48} h={92} f={G} /><R x={258} y={128} w={48} h={92} f={G} />
      <path d="M214 220h28l-4 -20h-20zM228 202q-14 -4 -14 -22q14 4 14 22q0 -22 13 -28q4 22 -13 28z" fill={K} />
      <circle cx={574} cy={150} r={27} fill={K} /><circle cx={574} cy={150} r={20} fill={C} /><L d="M574 150L583 143M574 150L588 157" w={4} />
      <R x={344} y={126} w={26} h={26} f={G} /><R x={378} y={132} w={26} h={26} f={C2} /><R x={350} y={160} w={26} h={26} f={C2} /><path d="M349 134h16M349 141h10M383 140h16M355 168h16M355 175h12" stroke={K} strokeWidth={2.4} />
      {/* desk */}
      <R x={318} y={302} w={288} h={13} /><R x={330} y={314} w={10} h={78} /><R x={510} y={314} w={84} h={78} /><path d="M520 340h64M520 366h64" stroke={C} strokeWidth={3} /><R x={545} y={328} w={14} h={5} f={C} /><R x={545} y={353} w={14} h={5} f={C} />
      {/* monitor: the robot is half asleep on it */}
      <R x={404} y={196} w={150} h={92} r={8} /><path d="M546 196Q554 196 554 204V280Q554 288 546 288Z" fill={K2} /><R x={470} y={286} w={18} h={16} /><R x={452} y={297} w={54} h={6} />
      <g className={css.doze}><path d="M430 248H462Q462 262 446 262Q430 262 430 248ZM492 248H524Q524 262 508 262Q492 262 492 248Z" fill={G} /></g>
      <R x={372} y={294} w={62} h={8} f={K2} r={2} /><path d="M572 276h20v26h-20z" fill={G} /><L d="M592 282q10 0 9 7t-9 7" c={G} w={4} /><L d="M578 268q-5 -6 1 -12t1 -12M588 268q-5 -6 1 -12" w={3} className={css.steam} />
      {/* the chair is not empty */}
      <L d="M246 392H306M276 392V356" w={7} /><circle cx={248} cy={393} r={6} fill={K} /><circle cx={304} cy={393} r={6} fill={K} /><R x={238} y={342} w={80} h={14} r={6} /><path d="M232 262Q230 252 242 252Q254 252 254 262L252 346H240Z" fill={K} />
      <path d="M224 264Q244 246 262 266L268 322Q246 332 222 322Z" fill={C2} stroke={K} strokeWidth={3} /><L d="M262 280L272 312" w={3} />
      <Cat x={286} y={343} loaf eye={C} />
      <path d="M124 390v-34h40v34z" fill={K} /><path d="M144 356q-30 -12 -26 -54q24 14 26 54q-4 -52 22 -66q12 44 -22 66q6 -36 38 -36q-6 32 -38 36z" fill={K} />
      {/* where everyone actually is */}
      <L d="M806 398V196" w={7} /><path d="M690 214Q700 152 806 148Q912 152 922 214Q894 200 864 214Q836 200 806 214Q776 200 748 214Q718 200 690 214Z" fill={K} /><path d="M806 148Q912 152 922 214Q894 200 864 214Q862 166 806 148Z" fill={K2} />
      <R x={738} y={334} w={136} h={10} r={4} /><R x={772} y={342} w={8} h={56} /><R x={832} y={342} w={8} h={56} />
      <path d="M786 312h22v22h-22zM786 306h22v4h-22z" fill={C} stroke={K} strokeWidth={2.6} /><path d="M820 324h30l-4 10h-22z" fill={C} stroke={K} strokeWidth={2.6} />
      <Person x={716} y={402} sit hair="bun" top={C} arms={[[4, -68, 22, -58, 38, -72]]} /><R x={700} y={364} w={34} h={8} /><R x={712} y={370} w={8} h={28} />
      <Person x={898} y={402} sit flip hair="cap" top={C2} arms={[[4, -68, 20, -52, 36, -58]]} /><R x={880} y={364} w={34} h={8} /><R x={892} y={370} w={8} h={28} />
    </>
  );
}

/* ---------- 5. reception ---------- */
function Reception() {
  return (
    <>
      <Room x={96} y={56} w={744} />
      {/* street door */}
      <R x={112} y={160} w={92} h={230} /><R x={122} y={170} w={74} h={220} f={V} /><path d="M132 180h16v210h-16z" fill={C} opacity={0.4} /><L d="M184 270v34" w={6} />
      {/* portrait of the boss */}
      <R x={436} y={112} w={124} h={100} r={4} /><g transform="translate(449 122) scale(.3)" fill={C}><path d={FACE.head} /><path d={FACE.earLeft} /><path d={FACE.earRight} /><g fill={K}><rect x={FACE.visor.x} y={FACE.visor.y} width={FACE.visor.w} height={FACE.visor.h} rx={FACE.visor.r} /><rect x={240} y={83} width={44} height={16} /><rect x={42} y={168} width={208} height={16} /></g><path d="M93 57H146Q146 86 120 86Q93 86 93 57ZM180 57H233Q233 86 207 86Q180 86 180 57Z" /></g>
      {[330, 640, 720].map((x) => <g key={x}><L d={`M${x} 72V104`} w={3} /><path d={`M${x - 20} 122Q${x - 18} 102 ${x} 102Q${x + 18} 102 ${x + 20} 122Z`} fill={K} /></g>)}
      {/* visitor at the tablet */}
      <Person x={286} stride={6} hair="long" top={K} arms={[[4, -70, 24, -58, 48, -70], [-4, -70, -16, -52, -14, -38]]} />
      <g transform="translate(252 352)"><path d="M0 0h40l-3 -10h-34z" fill={K} /><R x={0} y={0} w={40} h={26} r={3} f={K2} /></g>
      <L d="M366 390H410M388 390V318" w={7} /><g transform="rotate(-9 388 286)"><R x={352} y={238} w={72} h={88} r={9} /><R x={359} y={246} w={58} h={72} r={3} f={V} /><circle cx={388} cy={270} r={10} fill={K} /><path d="M368 302Q388 274 408 302Z" fill={K} /><path d="M365 262v-9h9M411 262v-9h-9M365 294v9h9M411 294v9h-9" fill="none" stroke={C} strokeWidth={3} /></g>
      {/* desk, and the host's phone buzzing */}
      <Person x={648} y={360} half hair="bun" top={V} flip arms={[[4, -70, 24, -72, 36, -92], [-6, -70, -22, -52, -34, -44]]} />
      <path d="M546 312H748Q762 312 762 326V390H560Q546 390 546 376Z" fill={K} /><path d="M736 312H748Q762 312 762 326V390H736Z" fill={K2} /><R x={538} y={302} w={232} h={12} r={4} />
      <path d="M572 340h44v10h-44zM572 358h70v6h-70z" fill={C} />
      <R x={690} y={262} w={50} h={36} r={4} /><R x={710} y={296} w={10} h={8} /><path d="M566 302v-18h16v18z" fill={C2} stroke={K} strokeWidth={2.6} /><path d="M574 284q-14 -8 -11 -26q12 6 11 26q0 -24 12 -30q4 20 -12 30z" fill={K} />
      {/* waiting */}
      <Cat x={792} y={390} eye={C} />
      <Person x={474} stride={13} flip hair="curls" top={V} arms={[[4, -70, 22, -62, 34, -78]]} /><g className={css.buzz}><Phone x={428} y={306} /></g>
      <Tree x={912} s={0.86} />
    </>
  );
}

/* ---------- 6. the edit ---------- */
/** The whole episode as a strip, the reels under it, and where along the strip each one is cut from. */
export const STRIP = { w: 300, h: 34 }, CARD = { w: 52, h: 92.4, pitch: 62, y: 42 };
export const CUTS_AT = [0.1, 0.27, 0.45, 0.61, 0.78];
const REELS: ReactNode[] = [
  <><path d="M8 24Q10 8 26 7Q42 8 44 24Q38 19 32 24Q26 19 20 24Q14 19 8 24Z" fill={K} /><L d="M31 54V20" w={2} /><Person x={24} y={63} s={0.4} hair="long" top={C} arms={[[6, -70, 18, -62, 18, -76]]} /></>,
  <><path d="M6 54H46Q43 66 34 66H18Q9 66 6 54ZM28 52V14q18 14 15 34z" fill={K} /><Cat x={16} y={54} s={0.5} eye={C} /></>,
  <Cat x={24} y={62} s={1.25} eye={C} />,
  <><path d="M26 6L36 18L44 32L30 40L18 26Z" fill={C} /><path d="M26 6L30 40M18 26L36 18" stroke={K} strokeWidth={2} /><L d="M30 40Q34 50 22 48" w={2} /><Person x={16} y={64} s={0.3} hair="curls" arms={[[4, -72, 14, -86, 18, -52]]} /></>,
  <Person x={24} y={68} s={0.56} hair="cap" top={C} arms={[[6, -70, 20, -58, 30, -74]]} />,
];
function Edit() {
  return (
    <>
      <R x={132} y={56} w={672} h={344} f={K2} r={10} />
      <Room x={150} y={74} w={636} wall={B} shade="#17a9cf" frame={K} lit={K} />
      {/* the big screen: the whole episode on top, five reels out of it */}
      <R x={398} y={112} w={336} h={176} r={12} /><L d="M566 288V312" w={12} />
      <g transform="translate(416 126)">
        <R x={0} y={0} w={STRIP.w} h={STRIP.h} f="#17a9cf" r={5} /><path d="M0 24Q30 14 60 22T120 20T180 23T240 19T300 22V29Q300 34 295 34H5Q0 34 0 29Z" fill={K2} />
        {Array.from({ length: 9 }, (_, i) => <R key={i} x={(i + 1) * 30 - 1} y={0} w={2} h={STRIP.h} />)}
        {CUTS_AT.map((f) => <rect key={f} x={f * STRIP.w - 9.5} y={1.5} width={19} height={STRIP.h - 3} rx={3} fill={B} stroke={C} strokeWidth={3} />)}
        <path d={`M${STRIP.w} -7V${STRIP.h + 5}`} stroke={C} strokeWidth={4} strokeLinecap="round" data-scan />
        {REELS.map((art, i) => (
          <g key={i} data-cut transform={`translate(${i * CARD.pitch} ${CARD.y})`}>
            <R x={0} y={0} w={CARD.w} h={CARD.h} f={i % 2 ? "#17a9cf" : B} r={6} />{art}<path d="M0 62H52V86.4Q52 92.4 46 92.4H6Q0 92.4 0 86.4Z" fill={K2} />
            <R x={8} y={69} w={36} h={6} f={C} r={3} /><R x={13} y={79} w={26} h={6} f={C} r={3} />
          </g>
        ))}
        <g fill={C} fontSize={16} fontWeight={600} textAnchor="middle" className={css.said}>{["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => <text key={d} x={i * CARD.pitch + 26} y={153}>{d}</text>)}</g>
      </g>
      {/* desk and the person still here */}
      <R x={338} y={310} w={432} h={13} /><R x={352} y={322} w={10} h={70} /><R x={736} y={322} w={10} h={70} />
      <path d="M740 258h26v52h-26z" fill={K} /><circle cx={753} cy={293} r={8} fill={B} /><circle cx={753} cy={272} r={4.5} fill={B} />
      <R x={446} y={302} w={74} h={8} r={2} />
      <Cat x={640} y={390} eye={B} />
      <Person x={352} y={392} s={1.16} sit hair="phones" top={K} arms={[[4, -68, 34, -52, 74, -72]]} />
      <path d="M322 262Q314 258 314 270L322 352H372V342H334Z" fill={K} /><L d="M344 352V388M318 390H372" w={7} />
      <R x={208} y={128} w={78} h={96} r={3} /><path d="M218 138h58v30h-58zM218 176h26v38h-26zM250 176h26v38h-26z" fill={B} /><circle cx={247} cy={153} r={9} fill={K} />
      <path d="M206 390v-26h46v26zM212 364v-20h34v20z" fill={K} /><path d="M214 372h30M220 352h18" stroke={B} strokeWidth={3} />
      <Lamp x={862} on h={262} />
      <R x={-40} y={150} w={120} h={250} f={K2} r={6} />{[0, 1, 2, 3].map((i) => <R key={i} x={i % 2 ? 26 : -20} y={176 + i * 44} w={30} h={26} f={i === 2 ? C : "#45433c"} />)}
    </>
  );
}

/* ---------- 7. lights out ---------- */
/** How many windows stay lit per hour, 9 am to 5 pm: the building becomes the day's chart. */
const HOURS = [4, 6, 5, 5, 1, 5, 6, 4, 5];
function Night() {
  return (
    <>
      <R x={196} y={20} w={500} h={380} f={K2} /><R x={184} y={10} w={524} h={12} f="#45433c" />
      <R x={250} y={-32} w={80} h={34} f={K2} r={5} /><L d="M262 2v10M318 2v10" c={K2} w={5} />
      {HOURS.map((n, c) => Array.from({ length: 6 }, (_, r) => {
        const on = 6 - r <= n, x = 224 + c * 51, y = 42 + r * 41;
        return <g key={`${c}${r}`}><R x={x} y={y} w={36} h={29} f="#45433c" /><g data-win={on ? "stay" : "off"} style={on ? undefined : { opacity: 0 }}><R x={x} y={y} w={36} h={29} f={on ? G : C} />{(c * 7 + r * 3) % 8 === 1 && <path d={`M${x + 10} ${y + 29}q0 -14 8 -14t8 14z`} fill={K} />}</g></g>;
      }))}
      <g fill={C} fontSize={24} fontWeight={600} textAnchor="middle" className={css.said}><text x={242} y={313}>9 am</text><text x={446} y={313}>1 pm</text><text x={650} y={313}>5 pm</text></g>
      <R x={396} y={328} w={102} h={72} f="#45433c" /><R x={404} y={336} w={41} h={64} f={K} /><R x={450} y={336} w={41} h={64} f={C} />
      {/* last one out; the cat stays */}
      <Person x={560} stride={9} skin={C} hairC="#8f8e80" hair="phones" top={B} leg={C} arms={[[4, -70, 20, -84, 26, -104], [-4, -70, -14, -52, -10, -38]]} className={css.sway} />
      <R x={540} y={360} w={24} h={20} f="#8f8e80" r={3} />
      <Lamp x={742} on h={276} />
      <Cat x={640} y={400} c={C} eye={K} />
      <g transform="translate(-10 0)"><R x={30} y={236} w={128} h={164} f={K2} /><path d="M18 220H170L178 244H10Z" fill="#45433c" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M38 ${262 + i * 22}h112`} stroke="#45433c" strokeWidth={4} />)}</g>
    </>
  );
}

const SCENES = [Dawn, Store, FrontDoor, Lake, Lunch, Reception, Edit, Night] as ((p: { withVan?: boolean }) => ReactNode)[];

/** One scene on its sheet. `crop` trims the sides and top for the stacked version. */
export function Scene({ n, className, withVan, crop, style }: { n: number; className?: string; withVan?: boolean; crop?: [number, number, number]; style?: React.CSSProperties }) {
  const Draw = SCENES[n];
  const vb = crop ? `${crop[0]} ${crop[2]} ${crop[1]} ${400 - crop[2]}` : `0 0 ${SHEET.w} ${SHEET.h}`;
  return <svg viewBox={vb} preserveAspectRatio="xMidYMax meet" className={className} style={style} aria-hidden="true"><Draw withVan={withVan} /></svg>;
}

/* ---------- depth: the town behind ---------- */
const BLOCKS = [[0, 70, 90], [84, 44, 132], [140, 88, 74], [260, 60, 118], [326, 40, 168], [372, 92, 96], [540, 52, 146], [600, 76, 104], [690, 34, 190], [730, 84, 82], [900, 70, 126], [976, 46, 158], [1030, 90, 88], [1190, 58, 112], [1254, 38, 176], [1300, 80, 98]];
/** Hills and rooftops. Repeats every 1420 so it can run as long as it needs to. */
export function Far({ c, o, windows }: { c: string; o: number; windows?: boolean }) {
  return (
    <svg viewBox="0 0 4260 260" className={css.strip} style={{ height: "calc(var(--u) * 260)" }} aria-hidden="true">
      {[0, 1420, 2840].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <g fill={c} opacity={o}>
            <path d={`M0 260V200Q160 120 330 176Q420 96 560 160Q640 60 720 74Q760 40 800 78Q900 110 960 176Q1120 110 1240 168Q1330 150 1420 200V260Z`} />
            <path d="M664 78q-6 -34 34 -36q38 0 34 34zM700 44q2 -24 26 -22q20 2 16 24z" />
          </g>
          <g fill={c} opacity={o * 1.15}>{BLOCKS.map(([bx, w, h]) => <path key={bx} d={`M${bx} 260V${260 - h}h${w}V260Z`} />)}<path d="M700 70v-34h4v34zM344 92v-30h4v30zM990 102v-18h20v18z" /></g>
          {windows && <g fill={C} opacity={0.5}>{BLOCKS.flatMap(([bx, w, h], i) => [0, 1, 2].map((k) => <rect key={`${bx}${k}`} x={bx + 10 + ((i * 13 + k * 19) % Math.max(10, w - 20))} y={260 - h + 14 + ((i * 7 + k * 23) % Math.max(10, h - 60))} width={5} height={7} />))}</g>}
        </g>
      ))}
    </svg>
  );
}

const PLANTS = [[40, 70, 60], [150, 110, 96], [330, 60, 48], [520, 130, 88], [700, 70, 64], [900, 100, 110], [1100, 60, 54], [1230, 120, 78]];
/** A nearer line of trees and compound walls, repeating every 1420. */
export function Mid({ c, o }: { c: string; o: number }) {
  return (
    <svg viewBox="0 0 7100 160" className={css.strip} style={{ height: "calc(var(--u) * 160)" }} aria-hidden="true">
      <g fill={c} opacity={o}>
        {[0, 1420, 2840, 4260, 5680].map((x) => (
          <path key={x} transform={`translate(${x} 0)`} d={`M0 160V134H440V122H452V134H860V120H872V134H1420V160Z${PLANTS.map(([px, w, h]) => `M${px} 140V${150 - h * 0.7}Q${px - 4} ${150 - h} ${px + w / 2} ${148 - h}Q${px + w + 4} ${150 - h} ${px + w} ${150 - h * 0.7}V140Z`).join("")}`} />
        ))}
      </g>
    </svg>
  );
}

/** What slides past closest to you. x is in near-layer units. */
export function Near() {
  return (
    <svg viewBox="0 0 11200 470" className={css.strip} style={{ height: "calc(var(--u) * 470)" }} aria-hidden="true">
      {[620, 3100, 5585].map((x, i) => (
        <g key={x} transform={`translate(${x} 470) scale(1.55 1.9)`} fill={K}>
          <path d={i % 2 ? "M-90 0Q-96 -46 -46 -50Q-30 -88 16 -74Q62 -86 72 -44Q104 -36 98 0Z" : "M-120 0Q-124 -34 -80 -38Q-56 -66 -14 -52Q26 -74 58 -42Q110 -44 112 0Z"} />
          <path d={i % 2 ? "M16 -74Q62 -86 72 -44Q104 -36 98 0H60Q58 -48 16 -74Z" : "M-14 -52Q26 -74 58 -42Q110 -44 112 0H72Q60 -34 -14 -52Z"} fill={K2} />
        </g>
      ))}
    </svg>
  );
}
