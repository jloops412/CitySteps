import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["city-steps-mark.svg"],
      manifest: {
        name: "City Steps",
        short_name: "City Steps",
        description: "A non-combat life strategy game built from real places.",
        theme_color: "#111827",
        background_color: "#0b1020",
        display: "standalone",
        orientation: "any",
        start_url: "./",
        icons: [
          {
            src: "city-steps-mark.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable"
          }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,json}"],
        maximumFileSizeToCacheInBytes: 5_000_000
      }
    })
  ],
  build: {
    target: "es2022",
    sourcemap: true
  }
});
