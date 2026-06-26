import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Change base to "/tbof/" if uploading into a subfolder on cPanel.
  // Leave as "/" if uploading directly into public_html/.
  base: "/",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
