"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { Robot } from "./engine";

declare global {
  interface Window { stoblrRobot?: Robot }
}

const canRender = () => {
  // opening a test context costs as much as the real one, so the engine just tries, and says so if it can't
  return "WebGL2RenderingContext" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches;
};

/**
 * The canvas the robot lives on, shared by every page. Until it's ready (or if it can't
 * run at all) each section shows the flat SVG face in the same spot.
 */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const path = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (!canRender()) { root.classList.add("robot-off"); window.dispatchEvent(new Event("stoblr:ready")); return; }
    let robot: Robot | undefined, gone = false;
    // last in line on the shared clock: by now the page has scrolled and moved
    const draw = () => robot?.frame(performance.now());
    void import("./engine")
      .then(async ({ startRobot }) => {
        await document.fonts?.ready;
        if (gone || !canvas.current) return;
        const made = await startRobot(canvas.current);
        if (gone) { made.stop(); return; }
        robot = window.stoblrRobot = made;
        gsap.ticker.add(draw);
        root.classList.add("robot-on");
      })
      .catch(() => { if (!gone) root.classList.add("robot-off"); })
      .finally(() => { if (!gone) window.dispatchEvent(new Event("stoblr:ready")); });
    return () => {
      gone = true;
      gsap.ticker.remove(draw);
      robot?.stop();
      delete window.stoblrRobot;
      root.classList.remove("robot-on", "robot-flows");
    };
  }, []);

  useEffect(() => { window.stoblrRobot?.rescan(); }, [path]);

  return <div className="stage" aria-hidden="true"><canvas ref={canvas} /></div>;
}
