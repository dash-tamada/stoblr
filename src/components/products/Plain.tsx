import { Face } from "@/brand/Face";
import { Screen } from "@/components/screens";
import type { Product } from "@/content/site";

/** Name, robot, one line, one button: everything on the centre line, nothing beside anything. */
export function Hero({ product: p }: { product: Product }) {
  return (
    <div data-scene={p.slug} data-tone="colour">
      <section className="product-top">
        <h1>{p.name}</h1>
        <div className="product-spot" data-spot><Face mood={p.mood} /></div>
        <h2>{p.headline}</h2>
        <p>{p.intro}</p>
        {p.link
          ? <a className="btn" href={p.link.href}>{p.link.label}</a>
          : <a className="btn" href="#contact">Ask for a demo</a>}
      </section>
      <section className="product-screen" aria-label={`Try ${p.name}`}><Screen slug={p.slug} /></section>
    </div>
  );
}

/** Everything the product does, stacked and centred. */
export function Plain({ product: p }: { product: Product }) {
  return (
    <section className="can" data-tone="ink" aria-label={`What ${p.name} does`}>
      {p.groups.map((g) => (
        <div key={g.title} className="can-one">
          <h2 data-lines>{g.title}</h2>
          <ul>{g.items.map((i) => <li key={i}>{i}</li>)}</ul>
        </div>
      ))}
    </section>
  );
}