import type { Product } from "@/content/site";
import { Hero } from "../Plain";
import { Lift } from "./Lift";

export function DashPage({ product: p }: { product: Product }) {
  return (
    <>
      <Hero product={p} />
      <Lift groups={p.groups} />
    </>
  );
}