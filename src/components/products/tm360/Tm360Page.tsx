import type { Product } from "@/content/site";
import { Dial } from "./Dial";
import { Keys } from "./Keys";
import { Offline } from "./Offline";
import { Opening } from "./Opening";

const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** The page is a clock: morning at the top, then the working day, and what happens to it when the line goes down. */
export function Tm360Page({ product }: { product: Product }) {
  const [, typing, offline] = product.facts!;
  return (
    <>
      <Opening product={product} />
      <Keys line={`It ${low(typing.value)}.`} />
      <Dial product={product} />
      <Offline line={`${offline.label}, it ${low(offline.value)}.`} />
    </>
  );
}