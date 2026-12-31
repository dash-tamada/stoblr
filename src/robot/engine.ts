import * as THREE from "three";
import { buildModel, buildRing, cardJobs, MODULES, MOUTH_Y, SIDE_CUT_Y, studio, TICKS } from "./model";
import { arrival, forgetBoxes, sectionBox } from "./engine-shared";
import { attention, onRobotCue, type Cue } from "./signal";
import { drawVisor, VISOR_PX, type Show, type Visor } from "./visor";

/**
 * One robot for the whole page. Sections mark themselves with `data-scene` and hold an
 * empty `data-spot` box; the robot fills that box, and as the next section arrives it
 * travels to the next box, changing pose, colour and visor on the way.
 *
 * The scene itself never moves: it is always the logo in logo units, and the canvas is only
 * as big as the robot and what is flying round it. Travelling and resizing are done by moving
 * the canvas element, which costs the graphics chip almost nothing.
 */

type Pose = {
  yaw: number; pitch: number; roll: number;
  /** How much it turns towards the pointer. */
  follow: number;
  body: string; bg: string; fg: string;
  show: Show;
  /** Where the eyes go when they aren't on the pointer. */
  eyeX: number; eyeY: number; lid: number;
  /** 0..1: the mess going in, the products coming out, the modules and the dial around the head. */
  eat: number; make: number; orbit: number; dial: number;
  /** Mouth cut all the way across. */
  split: number;
  /** Step aside, in widths of itself. */
  shift: number;
};

const INK = "#0b0b0b", CREAM = "#f3f2dd", VIOLET = "#9a6bff", CYAN = "#22d3ff", GOLD = "#fbbf24";
const REST: Pose = { yaw: 0, pitch: 0, roll: 0, follow: 1, body: CREAM, bg: INK, fg: CREAM, show: "eyes", eyeX: 0, eyeY: 0, lid: 0, eat: 0, make: 0, orbit: 0, dial: 0, split: 0, shift: 0 };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

/** Poses by scene. `p` is how far the section has been scrolled through, 0..1. */
const SCENES: Record<string, (p: number, t: number) => Partial<Pose>> = {
  hero: () => ({ yaw: -0.16, pitch: 0.03 }),
  mess: (p) => {
    const eat = span(p, 0.03, 0.46), make = span(p, 0.5, 0.68), turn = smooth(span(p, 0.44, 0.56));
    return { body: INK, bg: INK, fg: CREAM, yaw: mix(0.5, -0.2, turn), pitch: mix(0.24, 0.1, turn), follow: 0.35, eyeX: mix(-0.95, 0.7, turn), eyeY: mix(0.7, -0.2, turn), lid: mix(-6, 0, turn), eat, make, shift: -0.26 * turn };
  },
  dash: () => ({ body: INK, bg: VIOLET, fg: INK, show: "tiles", yaw: 0.24, pitch: 0.1, orbit: 1, follow: 0.7 }),
  hypercut: () => ({ body: INK, bg: CYAN, fg: INK, show: "wave", yaw: -0.3, pitch: 0.06, split: 1, follow: 0.7 }),
  tm360: () => ({ body: INK, bg: GOLD, fg: INK, show: "scan", yaw: 0.18, pitch: 0.12, dial: 1, follow: 0.5 }),
  // riding the lift: it turns to whatever lights up in the rooms on either side
  lift: () => ({ body: INK, bg: VIOLET, fg: INK, show: "tiles", yaw: attention.x * 0.62, pitch: attention.y * 0.16, follow: 0.35 }),
  day: () => ({ yaw: 0.9 }),
  stubborn: () => ({ yaw: -0.22, pitch: 0.02, lid: 5 }),
  end: () => ({ pitch: -0.05, follow: 0.9 }),
  // nothing here either: it checks behind itself now and then
  lost: (_p, t) => { const s = (t / 1000) % 9; return { yaw: 0.2 + Math.sin(span(s, 1.5, 6) * Math.PI) * 1.15, pitch: 0.08, lid: 3, follow: 0.6 }; },
};

type Scene = { el: HTMLElement; spot: HTMLElement; name: string; wipe: boolean; /** stays put while its section scrolls by */ held: boolean; /** already in place when its section comes up, instead of travelling there */ aboard: boolean };

/** Room needed round the centre of the face, in widths of the face: left, right, up, down. */
type Room = readonly [number, number, number, number];
const ROOM: Record<"alone" | "ringed" | "mess" | "made", Room> = {
  alone: [0.66, 0.66, 0.54, 0.56], ringed: [0.92, 0.92, 0.56, 0.6], mess: [1.36, 0.64, 0.74, 0.7], made: [0.66, 0.96, 0.62, 0.62],
};
const roomFor = (p: Pose, name: string): Room => (name === "mess" ? (p.eat < 1 && p.make === 0 ? ROOM.mess : ROOM.made) : p.orbit > 0 || p.dial > 0 ? ROOM.ringed : ROOM.alone);
const widest = (a: Room, b: Room): Room => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
const UNIT = 326, FAR = 1900, MOST_PIXELS = 2.4e6;

/** Let the page draw and react between two pieces of setup. */
const breathe = () => new Promise<void>((ok) => setTimeout(ok, 0));

/** Sets up in small steps, out of sight, and hands the robot over only when it can draw at full speed. */
export async function startRobot(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NoToneMapping;

  const font = getComputedStyle(document.body).fontFamily;
  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  await breathe();
  const camera = new THREE.PerspectiveCamera((2 * Math.atan(UNIT / FAR) * 180) / Math.PI, 2, 600, 3200);
  camera.position.z = FAR;

  const model = buildModel(), ring = buildRing();
  const cards: Record<"mess" | "products" | "modules", THREE.Mesh[]> = { mess: [], products: [], modules: [] };
  await breathe();
  const rig = new THREE.Group(); // place and size
  const turn = new THREE.Group(); // everything that rotates
  rig.add(turn);
  turn.add(model.head);
  rig.add(ring);
  scene.add(rig);

  const key = new THREE.DirectionalLight("#fffdf2", 2.5);
  key.position.set(-260, 420, 520);
  const rim = new THREE.DirectionalLight("#ffffff", 1.6);
  rim.position.set(420, 120, -260);
  rig.add(key, key.target, rim, rim.target);

  // visor screens
  const pane = () => {
    const cv = document.createElement("canvas");
    cv.width = VISOR_PX.w; cv.height = VISOR_PX.h;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    return { c: cv.getContext("2d")!, tex };
  };
  const front = pane(), rear = pane();
  model.glass.emissiveMap = front.tex;
  model.backGlass.emissiveMap = rear.tex;
  const visor: Visor = { show: "eyes", text: "", x: 0, y: 0, lid: 0, shut: 0, bg: INK, fg: CREAM };

  /* ---------- page ---------- */
  let scenes: Scene[] = [];
  let vw = 0, vh = 0, dpr = 1;
  const resize = () => { vw = document.documentElement.clientWidth; vh = window.innerHeight; };
  // the canvas: how much room it has, and how many CSS pixels wide the face is drawn
  let room: Room = ROOM.alone, drawn = 0, sized = "", asked = 0, askedAt = -1e9;
  const step = (size: number) => Math.ceil(size / 24) * 24;
  const fit = (wish: Room, size: number, now: number) => {
    // Resizing a canvas is the slow part. While the size keeps changing, only grow, with room to spare. Tidy up once it's still.
    const growing = now - askedAt < 450;
    if (Math.abs(size - asked) > 0.5) { asked = size; askedAt = now; }
    const still = now - askedAt >= 450;
    if (size > drawn) drawn = step(growing ? size * 1.3 : size);
    else if (still && drawn > size * 1.15 + 24) drawn = step(size);
    const need = still ? wish : widest(room, wish);
    const id = `${need}|${drawn}|${dpr}`;
    if (id === sized) return;
    sized = id; room = need;
    const [l, r, u, d] = need, w = Math.ceil((l + r) * drawn), h = Math.ceil((u + d) * drawn);
    // full sharpness until he fills half the screen, then a ceiling, or laptop graphics can't keep up
    renderer.setDrawingBufferSize(w, h, Math.min(dpr, Math.sqrt(MOST_PIXELS / (w * h))));
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    // a window cut out of one fixed 4 x 2 view, so the lens never changes
    camera.setViewOffset(4 * UNIT, 2 * UNIT, (2 - l) * UNIT, (1 - u) * UNIT, (l + r) * UNIT, (u + d) * UNIT);
  };
  // On a page that simply scrolls (phones) the robot waits in one box and hops to the next. Drifting there with the scroll would park it on the words in between.
  const HOP = 520, hop = { from: 0, to: -1, at: -1e9 };
  // the box the robot is in, or on its way to. On those pages the others show the drawn face, so none looks empty.
  let home: HTMLElement | null = null;
  const settleIn = (spot: HTMLElement | null) => {
    if (spot === home) return;
    home?.removeAttribute("data-here"); spot?.setAttribute("data-here", ""); home = spot;
  };
  const scan = () => {
    scenes = [...document.querySelectorAll<HTMLElement>("[data-scene]")].flatMap((el) => {
      const spot = el.querySelector<HTMLElement>("[data-spot]");
      return spot ? [{ el, spot, name: el.dataset.scene!, wipe: "wipe" in el.dataset, held: "held" in el.dataset, aboard: el.dataset.held === "aboard" }] : [];
    });
    hop.to = -1;
  };

  /* ---------- pointer, pokes and cues ---------- */
  const ptr = { x: 0, y: 0, at: -1e9 };
  const place = { x: 0, y: 0, size: 0 };
  const cue = { snip: -1e9, nod: -1e9, shake: -1e9, look: -1e9, gulp: -1e9 };
  let pokes = 0, pokedAt = -1e9, sulkUntil = -1e9;
  const over = (x: number, y: number) => Math.abs(x - place.x) < place.size * 0.5 && Math.abs(y - place.y) < place.size * 0.4;
  const onMove = (e: PointerEvent) => {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.at = performance.now();
    const free = !(e.target as Element | null)?.closest?.("a,button,input,figure");
    document.documentElement.classList.toggle("on-robot", free && over(e.clientX, e.clientY));
  };
  const onDown = (e: PointerEvent) => {
    onMove(e);
    if ((e.target as Element | null)?.closest?.("a,button,input,figure") || !over(e.clientX, e.clientY)) return;
    const now = performance.now();
    if (now < sulkUntil) return;
    pokes = now - pokedAt < 2600 ? pokes + 1 : 1;
    pokedAt = now;
    if (pokes >= 5) { sulkUntil = now + 3600; pokes = 0; }
    else if (pokes >= 3) cue.shake = now;
    else cue.look = now;
  };
  const offCue = onRobotCue((c: Cue) => { cue[c] = performance.now(); });

  /* ---------- frame ---------- */
  const cur = { yaw: 0, pitch: 0, roll: 0, ex: 0, ey: 0, lid: 0, jaw: 0, jawV: 0, sulk: 0, visible: true, flows: false, orbit: 0, dial: 0, split: 0 };
  // TM360's full turn. It runs on the clock, not on scroll, so the robot always comes to rest facing you.
  const TURN = 2300, turned = { at: -1e9, next: 0 };
  const nearest = () => {
    // a box that is hidden at this screen size has no width, and is never the nearest
    const off = (n: number) => { const b = box(scenes[n].spot); return b.size ? Math.abs(b.y - vh * 0.46) : Infinity; };
    let best = clamp(hop.to, 0, scenes.length - 1), d = off(best) - 48;
    for (let n = 0; n < scenes.length; n++) { const m = off(n); if (m < d) { best = n; d = m; } }
    return best;
  };
  const cBody = new THREE.Color(CREAM), cBg = new THREE.Color(INK), cFg = new THREE.Color(CREAM), tmp = new THREE.Color();
  const root = document.documentElement;
  let painted = "";
  const intro = { flat: 0, from: null as HTMLElement | null, k: 1 };
  let shown: Show = "eyes", shut = 0, blinkAt = performance.now() + 2600, eaten = 0, last = performance.now(), dead = false;
  let glance = { x: 0, y: 0, until: 0 };
  let slow = 0, frames = 0, cost = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qa = new THREE.Quaternion(), v3 = new THREE.Vector3(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), eul = new THREE.Euler();

  const poseAt = (s: Scene, now: number): Pose => {
    const r = sectionBox(s.el);
    // a held section runs on its own length; a flowing one on where the robot is on screen
    const held = s.wipe || s.held || (s.name === "mess" && root.classList.contains("pinned"));
    const p = held ? clamp(-r.top / Math.max(1, r.height - vh)) : clamp((vh * 0.82 - box(s.spot).y) / (vh * 0.72));
    return { ...REST, ...(SCENES[s.name] ?? SCENES.hero)(p, now) };
  };
  const box = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    // hang from the top of the box, so a short box shows only the top of the head
    return { x: r.left + r.width / 2, y: r.top + (r.width * 124) / 326, size: r.width };
  };

  function frame(now: number) {
    if (dead || document.hidden || !scenes.length) return;
    const began = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000), ease = (k: number) => 1 - Math.exp(-k * dt);
    // weak graphics chip: trade a little sharpness for smooth motion, once
    if (intro.k === 1 && now - last < 200 && ++frames > 50) { slow = mix(slow || now - last, now - last, 0.04); if (slow > 23 && frames > 120 && dpr > soft) { dpr = Math.max(soft, dpr - 0.25); slow = 0; frames = 0; } }
    last = now;
    const t = now / 1000;

    // which two sections are we between, and how far
    const flows = !root.classList.contains("pinned");
    let i = 0, was = 0, e = 1;
    if (flows) {
      const best = nearest();
      if (best !== hop.to && now - hop.at > HOP) { hop.from = hop.to < 0 ? best : hop.to; hop.to = best; hop.at = hop.from === best ? -1e9 : now; }
      i = clamp(hop.to, 0, scenes.length - 1); was = clamp(hop.from, 0, scenes.length - 1); e = smooth(clamp((now - hop.at) / HOP));
    } else {
      let k = 1;
      for (let n = 1; n < scenes.length; n++) {
        const a = arrival(sectionBox(scenes[n].el).top, vh, scenes[n].wipe);
        if (a > 0) { i = n; k = a; }
      }
      was = Math.max(0, i - 1);
      if (i && !scenes[i].aboard) e = smooth(k);
      hop.to = i;
    }
    settleIn(flows ? scenes[i].spot : null);
    if (flows !== cur.flows) { cur.flows = flows; root.classList.toggle("robot-flows", flows); }
    const to = poseAt(scenes[i], now), b = box(scenes[i].spot);
    let pose = to;
    if (e < 1) {
      const from = poseAt(scenes[was], now), a = box(scenes[was].spot);
      pose = { ...to };
      for (const key of ["yaw", "pitch", "roll", "follow", "eyeX", "eyeY", "lid", "orbit", "dial", "split", "shift"] as const) pose[key] = mix(from[key], to[key], e);
      // going round the long way sells that it's a solid thing
      pose.yaw = mix(from.yaw % (Math.PI * 2), to.yaw, e) + Math.sin(e * Math.PI) * 0.5 * (b.x > a.x ? 1 : -1);
      pose.eat = e < 0.5 ? from.eat : to.eat;
      pose.make = from.make * (1 - span(e, 0, 0.5)) + to.make * span(e, 0.5, 1);
      if (e < 0.5) { pose.body = from.body; pose.bg = from.bg; pose.fg = from.fg; pose.show = from.show; }
      place.x = mix(a.x, b.x, e); place.y = mix(a.y, b.y, e); place.size = mix(a.size, b.size, e);
    } else { place.x = b.x; place.y = b.y; place.size = b.size; }
    place.x += pose.shift * place.size;
    if (intro.from && intro.k < 1) {
      const a = box(intro.from);
      place.x = mix(a.x, place.x, intro.k); place.y = mix(a.y, place.y, intro.k); place.size = mix(a.size, place.size, intro.k);
    }
    const lit = 1 - intro.flat;

    const seen = place.size > 4 && place.y > -place.size && place.y < vh + place.size && place.x > -place.size && place.x < vw + place.size;
    if (seen !== cur.visible) { cur.visible = seen; canvas.style.visibility = seen ? "" : "hidden"; }
    if (!seen) return;

    const near = e < 1 ? widest(roomFor(poseAt(scenes[was], now), scenes[was].name), roomFor(to, scenes[i].name)) : roomFor(to, scenes[i].name);
    fit(near, Math.max(place.size, b.size, e < 1 ? box(scenes[was].spot).size : 0), now);
    const zoom = place.size / drawn, bob = Math.sin(t * 1.3) * 2.2 * (place.size / UNIT) * lit;
    // on a flowing page the canvas scrolls with the page itself, so the two can't drift apart
    canvas.style.transform = `translate3d(${(place.x - room[0] * place.size).toFixed(2)}px,${(place.y - room[2] * place.size + bob + (flows ? scrollY : 0)).toFixed(2)}px,0) scale(${zoom.toFixed(4)})`;
    // --- attention: pointer first, then the pose's own interest, then a wander
    const alert = now - ptr.at < 6000 && lit > 0.6;
    let gx = pose.eyeX, gy = pose.eyeY;
    if (alert) {
      const dx = ptr.x - place.x, dy = ptr.y - (place.y - place.size * 0.18), d = Math.hypot(dx, dy) || 1, pull = Math.min(1, d / (place.size * 0.7));
      gx = mix(pose.eyeX, (dx / d) * pull, pose.follow); gy = mix(pose.eyeY, (dy / d) * pull, pose.follow);
    } else if (lit > 0.6) {
      if (now > glance.until) glance = { x: (Math.random() * 2 - 1) * 0.8, y: (Math.random() - 0.35) * 0.8, until: now + 1500 + Math.random() * 2400 };
      gx = mix(pose.eyeX, glance.x, pose.follow * 0.8); gy = mix(pose.eyeY, glance.y, pose.follow * 0.6);
    }
    if (pose.show === "scan" && !alert) gx = Math.sin(t * 0.9);

    const since = (at: number) => (now - at) / 1000;
    const wave = (at: number, dur: number, hz: number, amp: number) => { const s = since(at); return s < dur ? Math.sin(s * hz * Math.PI * 2) * amp * (1 - s / dur) : 0; };
    const sulking = now < sulkUntil;
    cur.sulk = mix(cur.sulk, sulking ? 1 : 0, ease(5));

    const wantYaw = (pose.yaw + gx * 0.26 * pose.follow) * lit + cur.sulk * (Math.PI - 0.12) + wave(cue.shake, 1.25, 2.2, 0.42);
    const wantPitch = (pose.pitch + gy * 0.17 * pose.follow) * lit + Math.abs(wave(cue.nod, 0.7, 1.5, 0.34));
    // follow scroll tightly on big turns, loosely on small ones
    const stiff = ease(Math.abs(wantYaw - cur.yaw) > 1.2 ? 14 : 8);
    cur.yaw += (wantYaw - cur.yaw) * stiff;
    cur.pitch += (wantPitch - cur.pitch) * ease(9);
    cur.ex += (gx - cur.ex) * ease(12);
    cur.ey += (gy - cur.ey) * ease(12);
    cur.orbit = mix(cur.orbit, pose.orbit, ease(6));
    cur.dial = mix(cur.dial, pose.dial, ease(6));

    const gulp = clamp(1 - since(cue.gulp) / 0.32);
    const squash = Math.sin(gulp * Math.PI) * 0.045;
    turn.scale.set(1 + squash, 1 - squash, 1 + squash);
    if (scenes[i].name !== "tm360" || e < 0.6) turned.next = now + 700;
    else if (now > turned.next) { turned.at = now; turned.next = now + 11000; }
    const about = clamp((now - turned.at) / TURN), facing = cur.yaw + smooth(about) * Math.PI * 2;
    turn.rotation.set(cur.pitch, facing, pose.roll * lit);

    // --- colour and light. Flat = the printed logo, lit = the object.
    const tone = ease(9);
    cBody.lerp(tmp.set(pose.body), tone); cBg.lerp(tmp.set(pose.bg), tone); cFg.lerp(tmp.set(pose.fg), tone);
    model.body.color.copy(cBody); model.body.emissive.copy(cBody);
    const light = cBody.getHSL({ h: 0, s: 0, l: 0 }).l;
    model.body.emissiveIntensity = mix(0.16 * light, 1, intro.flat);
    model.body.roughness = mix(0.17, 0.46, light);
    model.body.clearcoat = mix(1, 0.5, light);
    scene.environmentIntensity = mix(0.72, 0.42, light) * lit;
    key.intensity = mix(3.2, 2.05, light) * lit;
    rim.intensity = 1.6 * lit;

    // --- mouth: whole at rest, cut clean across when it's an editor
    cur.split = pose.split > 0.5 ? 1 : 0;
    const beat = cur.split ? ((t % 3.6) > 1.7 ? 30 : 0) : 0;
    const kick = since(cue.snip) < 0.5 && cur.split ? -34 : beat;
    cur.jawV += ((kick - cur.jaw) * 420 - cur.jawV * 26) * dt;
    cur.jaw += cur.jawV * dt;
    if (!cur.split && Math.abs(cur.jaw) < 0.6) { cur.jaw = cur.jawV = 0; }
    const cut = cur.split === 1 || cur.jaw !== 0;
    model.whole.visible = !cut;
    model.upper.visible = model.jaw.visible = cut;
    model.jaw.position.x = cur.jaw;
    model.shade.flat.value = intro.flat; model.shade.split.value = cut ? 1 : 0;

    // --- visor: change pictures behind a blink
    const want: Show = pose.show;
    const blinking = now > blinkAt && now < blinkAt + 130;
    if (now > blinkAt + 130) blinkAt = now + 2200 + Math.random() * 4300;
    shut = mix(shut, want !== shown ? 1 : 0, ease(20));
    if (want !== shown && shut > 0.9) shown = want;
    const wide = since(cue.look) < 0.75;
    const tired = !alert && ptr.at > 0 && pose.follow > 0.8 ? 7 : 0;
    const lidTo = lit < 0.05 ? 0 : wide ? -23 : pokes >= 3 && since(pokedAt) < 1.6 ? 13 : pose.lid + tired;
    cur.lid += (lidTo - cur.lid) * ease(16);
    visor.show = shown;
    visor.x = cur.ex * lit; visor.y = cur.ey * lit;
    visor.lid = blinking && shown === "eyes" && lit > 0.5 ? 29 : cur.lid;
    visor.shut = Math.max(shut, blinking && shown === "scan" ? 0.95 : 0);
    visor.bg = `#${cBg.getHexString()}`; visor.fg = `#${cFg.getHexString()}`;
    // repaint the screen only when the picture on it has changed
    const look = `${shown}${visor.x.toFixed(2)}${visor.y.toFixed(2)}${visor.lid.toFixed(1)}${visor.shut.toFixed(2)}${visor.bg}${visor.fg}${shown === "eyes" || shown === "scan" ? "" : Math.floor(t * 60)}`;
    if (look !== painted) { painted = look; drawVisor(front.c, visor, t, font); front.tex.needsUpdate = true; }
    if (cur.sulk > 0.02 || Math.cos(facing) < 0.2) {
      drawVisor(rear.c, { ...visor, show: "text", text: sulking || cur.sulk > 0.3 ? "no." : "360", shut: 0, x: 0, y: 0 }, t, font);
      rear.tex.needsUpdate = true;
    }

    // --- the mess: drifting, then queueing, then in through the left cut
    let gone = 0;
    cards.mess.forEach((c, n) => {
      const on = pose.eat > 0 || (scenes[i].name === "mess" && e > 0.3);
      const f = span(pose.eat, n * 0.13, n * 0.13 + 0.35);
      if (f >= 1) gone++;
      c.visible = on && f < 1 && pose.make === 0;
      if (!c.visible) return;
      const a = n * 1.05 + 0.5, here = scenes[i].name === "mess" ? smooth(span(e, 0.3 + n * 0.06, 0.65 + n * 0.06)) : 0;
      c.scale.setScalar(Math.max(0.001, here));
      const fx = -240 - (n % 3) * 54, fy = (vw < 1000 ? 142 - n * 27 : 164 - n * 58) + Math.sin(t * 0.8 + n * 2) * 9, fz = 60 + Math.cos(a) * 90;
      const g = smooth(span(f, 0, 0.62)), s = span(f, 0.62, 1);
      c.position.set(mix(mix(fx, -205, g), 4, s * s), mix(fy, MOUTH_Y, g), mix(fz, 0, g));
      c.rotation.set(mix(1.1 + Math.sin(t * 0.6 + n) * 0.14, 0, g), mix(-0.35 + n * 0.12, 0, g), mix(Math.sin(t * 0.5 + n * 3) * 0.24 - 0.1, 0, g));
    });
    if (gone > eaten) cue.gulp = now;
    eaten = gone;
    // --- what comes out of the right cut
    cards.products.forEach((c, n) => {
      const f = span(pose.make, n * 0.2, n * 0.2 + 0.6);
      c.visible = f > 0;
      if (!c.visible) return;
      const s = smooth(span(f, 0, 0.45)), g = smooth(span(f, 0.35, 1));
      c.position.set(mix(mix(50, 215, s), 168 + (n === 1 ? 20 : 0), g), mix(SIDE_CUT_Y, 118 - n * 96, g), mix(0, 128, g));
      c.rotation.set(mix(0, 1.25, g), mix(0, 0.12, g), mix(0, 0.1 - n * 0.1, g));
    });

    // --- DASH: its modules go round the head
    cards.modules.forEach((c, n) => {
      c.visible = cur.orbit > n * 0.08 + 0.06;
      if (!c.visible) return;
      const a = (n / MODULES.length) * Math.PI * 2 + t * 0.32, r = 232;
      c.position.set(Math.sin(a) * r, Math.cos(a) * -46 - 12 + Math.sin(t + n) * 4, Math.cos(a) * r);
      c.rotation.set(Math.PI / 2, 0, -a * 0, "YXZ");
      eul.set(Math.PI / 2 - 0.08, Math.sin(a) * 0.55, 0, "YXZ");
      c.setRotationFromEuler(eul);
      c.scale.setScalar(Math.max(0.001, smooth(span(cur.orbit, n * 0.08, 0.5 + n * 0.08))));
    });

    // --- TM360: a dial of the day. It runs back to nothing, then fills as the robot turns.
    ring.visible = cur.dial > 0.02;
    if (ring.visible) {
      qa.setFromEuler(eul.set(0.32, 0, -0.08, "XYZ"));
      const round = about < 0.14 ? 1 - about / 0.14 : smooth(span(about, 0.14, 1));
      for (let n = 0; n < TICKS; n++) {
        const a = (n / TICKS) * Math.PI * 2, r = 236;
        const big = n % 6 === 0, done = n / TICKS <= round;
        const tall = (big ? 34 : 16) + (done ? 16 + 10 * Math.abs(Math.sin(n * 1.7)) : 0);
        v3.set(Math.sin(a) * r, 0, Math.cos(a) * r).applyQuaternion(qa);
        q.setFromAxisAngle(up, a).premultiply(qa);
        sc.set(done ? 1.35 : 0.8, tall * smooth(clamp(cur.dial * 1.6 - (n / TICKS) * 0.6)) + 0.001, 1);
        ring.setMatrixAt(n, m4.compose(v3, q, sc));
      }
      ring.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
    cost = mix(cost, performance.now() - began, 0.05);
  }

  // sharp by default; on a weak chip it may soften, but never enough to show jagged edges
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const soft = Math.min(dpr, 1.4);
  resize();
  scan();
  await renderer.compileAsync(scene, camera);
  last = performance.now();
  frame(last);
  await breathe();
  addEventListener("resize", resize);
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerdown", onDown, { passive: true });

  // the paper and the product cards are first needed further down: make them in quiet moments, after the opening
  const quiet = () => new Promise<void>((ok) => ("requestIdleCallback" in window ? requestIdleCallback(() => ok(), { timeout: 400 }) : setTimeout(ok, 40)));
  void (async () => {
    while (!dead && root.classList.contains("intro")) await new Promise((ok) => setTimeout(ok, 150));
    for (const { kind, make } of cardJobs(font)) {
      await quiet();
      if (dead) return;
      const c = make();
      (kind === "modules" ? rig : turn).add(c);
      renderer.initTexture((c.material as THREE.MeshStandardMaterial[])[1].map!);
      if (!cards[kind].length) await renderer.compileAsync(c, camera, scene);
      cards[kind].push(c);
    }
  })();

  return {
    /** Draw one frame. The page calls this after everything else has moved. */
    frame,
    /** Call after a page change: the sections are different now. */
    rescan() { forgetBoxes(); scan(); resize(); },
    intro,
    stats: () => ({ at: [Math.round(place.x), Math.round(place.y), Math.round(place.size)], ms: +slow.toFixed(1), cpu: +cost.toFixed(2), dpr, canvas: [canvas.width, canvas.height], calls: renderer.info.render.calls, tris: renderer.info.render.triangles }),
    stop() {
      dead = true;
      offCue();
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      renderer.dispose();
    },
  };
}

export type Robot = Awaited<ReturnType<typeof startRobot>>;
