import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";

export default defineConfig({
  site: "https://kr0bi.github.io",
  base: "/dieta-v2",
  output: "static",
  integrations: [preact()],
  devToolbar: { enabled: false },
});
