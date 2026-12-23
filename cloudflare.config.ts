import { defineConfig } from "cf/config";

// Assets-only Worker: `cf deploy ./out` uploads the Next.js static export.
export default defineConfig({
  worker: {
    name: "strength-application",
    compatibilityDate: "2026-12-23",
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
    workersDev: true,
    previewUrls: true,
  },
});
