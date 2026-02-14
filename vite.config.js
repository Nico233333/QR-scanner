import { defineConfig } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default defineConfig({
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        background: "src/background.js",
        content: "src/content.js",
        popup: "src/popup.js"
      },
      output: {
        entryFileNames: "[name].js",
        assetFileNames: "[name].[ext]"
      }
    }
  },
  plugins: [
    viteStaticCopy({
      targets: [
        { src: "src/manifest.json", dest: "." },
        { src: "_locales", dest: "." },
        { src: "src/popup.html", dest: "." },
        { src: "src/overlay.css", dest: "." },
        { src: "src/popup.css", dest: "." }
      ]
    })
  ]
});