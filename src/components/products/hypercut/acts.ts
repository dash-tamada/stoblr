import { clamp, DRIFT, ease, FRAME_Y, frameParts, KEYS, mix, rampY, SAID, SHAPES, span, TRACKS, type ShotName } from "./plan";

/**
 * What each picture does as the playhead crosses it. Every act is a plain function of where the
 * playhead is, so scrolling back plays it backwards. Only transforms and opacity are ever
 * written, and only when they change.
 */

export type Act = (x: number) => void;
type El = SVGElement | HTMLElement;

const written = new WeakMap<El, { t?: string; o?: string; v?: string }>();
const memo = (el: El) => { let m = written.get(el); if (!m) written.set(el, (m = {})); return m; };
export const put = (el: El, t: string) => { const m = memo(el); if (m.t !== t) { m.t = t; el.style.transform = t; } };
export const fade = (el: El, o: number) => { const v = o <= 0 ? "0" : o >= 1 ? "1" : o.toFixed(2), m = memo(el); if (m.o !== v) { m.o = v; el.style.opacity = v; } };
export const show = (el: El, on: boolean) => { const v = on ? "" : "hidden", m = memo(el); if (m.v !== v) { m.v = v; el.style.visibility = v; } };
/** Hand an element back to the stylesheet. */
export const release = (el: El) => { written.delete(el); el.style.transform = el.style.opacity = el.style.visibility = ""; };
const n = (v: number) => v.toFixed(2);
/** Squash or stretch upright about the line y. */
const tall = (y: number, s: number, x = 0) => `translate(${n(x)}px,${n(y * (1 - s))}px) scale(1,${s.toFixed(3)})`;
/** Goes a little past the mark and comes back. */
const spring = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3) * Math.cos(t * 5.2));

export function direct(svg: SVGSVGElement, name: ShotName, snip: (id: string, done: boolean) => void): Act {
  const all = (part: string, from: Element = svg) => [...from.querySelectorAll<SVGElement>(`[data-part="${part}"]`)];
  const num = (el: SVGElement, key: string) => Number(el.dataset[key]);

  switch (name) {
    case "tracks": {
      const rows = TRACKS.map(([, , a, b], i) => {
        const row = svg.querySelector<SVGElement>(`[data-row="${i}"]`)!;
        return { i, a, b, row, waste: all("waste", row)[0], right: all("right", row)[0] };
      });
      return (x) => rows.forEach(({ i, a, b, row, waste, right }) => {
        put(row, `translateX(${n((1 - ease(span(x, -500 + i * 34, -190 + i * 34))) * (150 + i * 85))}px)`);
        const drop = span(x, b + 6, b + 78), shut = ease(span(x, b + 34, b + 118));
        put(waste, `translate(${n(-drop * 14)}px,${n(drop * drop * 86)}px)`); fade(waste, 1 - drop);
        put(right, `translateX(${n(shut * (a - b + 5))}px)`);
        snip(`t${i}`, x > b + 6);
      });
    }
    case "keys": {
      const rider = all("rider")[0], keys = all("key");
      return (x) => {
        const at = clamp(x, KEYS[0][0], KEYS[3][0]), y = rampY(at), slope = rampY(at + 6) - rampY(at - 6);
        put(rider, `translate(${n(at)}px,${n(y)}px) rotate(${n(clamp(slope * 1.3, -14, 14))}deg)`);
        keys.forEach((k, i) => put(k, `scale(${(0.72 + 0.28 * spring(span(x, KEYS[i][0] - 14, KEYS[i][0] + 70)) + 0.34 * Math.sin(Math.PI * span(x, KEYS[i][0] - 30, KEYS[i][0] + 70))).toFixed(3)})`));
      };
    }
    case "multicam": {
      const cams = all("cam"), sync = all("sync")[0], picks = all("pick");
      return (x) => {
        cams.forEach((c, i) => put(c, `translateX(${n(DRIFT[i] * (1 - spring(span(x, 60 + i * 46, 210 + i * 46))))}px)`));
        fade(sync, span(x, 262, 300));
        picks.forEach((p) => fade(p, span(x, num(p, "x") + 40, num(p, "x") + 56)));
        snip("sync", x > 262);
      };
    }
    case "reel": {
      const plank = all("plank")[0], film = all("film")[0], roll = all("roll")[0];
      return (x) => {
        const small = ease(span(x, 120, 250)), level = spring(span(x, 170, 380));
        put(plank, `translate(220px,390px) rotate(${n(mix(-11.5, 0, level))}deg)`);
        put(film, `translate(-110px,-10px) scale(${mix(1, 0.42, small).toFixed(3)})`);
        put(roll, `translateY(-134px) rotate(${n(x * 0.32)}deg)`);
      };
    }

    case "delete":
    case "fillers": {
      const words = SAID.filter((w) => w.shot === name).map((w) => {
        const el = svg.querySelector<SVGElement>(`[data-word="${w.id}"]`)!;
        return { w, el, bars: all("bars", el)[0], text: all("text", el)[0], strike: all("strike", el)[0] };
      });
      return (x) => {
        let open = 0; // how much waste to the left hasn't closed up yet
        for (const { w, el, bars, text, strike } of words) {
          const at = w.x + open, heard = ease(span(x, at - 20, at + w.w * 0.86));
          if (text) { fade(bars, heard < 1 ? 1 : 0); put(bars, tall(328, 1 - heard * 0.96)); fade(text, span(heard, 0.12, 0.5)); put(text, tall(410, 0.2 + 0.8 * heard)); }
          let drop = 0;
          if (w.cut) {
            // a pause has nothing to read, so it goes as soon as the word before it has closed
            const go = w.text ? at + w.w : at + w.w + 300;
            const struck = span(x, go, go + 60);
            drop = span(x, go + 74, go + 130);
            const shut = ease(span(x, go + 92, go + 214));
            put(strike, `translateX(${n(-14 * (1 - struck))}px) scale(${struck.toFixed(3)},1)`);
            fade(el, 1 - drop); show(el, drop < 1);
            snip(w.id, x > go + 74);
            open += w.cut * (1 - shut);
          }
          put(el, `translate(${n(at - w.x)}px,${n(drop * drop * 70)}px)`);
        }
      };
    }
    case "tongues": {
      const bars = all("bars")[0], words = all("tongue");
      return (x) => {
        const heard = ease(span(x, 0, 190)), i = x < 320 ? 0 : x < 420 ? 1 : x < 520 ? 2 : 3;
        put(bars, tall(328, 1 - heard * 0.96)); fade(bars, heard < 1 ? 1 : 0);
        words.forEach((w, k) => { fade(w, k !== i ? 0 : k ? 1 : span(heard, 0.12, 0.5)); if (!k) put(w, tall(410, 0.2 + 0.8 * heard)); });
      };
    }
    case "laptop": {
      const heard = all("heard"), typed = all("typed");
      return (x) => heard.forEach((h, i) => {
        const t = span(x, num(h, "x"), num(h, "x") + num(h, "w"));
        fade(h, t < 1 ? 1 : 0); put(h, `translateX(${n(num(h, "w") * t)}px) scale(${(1 - t).toFixed(3)},1)`);
        put(typed[i], `scale(${t.toFixed(3)},1)`);
      });
    }

    case "wheels": {
      const rings = all("ring"), pucks = all("puck"), scope = all("scope");
      const to: [number, number, number][] = [[-22, 24, -70], [18, -14, 50], [30, -26, 120]];
      return (x) => {
        rings.forEach((r, i) => {
          const e = ease(span(x, i * 214 - 150, i * 214 + 190)), [dx, dy, turn] = to[i];
          put(r, `rotate(${n(turn * 1.8 * e - turn * 0.8)}deg)`);
          put(pucks[i], `translate(${n(dx * e)}px,${n(dy * e)}px)`);
        });
        scope.forEach((s, i) => put(s, `scale(1,${mix(0.3, 1, spring(span(x, 560 + i * 60, 760 + i * 60))).toFixed(3)})`));
      };
    }
    case "mixer": {
      const levels = all("level"), faders = all("fader"), noise = all("noise")[0], clean = all("clean")[0];
      const from = [0.42, 1.24, 0.62, 1.12, 0.3], cap = [60, 150, 84, 128, 40], start = [170, 40, 150, 60, 190];
      return (x) => {
        levels.forEach((l, i) => {
          const e = spring(span(x, i * 62 - 30, i * 62 + 170));
          put(l, `translateY(314px) scale(1,${mix(from[i], 1, e).toFixed(3)})`);
          put(faders[i], `translateY(${n(mix(start[i], cap[i], e))}px)`);
        });
        const quiet = span(x, 190, 330);
        fade(noise, 1 - quiet); fade(clean, quiet);
      };
    }
    case "title": {
      const bar = all("bar")[0], letters = all("letters"), under = all("under")[0];
      return (x) => {
        put(bar, `scale(${ease(span(x, -170, 120)).toFixed(3)},1)`);
        letters.forEach((l, i) => { const e = span(x, i * 150 - 20, i * 150 + 130); fade(l, e * 2.4); put(l, `translateY(${n((1 - spring(e)) * 74)}px)`); });
        const e = ease(span(x, 260, 420));
        fade(under, span(e, 0, 0.4)); put(under, `translateY(${n((1 - e) * -56)}px)`);
      };
    }
    case "swap": {
      const a = all("fileA")[0], b = all("fileB")[0];
      return (x) => {
        const e = ease(span(x, 20, 330)), lift = Math.sin(e * Math.PI);
        put(a, `translate(${n(mix(100, 340, e))}px,${n(240 - lift * 58)}px) rotate(${n(lift * -5)}deg)`);
        put(b, `translate(${n(mix(340, 100, e))}px,${n(240 + lift * 58)}px) rotate(${n(lift * 5)}deg)`);
      };
    }

    case "reframe": {
      const follow = all("follow")[0], bob = all("bob")[0], wheels = all("wheel"), frame = all("frame");
      const cuts = [470, 610, 740];
      return (x) => {
        const at = clamp(x, 350, 808);
        let [w, h] = SHAPES[0];
        cuts.forEach((c, i) => { const e = spring(span(x, c - 34, c + 62)); w = mix(w, SHAPES[i + 1][0], e); h = mix(h, SHAPES[i + 1][1], e); });
        put(follow, `translate(${n(at)}px,430px)`);
        put(bob, `translateY(${n(-Math.abs(Math.sin(at / 34)) * 5)}px)`);
        wheels.forEach((o) => put(o, `rotate(${n((at / 31) * 57.3)}deg)`));
        frameParts({ x: at, y: FRAME_Y, w, h }, { w: 1000, h: 470 }).forEach((t, i) => put(frame[i], t));
        cuts.forEach((c, i) => snip(`f${i}`, x > c - 10));
      };
    }
    case "sources": {
      const slices = all("slice");
      return (x) => slices.forEach((s, i) => {
        const e = ease(span(x, 40 + i * 95, 210 + i * 95)), y0 = 14 + i * 156, y1 = 34 + i * 133;
        put(s, `translate(${n(mix(8, 316, e))}px,${n(mix(y0, y1, e) - Math.sin(e * Math.PI) * 24)}px) rotate(${n(Math.sin(e * Math.PI) * 5)}deg)`);
        snip(`s${i}`, x > 60 + i * 95);
      });
    }
    case "kits": {
      const blank = all("blank"), kit = all("kit");
      return (x) => kit.forEach((k, i) => {
        const e = ease(span(x, i * 128 - 20, i * 128 + 130)), turned = e > 0.5, wide = Math.max(0.02, Math.abs(1 - 2 * e)).toFixed(3);
        fade(k, turned ? 1 : 0); fade(blank[i], turned ? 0 : 1);
        put(k, `scale(${wide},1)`); put(blank[i], `scale(${wide},1)`);
      });
    }
    case "calendar": {
      const posts = all("post");
      return (x) => posts.forEach((p) => {
        const at = num(p, "x") * 0.37 + num(p, "y") * 14 - 70, e = span(x, at, at + 90);
        fade(p, e * 3); put(p, `translateY(${n((1 - spring(e)) * -90)}px)`);
      });
    }
  }
}
