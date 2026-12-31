"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { arrival, forgetBoxes, sectionBox } from "@/robot/engine-shared";
import { tellRobot } from "@/robot/signal";

gsap.registerPlugin(ScrollTrigger, SplitText);

const quint = gsap.parseEase("power3.inOut");
/**
 * The next colour arrives as the logo's two cuts, one from each side, which then open until
 * they meet. Two plain bars, only ever moved and stretched, so the browser never repaints.
 * They end up overlapping, so the gap shuts while they're still moving and never lingers as a hairline.
 */
const drawCuts = (bars: HTMLElement[], t: number, flip: boolean) => {
  const run = quint(Math.min(1, t / 0.5)), open = quint(Math.min(1, Math.max(0, (t - 0.36) / 0.52)));
  const reach = run * (100 - 13 * (1 - open)), a = 31 * (1 - open), b = 34.5 + 18 * open, c = 65.5 - 18 * open, d = 69 + 31 * open;
  const put = (el: HTMLElement, fromRight: boolean, y0: number, y1: number) => {
    el.style.transform = `translate(${fromRight ? 100 - reach : 0}%,${y0}%) scale(${reach / 100},${(y1 - y0) / 100})`;
  };
  put(bars[0], !flip, a, b);
  put(bars[1], flip, c, d);
};
/**
 * The opening. The logo on its tile plays by itself in CSS; once it has finished and the robot is
 * warmed up out of sight, everything swaps in one frame and the tile grows into the page.
 */
function playIntro(root: HTMLElement) {
  const $ = <T extends Element>(s: string) => document.querySelector<T>(s);
  const ink = $<HTMLElement>(".hero-ink"), tile = $<HTMLElement>(".intro-tile"), slot = $<HTMLElement>(".intro-face"), wordSlot = $<HTMLElement>(".intro-word"), word = $<SVGElement>(".hero-word"), spot = $<HTMLElement>(".hero-spot");
  const done = () => root.classList.remove("intro", "intro-live", "intro-text");
  if (!ink || !tile || !slot || !wordSlot || !word || !spot) { done(); return () => {}; }

  let dead = false, tl: gsap.core.Timeline | undefined, late = 0;
  /** Put something exactly over something else, by moving and scaling it. `pad` is its own side padding. */
  const cover = (el: Element, over: Element, pad = 0) => {
    const a = el.getBoundingClientRect(), b = over.getBoundingClientRect(), s = b.width / (a.width - pad * 2);
    gsap.set(el, { transformOrigin: "0 0", x: b.left - a.left - pad * s, y: b.top - a.top, scaleX: s, scaleY: el === ink ? b.height / a.height : s });
  };
  const go = () => {
    if (dead || tl || !root.classList.contains("intro")) return;
    const robot = window.stoblrRobot, home = { x: 0, y: 0, scaleX: 1, scaleY: 1, ease: "expo.inOut" };
    cover(ink, tile);
    cover(word, wordSlot, parseFloat(getComputedStyle(word).paddingLeft));
    tl = gsap.timeline({ onComplete: done });
    if (robot) {
      Object.assign(robot.intro, { flat: 1, k: 0, from: slot });
      robot.frame(performance.now()); // already standing in the logo's place when it's first seen
      tl.to(robot.intro, { flat: 0, duration: 1.15, ease: "power2.inOut" }, 0.02).to(robot.intro, { k: 1, duration: 1.45, ease: "expo.inOut" }, 0.2);
    } else {
      cover(spot, slot);
      tl.to(spot, { ...home, duration: 1.45 }, 0.2);
    }
    tl.to(ink, { ...home, duration: 1.25 }, 0.26)
      .to(word, { ...home, duration: 1.45 }, 0.2)
      .add(() => root.classList.add("intro-text"), 1.2)
      .set([ink, word, spot], { clearProps: "all" }, 1.7)
      // the opening isn't over until the last line of text has stopped moving
      .to({}, { duration: 0.2 }, 2.3);
    root.classList.add("intro-live");
    try { sessionStorage.setItem("stoblr-intro", "1"); } catch { /* private mode */ }
  };
  const built = Promise.allSettled(tile.getAnimations({ subtree: true }).map((a) => a.finished));
  const ready = new Promise<void>((ok) => {
    if (window.stoblrRobot || root.classList.contains("robot-off")) return ok();
    window.addEventListener("stoblr:ready", () => ok(), { once: true });
    late = window.setTimeout(ok, 4500);
  });
  void Promise.all([built, ready]).then(go);
  return () => { dead = true; clearTimeout(late); tl?.kill(); root.classList.remove("intro-live", "intro-text"); gsap.set([ink, word, spot], { clearProps: "all" }); };
}
/** All scroll-driven movement that isn't the robot itself. Without it the page is a normal, fully readable page. */
export function Choreo() {
  const path = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const mm = gsap.matchMedia();
    forgetBoxes();
    let lenis: Lenis | undefined;
    const stopIntro = root.classList.contains("intro") ? playIntro(root) : undefined;

    // the header is ink on light sections and cream on ink ones
    const toned = [...document.querySelectorAll<HTMLElement>("[data-tone]")];
    const tone = () => {
      let on = toned[0];
      for (const el of toned) {
        const { top } = sectionBox(el);
        if ("wipe" in el.dataset ? arrival(top, innerHeight, true) > 0.66 : top < 50) on = el;
      }
      const want = on?.dataset.tone;
      if (want && root.dataset.head !== want) root.dataset.head = want;
    };
    // the header gets out of the way while you read down, and comes back as soon as you scroll up
    let lastY = scrollY;
    const tuck = () => {
      const y = scrollY;
      if (Math.abs(y - lastY) < 6) return;
      root.toggleAttribute("data-tuck", y > lastY && y > 120);
      lastY = y;
    };
    tone();
    gsap.ticker.add(tone);
    gsap.ticker.add(tuck);

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // One clock for everything: scroll first, then the animations it drives, then the robot.
      // A mouse wheel moves the page in steps; this glides between them. Touch keeps its own feel.
      lenis = new Lenis({ lerp: 0.13, anchors: true, stopInertiaOnNavigate: true });
      lenis.on("scroll", ScrollTrigger.update);
      const glide = (t: number) => lenis?.raf(t * 1000);
      gsap.ticker.add(glide, false, true);
      gsap.ticker.lagSmoothing(0);
      // big lines rise out of their own baseline
      document.querySelectorAll<HTMLElement>("[data-lines]").forEach((el) => {
        SplitText.create(el, {
          type: "lines", mask: "lines", autoSplit: true, linesClass: "ln",
          onSplit: (s) => gsap.from(s.lines, { yPercent: 108, duration: 1, stagger: 0.09, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 86%", once: true } }),
        });
      });
      // the paragraph a product page ends on fills in as it is read
      document.querySelectorAll<HTMLElement>("[data-read]").forEach((el) => {
        const { words } = SplitText.create(el, { type: "words", tag: "span", aria: "none", wordsClass: "word" });
        let read = 0;
        const upTo = (n: number) => {
          while (read < n) words[read++].classList.add("read");
          while (read > n) words[--read].classList.remove("read");
        };
        const follow = (s: ScrollTrigger) => upTo(Math.round(s.progress * words.length));
        ScrollTrigger.create({ trigger: el, start: "top 84%", end: "bottom 84%", onUpdate: follow, onRefresh: follow });
      });
      // one statement at a time, and the robot disagrees with each of them
      gsap.utils.toArray<HTMLElement>(".say").forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: "top 62%", end: "bottom 45%", toggleClass: "say-on", onEnter: () => tellRobot("shake"), onEnterBack: () => tellRobot("shake") });
      });
      return () => { gsap.ticker.remove(glide); lenis?.destroy(); lenis = undefined; };
    });

    // Stops along a product section, in screens of scroll: its words are up, the column starts to ride, the demo is up, the next colour starts.
    const WORDS = 1.32, RIDE = 1.42, DEMO = 2.07, OVER = 2.5;
    const onFocus = (e: FocusEvent) => {
      if (!(e.target as Element).matches(":focus-visible")) return; // a click is already where it wants to be
      const el = e.currentTarget as HTMLElement, { top } = sectionBox(el), at = -top / innerHeight;
      const demo = !!(e.target as Element).closest(".scene-screen");
      // the browser has already jumped to the link, and Lenis doesn't know yet: give it the place on the page, not the element
      if (demo ? at < DEMO || at > OVER : at < 1 || at > RIDE + 0.05) lenis?.scrollTo(top + scrollY + innerHeight * (demo ? DEMO + 0.05 : WORDS), { immediate: true, force: true });
    };
    mm.add("(min-width: 1000px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)", () => {
      root.classList.add("pinned");
      const wipes = gsap.utils.toArray<HTMLElement>(".scene"), undo: (() => void)[] = [];
      wipes.forEach((el) => { el.dataset.wipe = ""; });
      window.stoblrRobot?.rescan();

      const mess = document.querySelector<HTMLElement>(".mess");
      if (mess) {
        const words = SplitText.create(".mess-one", { type: "words" });
        gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: mess, start: "top top", end: "bottom bottom", scrub: true } })
          .fromTo(words.words, { opacity: 0.16 }, { opacity: 1, duration: 0.05, stagger: 0.022 }, 0.0)
          .to(".mess-one", { yPercent: -16, autoAlpha: 0, duration: 0.06 }, 0.46)
          .fromTo(".mess-two", { yPercent: 14, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.08 }, 0.51)
          .to({}, { duration: 0.41 }, 0.59);
      }

      const part = (el: HTMLElement, s: string) => el.querySelector<HTMLElement>(s)!;
      const screens = wipes.map((el) => part(el, ".scene-screen"));
      // a demo that is still to come, or already covered, isn't drawn at all
      const rest = (i: number, asleep: boolean) => {
        const s = screens[i];
        if (!s || (s.style.contentVisibility === "hidden") === asleep) return;
        if (asleep) s.style.containIntrinsicBlockSize = `${s.offsetHeight}px`;
        s.style.contentVisibility = asleep ? "hidden" : "";
      };
      wipes.forEach((el, i) => {
        const inner = part(el, ".scene-in"), bars = [...el.querySelectorAll<HTMLElement>(".wipe i")];
        const flip = i % 2 === 1, side = flip ? 1 : -1;
        const draw = (t: number) => {
          inner.classList.toggle("arrived", t >= 1);
          if (t < 1) drawCuts(bars, t, flip);
          if (i) rest(i - 1, t >= 1);
        };
        // Drawing a demo for the first time can take a tenth of a second. It's done here, unseen, while the section before stands still.
        const wake = (s: ScrollTrigger) => rest(i, s.progress === 0);
        ScrollTrigger.create({ trigger: el, start: "top 40%", end: "top top", onUpdate: wake, onRefresh: wake });
        ScrollTrigger.create({ trigger: el, start: "top top", end: () => `+=${innerHeight}`, onUpdate: (s) => draw(s.progress), onRefresh: (s) => draw(s.progress) });
        gsap.timeline({ defaults: { ease: "power2.out" }, scrollTrigger: { trigger: el, start: "top top", end: () => `+=${innerHeight * 1.3}`, scrub: true } })
          .fromTo([part(el, ".scene-name"), screens[i]], { opacity: 0.002 /* not 0, or the browser puts off drawing it */ }, { opacity: 1, duration: 0.09, ease: "none" }, 0.6)
          // the words wait until the robot has gone past where they'll be, and never move as far down as him
          .fromTo(part(el, ".scene-text"), { opacity: 0.002 }, { opacity: 1, duration: 0.09, ease: "none" }, 0.67)
          .fromTo(part(el, ".scene-name"), { xPercent: 16 * side }, { xPercent: 0, duration: 0.38 }, 0.6)
          .fromTo(part(el, ".scene-text"), { y: () => innerHeight * 0.03 }, { y: 0, duration: 0.33 }, 0.67)
          .fromTo(screens[i], { y: 190, rotate: -3 * side }, { y: 0, rotate: 0, duration: 0.4 }, 0.6);
        // The column rides up as one piece until the demo fills the screen. The robot sits on the demo's edge all the way, and shrinks only if there's no room for both.
        const col = part(el, ".scene-col"), spot = part(el, ".scene-spot"), ride = { by: 0, size: 1, p: 0 };
        const move = () => {
          col.style.transform = `translateY(${(-ride.by * ride.p).toFixed(1)}px)`;
          spot.style.transform = `scale(${(1 + (ride.size - 1) * ride.p).toFixed(4)})`;
        };
        const measure = () => {
          const H = innerHeight, tall = screens[i].offsetHeight, robot = spot.offsetHeight, gap = parseFloat(getComputedStyle(spot).marginTop);
          const fits = Math.min(robot, Math.max(robot * 0.45, H - tall - 48)), spare = Math.max(0, H - tall - fits);
          ride.size = fits / robot;
          // never lower than the words need to be clear of the top
          ride.by = screens[i].offsetTop - fits - Math.min(spare / 2, gap + robot - fits - 6);
          move();
        };
        const along = (s: ScrollTrigger) => { ride.p = s.progress; move(); };
        ScrollTrigger.create({ trigger: el, start: () => `top+=${innerHeight * RIDE} top`, end: () => `+=${innerHeight * (DEMO - RIDE)}`, onUpdate: along, onRefresh: (s) => { measure(); along(s); } });
        const size = new ResizeObserver(measure);
        size.observe(screens[i]);
        undo.push(() => { size.disconnect(); col.style.transform = spot.style.transform = ""; });
        // reaching a hidden section with the keyboard brings it into view
        el.addEventListener("focusin", onFocus);
      });
      return () => {
        root.classList.remove("pinned");
        undo.forEach((f) => f());
        wipes.forEach((el, i) => { delete el.dataset.wipe; part(el, ".scene-in").classList.remove("arrived"); screens[i].style.contentVisibility = ""; el.removeEventListener("focusin", onFocus); });
        window.stoblrRobot?.rescan();
      };
    });
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => { clearTimeout(t); gsap.ticker.remove(tone); gsap.ticker.remove(tuck); root.removeAttribute("data-tuck"); stopIntro?.(); mm.revert(); };
  }, [path]);

  return null;
}
