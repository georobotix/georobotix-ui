import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  external: [
    "vue",
    "reka-ui",
    "class-variance-authority",
    "clsx",
    "tailwind-merge",
    "@lucide/vue",
  ],
});
