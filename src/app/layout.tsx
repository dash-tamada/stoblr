import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Choreo } from "@/components/Choreo";
import { Header } from "@/components/Chrome";
import { SITE } from "@/content/site";
import { Stage } from "@/robot/Stage";
import "./globals.css";

const archivo = localFont({
  src: "../fonts/archivo-latin.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  variable: "--archivo",
  display: "swap",
  fallback: ["Arial Narrow", "Arial", "sans-serif"],
});

export const metadata: Metadata = {
  ...(SITE.url ? { metadataBase: new URL(SITE.url) } : {}),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { type: "website", siteName: SITE.name, title: SITE.title, description: SITE.description, ...(SITE.url ? { images: ["/brand/share.png"] } : {}) },
};

export const viewport: Viewport = { themeColor: "#0b0b0b", colorScheme: "light" };

/** Runs before first paint: play the opening once per visit, only on the home page, only if motion is welcome. */
const OPENING = `try{if(location.pathname==="/"&&!location.hash&&!sessionStorage.getItem("stoblr-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("intro");setTimeout(function(){var c=document.documentElement.classList;if(!c.contains("intro-live"))c.remove("intro")},9000)}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: OPENING }} /></head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        {children}
        <Stage />
        <Choreo />
      </body>
    </html>
  );
}
