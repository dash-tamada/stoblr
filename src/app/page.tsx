import Link from "next/link";
import { Face } from "@/brand/Face";
import { IntroTile } from "@/brand/IntroTile";
import { Wordmark } from "@/brand/Wordmark";
import { Footer } from "@/components/Chrome";
import { Day } from "@/components/day/Day";
import { Screen } from "@/components/screens";
import { PRODUCTS, SITE } from "@/content/site";

const STUBBORN = [
  { say: "You get the final cut.", because: "HyperCut picks the moments and tells you why. Move the edges, change the title, or throw one out." },
  { say: "We tell you what's recorded.", because: "TM360 counts key presses but never what was typed. Screenshots can be blurred." },
  { say: "There's always a record.", because: "DASH logs who changed what, and when, in every part of the app." },
  { say: "Bad internet isn't an excuse.", because: "TM360 keeps saving when the connection drops, and sends it all when it's back." },
];

export default function Home() {
  return (
    <>
      <section className="hero" data-scene="hero" data-tone="ink">
        <div className="hero-ink" />
        <div className="hero-text">
          <h1>We build the software companies run their day on.</h1>
          <p>{SITE.description}</p>
          <a className="btn" href="#dash">See what we make</a>
        </div>
        <div className="hero-spot" data-spot><Face /></div>
        <Wordmark label="Stoblr" className="hero-word" />
        <IntroTile />
      </section>

      <main id="main">
        <section id="about" className="mess" data-scene="mess" data-tone="cream">
          <div className="mess-in">
            <h2 className="mess-one">Work gets lost between a spreadsheet, a chat thread and somebody's memory.</h2>
            <div className="mess-spot" data-spot><Face /></div>
            <div className="mess-two">
              <p className="mess-big">Stoblr finds the part of the day that keeps going wrong, and builds the product that fixes it.</p>
              <p>We're a software company. We do the design, the code, and the updates after. The products on this page started as something we needed ourselves, and they're in use at Tamada Media, a media company with an office to run, videos to cut and hours to account for. We make more than we can show here.</p>
            </div>
          </div>
        </section>

        <div className="products">
          {PRODUCTS.map((p) => (
            <section key={p.slug} className={`scene on-${p.slug}`} data-scene={p.slug} data-tone="colour" aria-labelledby={`${p.slug}-name`}>
              <span id={p.slug} className="scene-mark" />
              <div className="scene-in">
                <div className="wipe" aria-hidden="true"><i /><i /></div>
                <div className="scene-col">
                  <h2 id={`${p.slug}-name`} className="scene-name">{p.name}</h2>
                  <div className="scene-spot" data-spot><Face mood={p.mood} /></div>
                  <div className="scene-text">
                    <h3>{p.headline}</h3>
                    <p>{p.intro}</p>
                    <Link className="btn" href={`/products/${p.slug}/`}>More about {p.name}</Link>
                  </div>
                  <div className="scene-screen"><Screen slug={p.slug} /></div>
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* the robot steps out of the picture for this one */}
        <div className="day-part" data-scene="day">
          <div className="day-off"><div data-spot /></div>
          <Day />
        </div>

        <section className="stubborn" data-scene="stubborn" data-tone="ink">
          <div className="stubborn-list">
            <h2>What we're stubborn about</h2>
            {STUBBORN.map((s) => (
              <div key={s.say} className="say"><h3>{s.say}</h3><p>{s.because}</p></div>
            ))}
          </div>
          <div className="stubborn-side"><div className="stubborn-spot" data-spot><Face /></div></div>
        </section>
      </main>
      <Footer />
    </>
  );
}
