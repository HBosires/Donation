import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/tbof-admin-d1MSGv3foDE/",
  build: {
    outDir: "dist-admin",
    emptyOutDir: true,
    rollupOptions: {
      input: "index-admin.html",
    },
  },
});
