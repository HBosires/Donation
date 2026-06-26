import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/give/",
  build: {
    outDir: "dist-give",
    emptyOutDir: true,
    rollupOptions: {
      input: "index-give.html",
    },
  },
});
