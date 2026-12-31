/**
 * One loop drives every live face on the page: where the eyes look, how far the
 * lids are down, and when to blink. It only runs while a face is on screen.
 */

type LiveFace = {
  svg: SVGSVGElement;
  eyes: SVGGElement;
  lid: SVGRectElement;
  /** Keep the lids shut until this time (used while the logo is being built). */
  wakeAt: number;
  startledUntil: number;
  visible: boolean;
  spot: boolean;
  x: number;
  y: number;
  lidY: number;
  /** What was last written, so a still face costs nothing. */
  drawn: string;
  blinkAt: number;
  look: { x: number; y: number; until: number };
};

const REACH = { x: 13, y: 6 };
const LID = { shut: 29, sleepy: 11, rest: 0, curious: -12, wide: -23 };
const SLEEP_AFTER = 8000;

const faces = new Set<LiveFace>();
const pointer = { x: 0, y: 0, at: -Infinity };
let frame = 0;

const byElement = new WeakMap<Element, LiveFace>();
let observer: IntersectionObserver | undefined;

function onPointer(e: PointerEvent) {
  const now = performance.now();
  // waking up: a quick wide-eyed look before settling back to unimpressed
  if (now - pointer.at > SLEEP_AFTER && pointer.at > 0) for (const f of faces) f.startledUntil = now + 380;
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.at = now;
}

function target(f: LiveFace, now: number) {
  if (now < f.wakeAt) return { x: 0, y: 0, lid: LID.shut };
  if (now - pointer.at < SLEEP_AFTER) {
    const r = f.svg.getBoundingClientRect();
    const dx = pointer.x - (r.left + r.width / 2);
    const dy = pointer.y - (r.top + r.height * 0.26);
    const d = Math.hypot(dx, dy) || 1;
    const pull = Math.min(1, d / (r.width * 0.55));
    const near = d < r.width * 0.45;
    return { x: (dx / d) * pull * REACH.x, y: (dy / d) * pull * REACH.y, lid: near ? LID.curious : LID.rest };
  }
  // nobody is moving the pointer (or it's a phone): glance around, a little sleepy
  if (now > f.look.until) f.look = { x: (Math.random() * 2 - 1) * REACH.x, y: (Math.random() - 0.3) * REACH.y, until: now + 1400 + Math.random() * 2200 };
  return { x: f.look.x, y: f.look.y, lid: pointer.at > 0 ? LID.sleepy : LID.rest };
}

function tick(now: number) {
  frame = 0;
  let any = false;
  for (const f of faces) {
    // the 3D robot is standing in for this one
    if (!f.visible || (f.spot && document.documentElement.classList.contains("robot-on"))) continue;
    any = true;
    const t = target(f, now);
    if (now < f.startledUntil) t.lid = LID.wide;
    if (now > f.blinkAt) {
      t.lid = LID.shut;
      if (now > f.blinkAt + 120) f.blinkAt = now + 2200 + Math.random() * 4200;
    }
    f.x += (t.x - f.x) * 0.16;
    f.y += (t.y - f.y) * 0.16;
    f.lidY += (t.lid - f.lidY) * 0.34;
    const next = `${f.x.toFixed(1)} ${f.y.toFixed(1)} ${f.lidY.toFixed(1)}`;
    if (next === f.drawn) continue;
    f.drawn = next;
    f.eyes.setAttribute("transform", `translate(${f.x.toFixed(1)} ${f.y.toFixed(1)})`);
    f.lid.setAttribute("transform", `translate(0 ${f.lidY.toFixed(1)})`);
  }
  if (any) frame = requestAnimationFrame(tick);
}

const run = () => {
  if (!frame) frame = requestAnimationFrame(tick);
};

export function bringToLife(svg: SVGSVGElement, eyes: SVGGElement, lid: SVGRectElement, wakeDelay = 0) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return { startle() {}, stop() {} };
  const now = performance.now();
  const face: LiveFace = {
    svg, eyes, lid,
    wakeAt: now + wakeDelay,
    startledUntil: wakeDelay ? now + wakeDelay + 420 : 0,
    visible: false, drawn: "",
    spot: !!svg.closest("[data-spot]"),
    x: 0, y: 0,
    lidY: wakeDelay ? LID.shut : LID.rest,
    blinkAt: now + wakeDelay + 1800 + Math.random() * 3000,
    look: { x: 0, y: 0, until: now + wakeDelay + 900 },
  };
  observer ??= new IntersectionObserver((entries) => {
    for (const e of entries) {
      const f = byElement.get(e.target);
      if (f) f.visible = e.isIntersecting;
    }
    run();
  });
  if (!faces.size) addEventListener("pointermove", onPointer, { passive: true });
  if (!faces.size) addEventListener("pointerdown", onPointer, { passive: true });
  faces.add(face);
  byElement.set(svg, face);
  observer.observe(svg);
  return {
    startle() {
      face.startledUntil = performance.now() + 700;
      run();
    },
    stop() {
      faces.delete(face);
      observer?.unobserve(svg);
      if (!faces.size) {
        removeEventListener("pointermove", onPointer);
        removeEventListener("pointerdown", onPointer);
      }
    },
  };
}
