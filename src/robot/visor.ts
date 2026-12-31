import { FACE } from "@/brand/geometry";

/** What the visor can show. "eyes" is the logo. */
export type Show = "eyes" | "tiles" | "wave" | "scan" | "text";

export type Visor = {
  show: Show;
  text: string;
  /** Where the eyes look, -1..1 each way. */
  x: number;
  y: number;
  /** Lid travel in logo units: 0 is the logo, positive is more shut, negative is wider. */
  lid: number;
  /** 0 open, 1 closed. Used to change pictures behind a blink. */
  shut: number;
  bg: string;
  fg: string;
};

const V = FACE.visor, E = FACE.eyes;
export const VISOR_PX = { w: 640, h: Math.round((640 * V.h) / V.w) };
const S = VISOR_PX.w / V.w;

function eye(c: CanvasRenderingContext2D, x: number) {
  const y = E.y - V.y, l = E.lid - V.y, m = x + E.w / 2, r = x + E.w, b = y + E.h;
  c.beginPath();
  c.moveTo(x, l);
  c.quadraticCurveTo(x, y, m, y);
  c.quadraticCurveTo(r, y, r, l);
  c.quadraticCurveTo(r, b, m, b);
  c.quadraticCurveTo(x, b, x, l);
  c.fill();
}

export function drawVisor(c: CanvasRenderingContext2D, v: Visor, t: number, font: string) {
  c.setTransform(S, 0, 0, S, 0, 0);
  c.fillStyle = v.bg;
  c.fillRect(0, 0, V.w, V.h);
  c.fillStyle = v.fg;
  if (v.shut > 0.01) {
    const k = Math.max(0.02, 1 - v.shut);
    c.transform(1, 0, 0, k, 0, (V.h / 2) * (1 - k));
  }
  const w = V.w, h = V.h;

  if (v.show === "eyes") {
    c.save();
    c.translate(v.x * 13, v.y * 6);
    eye(c, E.left - V.x);
    eye(c, E.right - V.x);
    c.restore();
    c.fillStyle = v.bg;
    c.fillRect(0, -30, w, E.lid - V.y + 30 + v.lid);
  } else if (v.show === "tiles") {
    // four requests; each one drops, gets its tick, and makes room for the next
    const beat = t * 0.9, on = Math.floor(beat) % 4, k = beat % 1;
    for (let i = 0; i < 4; i++) {
      const active = i === on, lift = active ? Math.sin(Math.min(1, k * 1.6) * Math.PI) * 7 : 0;
      const x = w / 2 - 66 + i * 34 + v.x * 6, y = h / 2 - 15 - lift + v.y * 3;
      c.fillStyle = v.fg;
      c.beginPath();
      c.roundRect(x, y, 30, 30, 7);
      c.fill();
      if (active && k > 0.3) {
        const q = Math.min(1, (k - 0.3) / 0.25);
        c.strokeStyle = v.bg; c.lineWidth = 4.6; c.lineCap = "round"; c.lineJoin = "round";
        c.beginPath(); c.moveTo(x + 8, y + 16);
        const a = Math.min(1, q / 0.4), b = Math.max(0, (q - 0.4) / 0.6);
        c.lineTo(x + 8 + 5 * a, y + 16 + 5 * a);
        if (b > 0) c.lineTo(x + 13 + 9 * b, y + 21 - 11 * b);
        c.stroke();
      }
    }
  } else if (v.show === "wave") {
    const n = 27;
    for (let i = 0; i < n; i++) {
      const e = Math.sin((i / (n - 1)) * Math.PI) ** 0.6;
      const a = Math.abs(Math.sin(i * 0.9 + t * 5.2) * Math.cos(i * 0.37 - t * 3.1) + 0.35 * Math.sin(i * 2.1 + t * 7));
      const bh = 4 + a * e * 40;
      c.beginPath();
      c.roundRect(15 + i * 5.4, h / 2 - bh / 2, 3.2, bh, 1.6);
      c.fill();
    }
  } else if (v.show === "scan") {
    const x = w / 2 + v.x * 52;
    c.beginPath(); c.arc(x, h / 2, 27, 0, 7); c.fill();
    c.fillStyle = v.bg;
    c.beginPath(); c.arc(x + v.x * 7, h / 2 + v.y * 6, 11, 0, 7); c.fill();
  } else {
    if ("fontStretch" in c) c.fontStretch = "extra-condensed";
    c.font = `880 52px ${font}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(v.text, w / 2, h / 2 + 3);
  }
}
