import type { ReactNode } from "react";
import type { Slug } from "@/content/site";
import { DashScreen } from "./DashScreen";
import { HyperCutScreen } from "./HyperCutScreen";
import { Tm360Screen } from "./Tm360Screen";
import win from "./window.module.css";

const SCREENS: Record<Slug, { el: ReactNode; hint: string }> = {
  dash: { el: <DashScreen />, hint: "Sample requests. Approve one and watch the record." },
  hypercut: { el: <HyperCutScreen />, hint: "Sample clip. Click a word to cut it, click again to put it back." },
  tm360: { el: <Tm360Screen />, hint: "Sample day. Pick an hour." },
};

/** A working piece of each product, with sample data. Fills whatever width it is given (330px and up). */
export function Screen({ slug }: { slug: Slug }) {
  const s = SCREENS[slug];
  return (
    <figure className={win.slot}>
      {s.el}
      <figcaption className={win.hint}>{s.hint}</figcaption>
    </figure>
  );
}
