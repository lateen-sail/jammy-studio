import path from "node:path";
import { fileURLToPath, URL } from "node:url";

import type { Page } from "@playwright/test";
import { createServer } from "vite";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

/** src/test/parts.tsx の部品の HTML を作る。vite.config.ts はルートの一覧を書き換えるため読まない */
export async function loadPartsHtml() {
  const server = await createServer({
    root: ROOT,
    configFile: false,
    appType: "custom",
    logLevel: "error",
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    resolve: { alias: { "@": `${ROOT}src` } },
  });
  try {
    const { renderParts } = (await server.ssrLoadModule(
      "/src/test/parts.tsx",
    )) as { renderParts: () => string };
    return renderParts();
  } finally {
    await server.close();
  }
}

/** ビルドした画面の main を部品に置き換え、配信する CSS で表示する */
export async function showParts(page: Page, html: string) {
  // 部品の HTML が指す画像はビルドに含まれないため、src のファイルを返す
  await page.route(/\/src\/.+\.svg$/, (route) =>
    route.fulfill({
      path: path.join(ROOT, new URL(route.request().url()).pathname),
    }),
  );
  // あとから中身が変わらない画面を使う
  await page.goto("/no-such-page");
  const main = page.getByRole("main");
  await main.getByRole("heading").first().waitFor();
  await main.evaluate((element, partsHtml) => {
    element.innerHTML = partsHtml;
  }, html);
}
