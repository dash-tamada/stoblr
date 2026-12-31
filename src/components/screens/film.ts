import { LENGTH, PICKS } from "@/components/episode/sample";

/** The strip at the top of the HyperCut demo: small frames of the episode, and how loud it gets. Drawn once, as background pictures. */
const url = (box: string, art: string, more = "") => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"${more}>${art}</svg>`)}")`;

const man = (x: number, c: string) => `<path d="M${x - 9} 52v-14q0-10 9-10t9 10v14z" fill="${c}"/><circle cx="${x}" cy="20" r="7" fill="#0a2d36"/>`;
const FRAMES: Record<string, string> = {
  i: `<rect width="58" height="52" fill="#3a3932"/><path d="M18 22h22M22 31h14" stroke="#f3f2dd" stroke-width="4"/>`,
  c: `<rect width="58" height="52" fill="#3a3932"/><path d="M20 12h18M16 21h26M21 30h16M18 39h22" stroke="#b5b4a2" stroke-width="3"/>`,
  a: `<rect width="58" height="52" fill="#8b8a7c"/><circle cx="29" cy="24" r="12" fill="#f3f2dd"/><path d="M14 44h30" stroke="#3a3932" stroke-width="4"/>`,
  t: `<rect width="58" height="52" fill="#17808f"/><circle cx="17" cy="19" r="14" fill="#ffd79c"/>${man(18, "#e8705a")}${man(43, "#f3f2dd")}<path d="M0 44h58v8H0z" fill="#0a2d36"/>`,
  r: `<rect width="58" height="52" fill="#ffd79c"/><path d="M0 12h16v28H0zM40 6h18v34H40z" fill="#e8705a"/><path d="M0 40h58v12H0z" fill="#10404c"/>${man(28, "#f3f2dd")}<path d="M13 34h28l4 8H12z" fill="#22d3ff"/><circle cx="17" cy="44" r="5" fill="#0b0b0b"/><circle cx="41" cy="44" r="5" fill="#0b0b0b"/>`,
  k: `<rect width="58" height="52" fill="#ffd79c"/><path d="M0 0h58v9H0z" fill="#e8705a"/><path d="M21 42q-4 -16 5 -20l-1 -12l6 5h6l6 -5v13q-3 3 -5 5q3 8 1 14z" fill="#0a2d36"/><path d="M0 42h58v10H0z" fill="#17808f"/>`,
  l: `<rect width="58" height="52" fill="#ffb672"/><circle cx="44" cy="15" r="7" fill="#fff6d8"/><path d="M0 30h58v22H0z" fill="#1a8595"/><path d="M24 8q16 8 14 24H24z" fill="#f3f2dd"/><path d="M12 34h32q-4 8-12 8h-10q-8 0-10-8z" fill="#0a2d36"/>`,
};
const ROW = "irrtakkttalllltttc".split("").map((k, i) => `<g transform="translate(${i * 60} 0)">${FRAMES[k]}</g>`).join("");
export const FILM = url("0 0 1078 52", ROW, ' preserveAspectRatio="xMidYMid slice"');

export const LOUD = (() => {
  let d = "";
  for (let k = 0; k < 270; k++) {
    const s = ((k + 0.5) / 270) * LENGTH, near = PICKS.reduce((m, p) => Math.max(m, 1 - Math.abs(s - (p.at + p.end) / 2) / 70), 0);
    const h = 3 + 6 * Math.abs(Math.sin(k * 1.7) * Math.cos(k * 0.61)) + 13 * Math.max(0, near) * (0.6 + 0.4 * Math.abs(Math.sin(k * 2.3)));
    d += `M${k * 4 + 2} 24v-${h.toFixed(1)}`;
  }
  return url("0 0 1080 24", `<path d="${d}" stroke="#8b8a7c" stroke-width="2.4"/>`, ' preserveAspectRatio="none"');
})();
