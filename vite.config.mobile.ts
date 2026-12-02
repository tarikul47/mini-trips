// Mobile (Capacitor) build config, used only by `npm run build:mobile`.
// Lovable's `npm run build` keeps using vite.config.ts and is not affected by this file.
//
// What is different from vite.config.ts:
//   - nitro: false        → no Cloudflare server bundle
//   - spa mode            → prerenders one shell page as index.html; all routes run in the browser
//   - outDir dist-mobile  → static files in dist-mobile/client (Capacitor webDir)
//
// Keep tanstackStart.server in sync with vite.config.ts if Lovable changes it.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  nitro: false,
  tanstackStart: {
    server: { entry: "server" },
    spa: {
      enabled: true,
      prerender: { outputPath: "/index.html" },
    },
  },
  vite: {
    build: { outDir: "dist-mobile" },
  },
});
