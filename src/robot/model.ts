import * as THREE from "three";
import { FACE } from "@/brand/geometry";

/**
 * The logo as a solid object. Every outline below is the 2D logo's own outline
 * (same numbers as brand/geometry.ts), pushed back 150 units. Model space is the
 * logo's units with the centre of the face at 0,0 and y pointing up.
 */
const CX = 163, CY = 124;
export const DEPTH = 150;
export const FRONT = DEPTH / 2;
/** Height of the two cuts, in model space. */
export const MOUTH_Y = CY - 175.95;
export const SIDE_CUT_Y = CY - 91.05;

type Step =
  /** Two straight edges meeting at a right angle, rounded by r. */
  | ["corner", number, number, number]
  /** Quadratic curve: start, control, end. */
  | ["curve", number, number, number, number, number, number]
  /** Centre, radius, from angle, to angle (radians, y up). */
  | ["arc", number, number, number, number, number];
type Outline = { at: THREE.Vector2; out: THREE.Vector2 }[];

const FINE = 16;
const V2 = (x: number, y: number) => new THREE.Vector2(x - CX, CY - y);

/**
 * A closed outline as points that each know exactly which way they face. Every corner is
 * a real curve, so the light rolls round the edges instead of breaking on them.
 */
function outline(steps: Step[]): Outline {
  const ends = steps.map((s) => {
    if (s[0] === "corner") { const v = V2(s[1], s[2]); return [v, v]; }
    if (s[0] === "curve") return [V2(s[1], s[2]), V2(s[5], s[6])];
    const c = V2(s[1], s[2]), on = (a: number) => new THREE.Vector2(c.x + Math.cos(a) * s[3], c.y + Math.sin(a) * s[3]);
    return [on(s[4]), on(s[5])];
  });
  const pts: Outline = [];
  const add = (at: THREE.Vector2, along: THREE.Vector2) => {
    if (pts.length && pts[pts.length - 1].at.distanceTo(at) < 1e-3) return;
    along.normalize();
    pts.push({ at, out: new THREE.Vector2(along.y, -along.x) });
  };
  steps.forEach((s, i) => {
    if (s[0] === "corner") {
      const v = ends[i][0], r = s[3];
      const inn = v.clone().sub(ends[(i + steps.length - 1) % steps.length][1]).normalize();
      const out = ends[(i + 1) % steps.length][0].clone().sub(v).normalize();
      const c = v.clone().addScaledVector(inn, -r).addScaledVector(out, r);
      for (let k = 0; k <= FINE; k++) {
        const a = (k / FINE) * (Math.PI / 2), co = Math.cos(a), si = Math.sin(a);
        add(c.clone().addScaledVector(out, -r * co).addScaledVector(inn, r * si), out.clone().multiplyScalar(si).addScaledVector(inn, co));
      }
    } else if (s[0] === "curve") {
      const a = ends[i][0], b = V2(s[3], s[4]), c = ends[i][1];
      for (let k = 0; k <= FINE * 1.5; k++) {
        const t = k / (FINE * 1.5), q = 1 - t;
        add(new THREE.Vector2(q * q * a.x + 2 * q * t * b.x + t * t * c.x, q * q * a.y + 2 * q * t * b.y + t * t * c.y), new THREE.Vector2(q * (b.x - a.x) + t * (c.x - b.x), q * (b.y - a.y) + t * (c.y - b.y)));
      }
    } else {
      const c = V2(s[1], s[2]), turn = s[5] - s[4], n = Math.max(6, Math.ceil((Math.abs(turn) / Math.PI) * FINE * 2));
      for (let k = 0; k <= n; k++) {
        const a = s[4] + (turn * k) / n, d = Math.sign(turn);
        add(new THREE.Vector2(c.x + Math.cos(a) * s[3], c.y + Math.sin(a) * s[3]), new THREE.Vector2(-Math.sin(a) * d, Math.cos(a) * d));
      }
    }
  });
  if (pts[0].at.distanceTo(pts[pts.length - 1].at) < 1e-3) pts.pop();
  if (THREE.ShapeUtils.area(pts.map((p) => p.at)) < 0) { pts.reverse(); for (const p of pts) p.out.negate(); }
  return pts;
}

/** Pushes an outline back into a solid with a round edge front and rear. */
function solid(line: Outline, depth: number, edge: number, rings = 7) {
  const n = line.length, half = depth / 2, pos: number[] = [], nor: number[] = [], idx: number[] = [];
  const ring = (a: number, side: 1 | -1) => {
    const inset = edge * (1 - Math.cos(a)), z = side * (half - edge + edge * Math.sin(a));
    for (const p of line) {
      pos.push(p.at.x - p.out.x * inset, p.at.y - p.out.y * inset, z);
      nor.push(p.out.x * Math.cos(a), p.out.y * Math.cos(a), side * Math.sin(a));
    }
  };
  for (let k = rings; k >= 0; k--) ring((k / rings) * (Math.PI / 2), -1);
  for (let k = 0; k <= rings; k++) ring((k / rings) * (Math.PI / 2), 1);
  const total = 2 * (rings + 1);
  for (let r = 0; r < total - 1; r++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, a = r * n + i, b = r * n + j, c = (r + 1) * n + j, d = (r + 1) * n + i;
    idx.push(a, b, c, a, c, d);
  }
  // front and back are truly flat
  const lid = line.map((p) => p.at.clone().addScaledVector(p.out, -edge)), tris = THREE.ShapeUtils.triangulateShape(lid, []);
  for (const side of [1, -1] as const) {
    const base = pos.length / 3;
    for (const p of lid) { pos.push(p.x, p.y, side * half); nor.push(0, 0, side); }
    for (const [a, b, c] of tris) idx.push(base + a, base + (side > 0 ? b : c), base + (side > 0 ? c : b));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

const { visor: V, cutLeft: CL, cutRight: CR } = FACE;
const vr = V.r, vy = V.y + V.h / 2, vl = V.x + vr, vR = V.x + V.w - vr;
/** How round the edges are, and the corners of the outline: never tighter than the edge, or it would fold over itself. */
const EDGE = 10, R = 10.8;
// the tip where the right cut meets the visor
const tipY = CR.y - R, tipX = vR + Math.sqrt((vr + R) ** 2 - (tipY - vy) ** 2), tipAngle = Math.atan2(vy - tipY, tipX - vR);
const CROWN: Step[] = [
  ["curve", 43.4, 52, 43.4, 0, 95.4, 0], ["curve", 230.6, 0, 282.6, 0, 282.6, 52], ["corner", 282.6, CR.y, R],
  ["arc", tipX, tipY, R, Math.PI * 1.5, Math.PI + tipAngle], ["arc", vR, vy, vr, tipAngle, Math.PI / 2], ["arc", vl, vy, vr, Math.PI / 2, Math.PI * 1.5],
  ["corner", 282.6, V.y + V.h, R],
];
const CHIN: Step[] = [["curve", 282.6, 196, 282.6, 248, 230.6, 248], ["curve", 95.4, 248, 43.4, 248, 43.4, 196]];
const lip = CL.y, gum = CL.y + CL.h, mouthEnd = CL.x + CL.w;

/**
 * How dark it gets inside the cuts, worked out from the shape itself instead of a shadow map:
 * softer, never jagged, and about half the cost of the whole robot. `split` opens the far end of the mouth.
 */
function shadeCuts(m: THREE.Material) {
  const u = { flat: { value: 0 }, split: { value: 0 } };
  const f = (v: number) => v.toFixed(2);
  const side = 282.6 - CX - EDGE, deep = FRONT - EDGE;
  m.onBeforeCompile = (s) => {
    s.uniforms.uFlat = u.flat; s.uniforms.uSplit = u.split;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vAt; uniform float uFlat; uniform float uSplit;
float open01(float d, float gap) { d = max(d, 0.0); return 1.0 - d / sqrt(d * d + gap * gap); }
float cutLight() {
  float z = ${f(deep)} - abs(vAt.z), v = 1.0;
  if (vAt.y < ${f(CY - CL.y + 0.6)} && vAt.y > ${f(CY - CL.y - CL.h - 0.6)} && vAt.x < ${f(mouthEnd - CX + 1)} + uSplit * 60.0) {
    float d = min(min(z, vAt.x + ${f(side)}), uSplit > 0.5 ? ${f(side)} - vAt.x : 1000.0);
    v = open01(d, ${f(CL.h * 1.5)});
  } else if (vAt.y < ${f(CY - CR.y + 0.6)} && vAt.y > ${f(CY - CR.y - CR.h - 0.6)} && vAt.x > ${f(tipX - CX - R)} && vAt.x < ${f(side + EDGE - 0.2)}) {
    v = open01(min(z, ${f(side)} - vAt.x), ${f(CR.h * 1.5)});
  } else if (abs(vAt.x) < ${f(V.w / 2 + 0.6)} && vAt.y > ${f(CY - V.y - V.h - 0.6)} && vAt.y < ${f(CY - V.y + 0.6)}) {
    v = 1.0 - 0.75 * clamp(z / 12.0, 0.0, 1.0);
  }
  return mix(0.08 + 0.92 * v, 1.0, uFlat);
}`).replace("#include <opaque_fragment>", "outgoingLight *= cutLight();\n#include <opaque_fragment>");
  };
  return u;
}

export function buildModel() {
  const body = new THREE.MeshPhysicalMaterial({ color: "#f3f2dd", emissive: "#f3f2dd", emissiveIntensity: 1, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.28 });
  const glass = new THREE.MeshStandardMaterial({ color: "#050505", emissive: "#ffffff", emissiveIntensity: 1, roughness: 0.12 });
  const inner = new THREE.MeshStandardMaterial({ color: "#060606", roughness: 0.6 });
  const shade = shadeCuts(body);
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => new THREE.Mesh(g, m);

  // the S, in one piece, with both cuts going right through
  const whole = mesh(solid(outline([...CROWN, ...CHIN, ["corner", 43.4, gum, R], ["corner", mouthEnd, gum, 6], ["corner", mouthEnd, lip, 6], ["corner", 43.4, lip, R]]), DEPTH, EDGE), body);
  // the same head once the mouth has been cut all the way across
  const upper = mesh(solid(outline([...CROWN, ["corner", 282.6, lip, R], ["corner", 43.4, lip, R]]), DEPTH, EDGE), body);
  const jaw = mesh(solid(outline([["corner", 43.4, gum, R], ["corner", 282.6, gum, R], ...CHIN]), DEPTH, EDGE), body);
  upper.visible = jaw.visible = false;

  const ear = (l: boolean) => {
    const x = (v: number) => (l ? v : 326 - v);
    return mesh(solid(outline([["corner", x(31.1), 100.4, 8], ["curve", x(17), 100.4, x(0), 100.4, x(0), 117.4], ["curve", x(0), 142.4, x(0), 159.4, x(17), 159.4], ["corner", x(31.1), 159.4, 8]]), 74, 7), body);
  };
  const earL = ear(true), earR = ear(false);
  // short pins hold the ears on; the logo leaves a gap there, so they stay dark
  const pin = (x: number) => { const p = mesh(new THREE.CylinderGeometry(11, 11, 26, 20).rotateZ(Math.PI / 2), inner); p.position.set(x, CY - 130, 0); return p; };
  const pins = [pin(37 - CX), pin(289 - CX)];

  // visor: a glass plug set back inside the opening, with a screen on the front and one on the back
  const pill = new THREE.Shape();
  pill.absarc(V.w / 2 - vr, 0, vr - 0.3, -Math.PI / 2, Math.PI / 2, false);
  pill.absarc(-(V.w / 2 - vr), 0, vr - 0.3, Math.PI / 2, Math.PI * 1.5, false);
  const plug = mesh(new THREE.ExtrudeGeometry(pill, { depth: DEPTH - 44, bevelEnabled: false, curveSegments: 22 }).translate(0, 0, -(DEPTH - 44) / 2), inner);
  const face = new THREE.ShapeGeometry(pill, 28);
  const p = face.attributes.position, uv = face.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / V.w + 0.5, p.getY(i) / V.h + 0.5);
  const screen = new THREE.Mesh(face, glass);
  const backGlass = glass.clone();
  const back = new THREE.Mesh(face, backGlass);
  back.rotation.y = Math.PI;
  screen.position.z = FRONT - 21.5;
  back.position.z = -FRONT + 21.5;
  const visor = new THREE.Group();
  visor.position.set(0, CY - vy, 0);
  visor.add(plug, screen, back);

  const head = new THREE.Group();
  head.add(whole, upper, jaw, earL, earR, ...pins, visor);
  return { head, whole, upper, jaw, body, shade, glass, backGlass };
}

/* ---------- flat things that fly around it ---------- */

const INK = "#0b0b0b", CREAM = "#f3f2dd";
type Draw = (c: CanvasRenderingContext2D, w: number, h: number, f: (size: number, weight?: number) => void) => void;

const line = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h = 12) => c.fillRect(x, y, w, h);

/** Six kinds of mess: the places work goes to get lost. */
const MESS: { paper: string; draw: Draw }[] = [
  { paper: "#ffffff", draw: (c, w, h, f) => { c.fillStyle = "#d9d8c6"; c.fillRect(0, 0, w, 52); for (let x = 86; x < w; x += 86) c.fillRect(x, 0, 3, h); for (let y = 52; y < h; y += 46) c.fillRect(0, y, w, 3); c.fillStyle = INK; f(27, 600); [["Room 2?", 0, 0], ["#REF!", 2, 1], ["ask Ravi", 1, 3], ["v7_final", 3, 4], ["???", 4, 2]].forEach(([t, x, y]) => c.fillText(t as string, 8 + +x * 86, 86 + +y * 46)); } },
  { paper: "#e9e8d4", draw: (c, w, _h, f) => { const b = (x: number, y: number, bw: number, t: string, me = false) => { c.fillStyle = me ? INK : "#fff"; c.beginPath(); c.roundRect(x, y, bw, 58, 24); c.fill(); c.fillStyle = me ? CREAM : INK; f(27, 550); c.fillText(t, x + 20, y + 38); }; b(24, 26, 270, "is this approved?"); b(24, 96, 170, "which one"); b(w - 254, 166, 230, "the other one", true); b(24, 236, 300, "ok sending it again"); } },
  { paper: "#fbe27a", draw: (c, _w, _h, f) => { c.fillStyle = INK; f(62, 700); ["Call vendor", "back!! (which", "vendor?)"].forEach((t, i) => c.fillText(t, 36, 104 + i * 80)); } },
  { paper: "#ffffff", draw: (c, w, h, f) => { c.fillStyle = INK; f(46, 800); c.fillText("Invoice", 34, 70); c.fillStyle = "#c9c8b5"; for (let i = 0; i < 5; i++) { line(c, 34, 112 + i * 36, 230 - (i % 3) * 40); line(c, w - 110, 112 + i * 36, 76); } c.save(); c.translate(w - 150, h - 72); c.rotate(-0.2); c.strokeStyle = "#c33"; c.lineWidth = 6; c.strokeRect(-104, -32, 216, 60); c.fillStyle = "#c33"; f(36, 800); c.fillText("PAID TWICE?", -92, 12); c.restore(); } },
  { paper: "#ffffff", draw: (c, w, h, f) => { c.fillStyle = INK; c.fillRect(0, 0, w, 66); c.fillStyle = CREAM; f(34, 700); c.fillText("Friday", 24, 46); [[84, "Shoot"], [84, "Shoot (other)"], [174, "Room 2"], [174, "Room 2"], [264, "??"]].forEach(([y, t], i) => { c.fillStyle = i % 2 ? "#bdbcaa" : "#deddc9"; c.fillRect(i % 2 ? w / 2 + 6 : 16, +y, w / 2 - 22, 76); c.fillStyle = INK; f(27, 650); c.fillText(t as string, (i % 2 ? w / 2 : 10) + 22, +y + 46); }); void h; } },
  { paper: "#e9e8d4", draw: (c, w, _h, f) => { c.fillStyle = INK; f(34, 750); c.fillText("Re: Re: Fwd: Re: hours", 28, 62); c.fillStyle = "#bdbcaa"; for (let i = 0; i < 6; i++) line(c, 28, 100 + i * 34, w - 70 - ((i * 73) % 190)); } },
];

const PRODUCTS: { paper: string; name: string }[] = [
  { paper: "#9a6bff", name: "DASH" }, { paper: "#22d3ff", name: "HyperCut" }, { paper: "#fbbf24", name: "TM360" },
];
export const MODULES = ["Leave", "Rooms", "Orders", "Visitors", "Bills", "Desk"];

/** A sheet of card: edges first, then the two printed faces, so it draws in two goes instead of six. */
function slab(w: number, d: number) {
  const g = new THREE.BoxGeometry(w, 3, d), i = [...g.index!.array];
  g.setIndex([...i.slice(0, 12), ...i.slice(24, 36), ...i.slice(12, 24)]);
  g.clearGroups();
  g.addGroup(0, 24, 0);
  g.addGroup(24, 12, 1);
  return g;
}

function card(font: string, w: number, d: number, paper: string, draw: Draw) {
  const px = 480, py = Math.round((px * d) / w);
  const cv = document.createElement("canvas");
  cv.width = px; cv.height = py;
  const c = cv.getContext("2d")!;
  c.fillStyle = paper;
  c.fillRect(0, 0, px, py);
  draw(c, px, py, (size, weight = 600) => { if ("fontStretch" in c) c.fontStretch = "condensed"; c.font = `${weight} ${size}px ${font}`; });
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const side = new THREE.MeshStandardMaterial({ color: paper, roughness: 0.8 });
  // toned down so paper under the key light still reads as its own colour
  const top = new THREE.MeshStandardMaterial({ map, color: "#dedede", roughness: 0.75 });
  const m = new THREE.Mesh(slab(w, d), [side, top]);
  m.visible = false;
  return m;
}

/** Everything that flies round the head, as a list of things still to be made: each takes a moment, so they're made one at a time. */
export function cardJobs(font: string) {
  const named = (name: string, paper: string, ink: string, w: number, d: number) => card(font, w, d, paper, (c, pw, ph, f) => {
    c.fillStyle = ink;
    f(184, 880);
    const s = Math.min(184, (184 * pw * 0.84) / c.measureText(name).width);
    f(s, 880);
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(name, pw / 2, ph / 2 + s * 0.05);
  });
  return [
    ...MESS.map((k) => ({ kind: "mess" as const, make: () => card(font, 118, 88, k.paper, k.draw) })),
    ...PRODUCTS.map((p) => ({ kind: "products" as const, make: () => named(p.name, p.paper, INK, 128, 74) })),
    ...MODULES.map((m) => ({ kind: "modules" as const, make: () => named(m, CREAM, INK, 92, 50) })),
  ];
}

export const TICKS = 72;
export function buildRing() {
  const ring = new THREE.InstancedMesh(new THREE.BoxGeometry(5, 1, 5), new THREE.MeshStandardMaterial({ color: INK, roughness: 0.5 }), TICKS);
  ring.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  ring.visible = false;
  ring.frustumCulled = false;
  return ring;
}

/** A small photo studio: one big softbox overhead, two strips at the sides, dark everywhere else. */
export function studio(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  const box = (w: number, h: number, x: number, y: number, z: number, power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.16, 0.16, 0.15), side: THREE.BackSide })));
  box(9, 6, -3, 9, 5, 7);
  box(2, 10, -10, 1, 4, 5);
  box(1.4, 9, 10, 2, 1, 8);
  box(12, 3, 0, -8, 5, 0.9);
  const gen = new THREE.PMREMGenerator(renderer);
  const env = gen.fromScene(s, 0.025).texture;
  gen.dispose();
  return env;
}
