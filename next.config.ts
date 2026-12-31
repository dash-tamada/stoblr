import type { NextConfig } from "next";

// Front end only: `npm run build` writes plain HTML, CSS and JS to `out/`, which any host can serve.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: { root: __dirname },
};

export default config;
