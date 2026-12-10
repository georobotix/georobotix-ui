// Dev-only Vite app for trying out the visualization wizard. Not part of the published package.
// Wizard code is loaded from ../src through the "@" alias, so edits hot-reload without a build.
// @georobotix/vue is loaded from its built dist, so rebuild it after changing that package.
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  root: import.meta.dirname,
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "../src"),
    },
  },
});
