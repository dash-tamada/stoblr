import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Face } from "@/brand/Face";
import { Footer } from "@/components/Chrome";
import { DashPage } from "@/components/products/dash/DashPage";
import { HyperCutPage } from "@/components/products/hypercut/HyperCutPage";
import { Tm360Page } from "@/components/products/tm360/Tm360Page";
import { PRODUCTS, bySlug } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };

/** Three products, three pages: each is laid out like the thing it sells. */
const PAGES = { dash: DashPage, hypercut: HyperCutPage, tm360: Tm360Page };

export const dynamicParams = false;
export const generateStaticParams = () => PRODUCTS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = bySlug((await params).slug);
  return p ? { title: `${p.name} ${p.job.toLowerCase()}`, description: p.intro } : {};
}

export default async function ProductPage({ params }: Props) {
  const p = bySlug((await params).slug);
  if (!p) notFound();
  const next = PRODUCTS[(PRODUCTS.indexOf(p) + 1) % PRODUCTS.length], Page = PAGES[p.slug];

  return (
    <>
      <main id="main" className={`product product-${p.slug} on-${p.slug}`}>
        <Page product={p} />
        <section className="about" data-tone="colour" aria-label={`About ${p.name}`}><p data-read>{p.about}</p></section>
      </main>
      <Link href={`/products/${next.slug}/`} className={`next on-${next.slug}`} data-tone="colour">
        <span>Next product</span>
        <b>{next.name}</b>
        <Face mood={next.mood} />
      </Link>
      <Footer />
    </>
  );
}