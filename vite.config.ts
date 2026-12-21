import { fileURLToPath, URL } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      codeSplittingOptions: {
        // ホームとジャミーの紹介は、画面のファイルを待たずに描けるよう初回のファイルに入れる（NFR-002）
        splitBehavior: ({ routeId }) =>
          routeId === "/" || routeId === "/jammies" ? [] : undefined,
      },
    }),
    react(),
    tailwindcss(),
  ],
  // .size-limit.mjs が、初回に読み込むファイルを調べるのに使う
  build: {
    manifest: true,
    // フォントは data: にしない。CSP の font-src 'self' で止められるため
    assetsInlineLimit: (filePath) =>
      /\.woff2?$/.test(filePath) ? false : undefined,
    rolldownOptions: {
      output: {
        // Mermaid 13 は @mermaid-js/* に分かれ、どれも dist/index.js のため名前が dist-* になる。
        // 遅れて読み込む Mermaid のファイルを見分けられるよう、mermaid- を付ける
        chunkFileNames: ({ moduleIds }) =>
          moduleIds.some((id) =>
            /[\\/]node_modules[\\/](mermaid|@mermaid-js)[\\/]/.test(id),
          )
            ? "assets/mermaid-[name]-[hash].js"
            : "assets/[name]-[hash].js",
      },
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
