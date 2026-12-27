import { defineConfig } from "vite";
export default defineConfig({
  base: "/GoldRush/",
  build: {
    rollupOptions: {
      output: {
        assetFileNames: "assets/[name][extname]",
        chunkFileNames: "assets/chunk-[name]-[hash].js",
        entryFileNames: "assets/client-[hash].js",
      },
    },
  },
});
