import { B, C, Cat, K, L, Person } from "@/components/day/kit";
import { CORAL, NIGHT, Rider, SAND, StreetArt, TEAL } from "@/components/products/hypercut/footage";
import type { Look } from "./sample";

/**
 * What the episode looks like. Every picture is 640 x 360, a normal wide video, with one thing in it
 * worth keeping in frame. Moving pieces carry `data-act`; `direct()` below says where they are.
 */
export const FRAME = { w: 640, h: 360 };
const SHADE = "#0f6472";
/** The best moment of each clip to stop on, in seconds. */
export const STILL: Record<Look, number> = { talk: 1, tea: 1, ride: 3.6, lake: 3.4 };

function Talk() {
  const mic = (x: number, flip: number) => (
    <g transform={`translate(${x} 292) scale(${flip} 1)`}><L d="M0 0V-26L34 -62" c={K} w={6} /><path d="M26 -76l20 16l14 -20a13 13 0 0 0 -20 -16z" fill={K} /><path d="M27 -74l18 15" stroke={C} strokeWidth={4} /></g>
  );
  return (
    <>
      <rect width={640} height={360} fill={TEAL} /><rect x={320} width={320} height={360} fill={SHADE} />
      <circle cx={186} cy={128} r={104} fill={SAND} />
      <path d="M392 58H556M392 142H556" stroke={NIGHT} strokeWidth={8} /><path d="M404 54V18h15V54M422 54V8h11V54M437 54V24h17V54M500 54l12 -40l13 4l-11 36M404 138V104h44v34M540 138v-46h12v46" fill={SAND} /><path d="M460 138V88h11v50M474 138V98h15v40" fill={CORAL} />
      <path d="M36 292v-44h48v44zM60 250Q24 236 26 184Q56 200 60 250Q58 188 92 168Q104 224 60 250" fill={NIGHT} />
      <path d="M320 0V34" stroke={NIGHT} strokeWidth={5} /><path d="M272 62Q278 32 320 32Q362 32 368 62Z" fill={NIGHT} /><path d="M286 62H354" stroke={SAND} strokeWidth={7} strokeLinecap="round" />
      <g data-act="a"><Person x={186} y={332} s={2.5} half hair="long" skin={NIGHT} hairC={NIGHT} top={CORAL} arms={[[6, -66, 26, -50, 32, -74], [-6, -66, -20, -46, -8, -32]]} /></g>
      <g data-act="b"><Person x={458} y={332} s={2.5} half flip hair="cap" skin={NIGHT} hairC={C} top={C} arms={[[6, -66, 25, -46, 38, -58], [-6, -66, -21, -46, -9, -32]]} /></g>
      <rect y={286} width={640} height={74} fill={NIGHT} /><rect y={286} width={640} height={9} fill={CORAL} />
      {mic(112, 1)}{mic(536, -1)}
      <path d="M300 286v-22h26v22zM326 270q12 0 11 7t-11 6" fill={C} stroke={C} strokeWidth={3} />
    </>
  );
}

/** The tea stall. The cat is the customer. */
function Tea() {
  const glass = (x: number) => <g transform={`translate(${x} 262)`}><path d="M-15 -44H15L10 0H-10Z" fill={C} /><path d="M-13 -31H13L10 -3H-10Z" fill={CORAL} /></g>;
  return (
    <>
      <rect width={640} height={360} fill={SAND} /><rect x={372} width={268} height={360} fill="#ffb672" />
      <path d="M36 132H332" stroke={NIGHT} strokeWidth={8} /><path d="M54 128V84h34V128ZM102 128V96h28V128ZM272 128V80h36V128Z" fill={TEAL} /><path d="M54 84h34v-10h-34zM102 96h28v-10h-28zM272 80h36v-10h-36z" fill={NIGHT} /><path d="M146 128V92h40V128Z" fill={CORAL} />
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 64} 0h64v34a32 15 0 0 1 -64 0z`} fill={i % 2 ? C : CORAL} />)}
      <g data-act="b"><Person x={506} y={300} s={2.4} half flip hair="bun" skin={NIGHT} hairC={NIGHT} top={TEAL} arms={[[6, -66, 27, -56, 33, -78], [-6, -66, -20, -44, -8, -30]]} /><path d="M414 86l24 0l-5 34h-14z" fill={C} /></g>
      <rect y={262} width={640} height={98} fill={NIGHT} /><rect y={262} width={640} height={9} fill={C} /><path d="M40 304H250M286 304H420M40 330H160M196 330H372" stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
      <path d="M64 262Q48 214 82 204H126Q160 214 144 262ZM92 204v-12h24v12ZM146 226l30 -22l6 8l-32 34zM80 206q-2 -34 24 -34t24 34" fill="none" stroke={NIGHT} strokeWidth={7} strokeLinejoin="round" /><path d="M64 262Q48 214 82 204H126Q160 214 144 262Z" fill={TEAL} />
      <g data-act="a"><Cat x={232} y={264} s={4.2} c={NIGHT} eye={B} /></g>
      {glass(344)}{glass(388)}
    </>
  );
}

function Ride({ t }: { t: number }) {
  return <g transform="translate(-63 0) scale(.766)"><StreetArt /><g data-act="ride" transform={riderAt(t)}><Rider /></g></g>;
}

function Water() {
  return (
    <>
      <rect width={640} height={360} fill="#ff9a5c" /><path d="M0 64Q160 40 330 66T640 58V360H0Z" fill="#ffb672" /><path d="M0 130Q180 108 330 134T640 124V360H0Z" fill={SAND} />
      <circle cx={452} cy={136} r={50} fill="#fff6d8" />
      <path d="M0 214V166Q80 122 158 160Q250 112 338 158Q420 128 498 164Q570 134 640 158V214Z" fill="#d26a5a" /><path d="M0 214V190Q110 166 220 194T430 190T640 184V214Z" fill="#1c5966" />
      <rect y={212} width={640} height={148} fill="#1a8595" /><path d="M0 292Q160 280 320 294T640 286V360H0Z" fill="#126e7d" />
      <path d="M414 228h84M430 244h50M404 262h104M42 236h76M70 330h110M520 320h84M214 340h70M560 250h48" stroke="#ffe3b0" strokeWidth={5} strokeLinecap="round" />
    </>
  );
}
function Boat() {
  return (
    <>
        <L d="M18 280V104" c={NIGHT} w={7} /><path d="M26 110Q104 158 96 262H26Z" fill={C} /><path d="M26 110Q104 158 96 262H70Q76 170 26 110Z" fill={CORAL} />
        <Person x={-32} y={300} s={1.35} half hair="bun" skin={NIGHT} hairC={NIGHT} top={B} arms={[[4, -70, 20, -56, 34, -64]]} />
        <path d="M-104 278H108Q96 326 52 326H-52Q-92 326 -104 278Z" fill={NIGHT} /><path d="M-94 288H98" stroke={SAND} strokeWidth={5} /><Cat x={-78} y={280} s={1.15} c={NIGHT} eye={C} />
    </>
  );
}
const boatAt = (t: number) => `translate(${focusAt("lake", t).toFixed(1)} 0)`, riderAt = (t: number) => `translate(${((focusAt("ride", t) + 63) / 0.766).toFixed(1)} 430)`;

/** `t` is where in the clip to start from; a still picture just stays there. */
export function Picture({ look, t = STILL[look] }: { look: Look; t?: number }) {
  if (look === "ride") return <Ride t={t} />;
  if (look === "lake") return <><Water /><g data-act="boat" transform={boatAt(t)}><Boat /></g></>;
  return look === "tea" ? <Tea /> : <Talk />;
}

/** For a page that shows many stills: every drawing once, and stamps of them. */
export function Negatives() {
  return <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden="true"><defs><g id="ep-talk"><Talk /></g><g id="ep-tea"><Tea /></g><g id="ep-street" transform="translate(-63 0) scale(.766)"><StreetArt /></g><g id="ep-rider"><Rider /></g><g id="ep-water"><Water /></g><g id="ep-boat"><Boat /></g></defs></svg>;
}
export function Print({ look, t = STILL[look] }: { look: Look; t?: number }) {
  if (look === "ride") return <><use href="#ep-street" /><g transform="translate(-63 0) scale(.766)"><use href="#ep-rider" transform={riderAt(t)} /></g></>;
  if (look === "lake") return <><use href="#ep-water" /><use href="#ep-boat" transform={boatAt(t)} /></>;
  return <use href={`#ep-${look}`} />;
}

/* ---------- where everything is ---------- */
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);
/** One loop of a clip, in seconds. */
export const LOOP = 8;
/** Whose turn it is: 0 is the one on the left, 1 the one on the right. */
const turnOf = (t: number) => ease(clamp((t - 2.9) / 0.34)) - ease(clamp((t - 6.3) / 0.34));

/** What the frame should be centred on, `t` seconds into the clip. The answer is in the picture's own 640 units. */
export function focusAt(look: Look, t: number) {
  if (look === "talk") return 186 + 272 * turnOf(t);
  if (look === "tea") return 236 + 262 * turnOf(t);
  if (look === "ride") return 132 + 376 * (t / LOOP);
  return 226 + 190 * ease(t / LOOP);
}
/** The frame never leaves the picture. `w` is the frame's width in the same units. */
export const inside = (x: number, w: number) => Math.min(FRAME.w - w / 2, Math.max(w / 2, x));

/** Finds the moving pieces in one or more copies of a picture and returns the one function that moves them. */
export function direct(root: ParentNode, look: Look) {
  const all = (act: string) => [...root.querySelectorAll<SVGElement>(`[data-act="${act}"]`)];
  const put = (els: SVGElement[], v: string) => { for (const el of els) el.setAttribute("transform", v); };
  if (look === "talk" || look === "tea") {
    const a = all("a"), b = all("b");
    return (t: number) => {
      const who = turnOf(t), nod = Math.sin(t * 11) * 2.4 + Math.sin(t * 5.3) * 2;
      put(a, `translate(0 ${((1 - who) * nod).toFixed(1)})`); put(b, `translate(0 ${(who * nod).toFixed(1)})`);
    };
  }
  if (look === "ride") {
    const rider = all("ride"), wheels = [...root.querySelectorAll<SVGElement>('[data-part="wheel"]')];
    return (t: number) => {
      const x = (focusAt("ride", t) + 63) / 0.766;
      put(rider, `translate(${x.toFixed(1)} ${(430 - Math.abs(Math.sin(t * 7)) * 4).toFixed(1)})`); put(wheels, `rotate(${((x / 31) * 57.3).toFixed(0)})`);
    };
  }
  const boat = all("boat");
  return (t: number) => put(boat, `translate(${focusAt("lake", t).toFixed(1)} ${(Math.sin(t * 1.9) * 4).toFixed(1)}) rotate(${(Math.sin(t * 1.4) * 2.2).toFixed(1)} 0 300)`);
}
