/** Shared by the robot and the page. Kept apart so the page doesn't load three.js for it. */

/** How far a section has arrived, 0..1. */
export const arrival = (top: number, vh: number, wipe: boolean) => Math.min(1, Math.max(0, wipe ? -top / vh : (vh - top) / vh));

/**
 * Where each section sits in the document. Measuring is what makes scrolling slow, so it
 * happens once and again only when the page changes size; every frame just subtracts the scroll.
 */
const boxes = new Map<Element, { top: number; height: number }>();
let watch: ResizeObserver | undefined;
export const forgetBoxes = () => boxes.clear();
export function sectionBox(el: Element) {
  if (!watch) { watch = new ResizeObserver(forgetBoxes); watch.observe(document.body); addEventListener("resize", forgetBoxes); }
  let b = boxes.get(el);
  if (!b) { const r = el.getBoundingClientRect(); boxes.set(el, (b = { top: r.top + scrollY, height: r.height })); }
  return { top: b.top - scrollY, height: b.height };
}