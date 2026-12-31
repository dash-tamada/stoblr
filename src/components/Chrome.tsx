import Link from "next/link";
import { Face } from "@/brand/Face";
import { Wordmark } from "@/brand/Wordmark";
import { PRODUCTS, SITE } from "@/content/site";
import { CueLink } from "./CueLink";

export function Header() {
  return (
    <header className="top">
      <Link href="/" className="logo" aria-label="Stoblr home">
        <Face />
        <Wordmark />
      </Link>
      <nav aria-label="Main">
        {PRODUCTS.map((p) => <Link key={p.slug} className="wide" href={`/products/${p.slug}/`}>{p.name}</Link>)}
        <Link className="narrow" href="/#dash">Products</Link>
        <Link href="/#about">About</Link>
        <CueLink className="top-mail" href="#contact">Talk to us</CueLink>
      </nav>
    </header>
  );
}

/** Contact and footer in one: the robot peeks over the bottom edge of the page. */
export function Footer() {
  return (
    <footer id="contact" className="end" data-scene="end" data-tone="ink">
      <h2 data-lines>Tell us what slows your day down.</h2>
      <p>We make more than you see here. If one of our products fits, we'll show you. If none does, we'll say so.</p>
      <CueLink className="btn btn-big" href={`mailto:${SITE.email}`}>{SITE.email}</CueLink>
      <nav aria-label="Products" className="end-links">
        {PRODUCTS.map((p) => <Link key={p.slug} className={`on-${p.slug}`} href={`/products/${p.slug}/`}>{p.name}</Link>)}
      </nav>
      <div className="peek" data-spot><Face /></div>
    </footer>
  );
}
