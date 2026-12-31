// Writes every logo file from src/brand/geometry.ts, so the site and the files can't drift apart.
// Run with: npm run logo
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { FACE as F, LOCKUP_WIDTH, TILE as T, WORD } from "../src/brand/geometry.ts";

const INK = "#0b0b0b", CREAM = "#f3f2dd";
const root = process.cwd(), brand = join(root, "public", "brand"), app = join(root, "src", "app");
mkdirSync(brand, { recursive: true });

const n = (v) => +v.toFixed(2);
const { visor: v, cutRight: r, cutLeft: l, eyes: e } = F;
const cx = v.x + v.w - v.r, cy = v.y + v.r, right = 282.6;
const meet = n(cx + Math.sqrt(v.r ** 2 - (r.y - cy) ** 2));

// The head as one closed outline: the visor and both cuts are part of the edge, nothing is painted over.
const head = `M43.4 52Q43.4 0 95.4 0H230.6Q${right} 0 ${right} 52V${r.y}H${meet}A${v.r} ${v.r} 0 0 0 ${n(cx)} ${v.y}H${v.x + v.r}A${v.r} ${v.r} 0 0 0 ${v.x + v.r} ${n(v.y + v.h)}H${right}V196Q${right} 248 230.6 248H95.4Q43.4 248 43.4 196V${n(l.y + l.h)}H${n(l.x + l.w)}V${l.y}H43.4Z`;
const eye = (x) => `M${x} ${e.lid}H${n(x + e.w)}Q${n(x + e.w)} ${n(e.y + e.h)} ${n(x + e.w / 2)} ${n(e.y + e.h)}Q${x} ${n(e.y + e.h)} ${x} ${e.lid}Z`;
const openEye = (x) => {
  const m = n(x + e.w / 2), q = n(x + e.w), b = n(e.y + e.h);
  return `M${x} ${e.lid}Q${x} ${e.y} ${m} ${e.y}Q${q} ${e.y} ${q} ${e.lid}Q${q} ${b} ${m} ${b}Q${x} ${b} ${x} ${e.lid}Z`;
};
const face = [head, F.earLeft, F.earRight, eye(e.left), eye(e.right)].map((d) => `<path d="${d}"/>`).join("");
const letters = WORD.letters.map((c) => `<path fill-rule="evenodd" d="${c.d}"/>`).join("");
const word = `<g transform="translate(0 ${WORD.y})">${letters}</g>`;
const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="Stoblr">${body}</svg>\n`;

const files = {};
for (const [name, fill] of [["ink", INK], ["cream", CREAM]]) {
  files[`stoblr-logo-${name}.svg`] = svg(`0 0 ${LOCKUP_WIDTH} ${WORD.y + 80.4}`, `<g fill="${fill}">${face}${word}</g>`);
  files[`stoblr-mark-${name}.svg`] = svg(`0 0 ${F.w} ${F.h}`, `<g fill="${fill}">${face}</g>`);
  files[`stoblr-wordmark-${name}.svg`] = svg(`0 -1.7 ${LOCKUP_WIDTH} 82.2`, `<g fill="${fill}">${letters}</g>`);
}
const tileBox = `${T.x} ${T.y} ${T.w} ${T.h}`;
const tile = `<rect x="${T.x}" y="${T.y}" width="${T.w}" height="${T.h}" fill="${INK}"/>`;
files["stoblr-logo-tile.svg"] = svg(tileBox, `${tile}<g fill="${CREAM}">${face}${word}</g>`);

// The same logo being cut into shape, then blinking for as long as it's on screen.
const css = `
.a{transform-box:fill-box}
.head{transform-origin:50% 100%;animation:pop .7s cubic-bezier(.2,1.4,.4,1) both}
.el,.er{animation:ear .5s .42s cubic-bezier(.2,1.4,.4,1) both}.el{--x:34px}.er{--x:-34px}
.v{transform-origin:50% 50%;animation:open .45s .62s cubic-bezier(.2,1.2,.4,1) both}
.cr{transform-origin:100% 50%;animation:cut .3s .95s cubic-bezier(.7,0,.2,1) both}
.cl{transform-origin:0 50%;animation:cut .42s 1.15s cubic-bezier(.7,0,.2,1) both}
.lid{animation:wake .5s 1.5s ease-out backwards,blink 4.6s 2.6s infinite}
.w path{animation:rise .6s calc(1.35s + var(--i)*.06s) cubic-bezier(.16,1,.3,1) both}
@keyframes pop{from{transform:scale(.6,0)}}
@keyframes ear{from{transform:translateX(var(--x))}}
@keyframes open{from{transform:scale(1,0)}}
@keyframes cut{from{transform:scaleX(0)}}
@keyframes wake{from{transform:translateY(30px)}}
@keyframes blink{0%,94%,100%{transform:none}97%{transform:translateY(30px)}}
@keyframes rise{from{transform:translateY(92px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
const box = (b, cls, rx = 0) => `<rect class="${cls}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}"${rx ? ` rx="${rx}"` : ""}/>`;
files["stoblr-logo-animated.svg"] = svg(tileBox, [
  `<style>${css}</style>`,
  `<defs><clipPath id="w"><rect x="-2" y="${WORD.y - 2}" width="330" height="84"/></clipPath><clipPath id="v">${box(v, "", v.r)}</clipPath></defs>`,
  tile,
  `<g fill="${CREAM}"><path class="a el" d="${F.earLeft}"/><path class="a er" d="${F.earRight}"/><path class="a head" d="${F.head}"/></g>`,
  `<g fill="${INK}">${box(r, "a cr")}${box(l, "a cl")}${box(v, "a v", v.r)}</g>`,
  `<g class="a v"><g clip-path="url(#v)"><g fill="${CREAM}"><path d="${openEye(e.left)}"/><path d="${openEye(e.right)}"/></g><rect class="lid" x="${v.x}" y="-20" width="${v.w}" height="${n(e.lid + 20)}" fill="${INK}"/></g></g>`,
  `<g clip-path="url(#w)"><g transform="translate(0 ${WORD.y})"><g class="w" fill="${CREAM}">${WORD.letters.map((c, i) => `<path style="--i:${i}" fill-rule="evenodd" d="${c.d}"/>`).join("")}</g></g></g>`,
].join(""));

for (const [name, body] of Object.entries(files)) writeFileSync(join(brand, name), body);

// Browser tab and phone home screen
const icon = (radius) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" rx="${radius}" fill="${INK}"/><g fill="${CREAM}" transform="translate(37 76)">${face}</g></svg>\n`;
writeFileSync(join(app, "icon.svg"), icon(88));
writeFileSync(join(app, "apple-icon.png"), await sharp(Buffer.from(icon(0)), { density: 200 }).resize(180, 180).png().toBuffer());

// The picture shown when someone shares a link: the name, and the face looking over the bottom edge
const share = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><rect width="1200" height="630" fill="${INK}"/><g fill="${CREAM}"><g transform="translate(72 62) scale(3.239)">${letters}</g><g transform="translate(209 372) scale(2.4)">${face}</g></g></svg>`;
writeFileSync(join(brand, "share.png"), await sharp(Buffer.from(share)).png().toBuffer());

console.log(`${Object.keys(files).length} logo files, icon.svg, apple-icon.png and share.png written`);
