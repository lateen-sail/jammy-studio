import type { Page } from "@playwright/test";

import { expect, test } from "./support/test";
import { sampleWork, seedWork, WORK } from "./support/works";

const MERMAID = /\/assets\/mermaid[\w.-]*\.js$/;
const SAMPLES = /\/assets\/(reading|circle|recipe|common)-[\w-]+\.js$/;
/** サンプルを読み、zod で確かめる部品 */
const SAMPLE_LOADER = /\/assets\/jammySamples-[\w-]+\.js$/;

/** 開いてから読み込んだスクリプトの URL を集める */
function collectScripts(page: Page) {
  const urls: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") urls.push(request.url());
  });
  return urls;
}

for (const path of ["/", "/jammies", "/works"]) {
  test(`[3103] ${path} では、mermaid、サンプル、サンプルを読む部品を読み込まない`, async ({
    page,
  }) => {
    const scripts = collectScripts(page);

    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForLoadState("networkidle");

    expect(scripts.filter((url) => MERMAID.test(url))).toEqual([]);
    expect(scripts.filter((url) => SAMPLES.test(url))).toEqual([]);
    expect(scripts.filter((url) => SAMPLE_LOADER.test(url))).toEqual([]);
  });
}

test("[3103] スタジオで図を出すときに、mermaid を読み込む", async ({
  page,
}) => {
  await seedWork(page, sampleWork());
  const scripts = collectScripts(page);

  await page.goto(`/studio/${WORK.id}?step=mappy`);

  await expect(
    page.getByRole("img", { name: "サイトマップの図" }),
  ).toBeVisible();
  // 通信の知らせは、画面の確かめより遅れて届くことがある
  await expect.poll(() => scripts.some((url) => MERMAID.test(url))).toBe(true);
});

test("[3104] 作品を開くと、その作品のサンプルだけを読み込む", async ({
  page,
}) => {
  await seedWork(page, sampleWork());
  const scripts = collectScripts(page);

  await page.goto(`/studio/${WORK.id}?step=mappy`);
  await expect(page.getByRole("button", { name: "作り直す" })).toBeVisible();

  await expect
    .poll(() =>
      scripts
        .filter((url) => SAMPLES.test(url))
        .map((url) => SAMPLES.exec(url)?.[1]),
    )
    .toEqual(["reading"]);
});

test("[3102] 描画を止める CSS に、フォントの定義を入れない", async ({
  request,
}) => {
  // HTML に書かれた CSS だけが描画を止める。あとから足す CSS は除く
  const html = await (await request.get("/")).text();
  const hrefs = [
    ...html.matchAll(/<link rel="stylesheet"[^>]* href="([^"]+)"/g),
  ].map(([, href]) => href);

  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) {
    const css = await (await request.get(href)).text();
    expect(css).not.toContain("@font-face");
  }
});

test("[3102] フォントを data: で埋め込まず、ファイルで読み込む", async ({
  page,
}) => {
  await page.goto("/");
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.styleSheets].some((sheet) =>
          [...sheet.cssRules].some((rule) => rule instanceof CSSFontFaceRule),
        ),
      ),
    )
    .toBe(true);

  const sources = await page.evaluate(() =>
    [...document.styleSheets].flatMap((sheet) =>
      [...sheet.cssRules]
        .filter((rule) => rule instanceof CSSFontFaceRule)
        .map((rule) => rule.style.getPropertyValue("src")),
    ),
  );
  expect(sources.filter((src) => src.includes("data:"))).toEqual([]);
});
