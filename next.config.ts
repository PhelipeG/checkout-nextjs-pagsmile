import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Site 100% estático: o enunciado proíbe back-end/servidor próprio.
  // O "export" gera só HTML/CSS/JS; o script check:static (prebuild) barra código de servidor.
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
