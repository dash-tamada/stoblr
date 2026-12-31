import Link from "next/link";
import { Face } from "@/brand/Face";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="lost" data-scene="lost" data-tone="ink">
      <div className="lost-spot" data-spot><Face /></div>
      <h1>There's nothing here.</h1>
      <p>The page moved, or the link has a typo. We know how that goes.</p>
      <Link className="btn" href="/">Back to the home page</Link>
    </main>
  );
}
