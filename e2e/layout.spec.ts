import type { Locator } from "@playwright/test";

import { expect, test } from "./support/test";

const PATHS = [
  "/",
  "/works",
  "/jammies",
  "/privacy",
  "/studio/missing",
  "/no-such-page",
];
const NOTICE =
  "提案はダミーのサンプルです。書いたアイデアは反映されません。作品はこのブラウザにだけ保存し、外部には送りません。";
/** variables.css の --jam（--ref-color-pink-400） */
const JAM = "rgb(255, 122, 182)";

function underline(link: Locator) {
  return link.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      image: style.backgroundImage,
      position: style.backgroundPosition,
      size: style.backgroundSize,
      duration: style.transitionDuration,
    };
  });
}

async function box(locator: Locator) {
  const found = await locator.boundingBox();
  if (!found) throw new Error("要素が表示されていない");
  return { top: found.y, bottom: found.y + found.height };
}

for (const path of PATHS) {
  test(`[1401] ${path} の上にヘッダー、右下の角にサンプルの案内が表示される`, async ({
    page,
  }) => {
    await page.goto(path);

    const header = page.getByRole("banner");
    const info = page.getByRole("button", { name: "提案について" });
    await expect(header).toBeVisible();
    await expect(info).toBeVisible();
    const [headerBox, mainBox, infoBox] = await Promise.all(
      [header, page.getByRole("main"), info].map(box),
    );
    expect(headerBox.top).toBe(0);
    expect(mainBox.top).toBeGreaterThanOrEqual(headerBox.bottom);
    expect(infoBox.bottom).toBe(page.viewportSize()?.height);
  });
}

for (const { width, inset } of [
  { width: 390, inset: 24 },
  { width: 1440, inset: 40 },
  { width: 1920, inset: 40 },
]) {
  test(`[7212] 幅 ${width}px で、ヘッダーのロゴとメニューが画面の端から ${inset}px に並ぶ`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/works");

    const header = page.getByRole("banner");
    const logo = await header
      .getByRole("link", { name: "Jammy Studio" })
      .boundingBox();
    const last = await header.getByRole("link", { name: "作品" }).boundingBox();
    expect(logo?.x).toBe(inset);
    expect((last?.x ?? 0) + (last?.width ?? 0)).toBeCloseTo(width - inset, 0);
  });
}

test("[1402] アイコンを押すと、サンプルであることと保存の扱いが表示され、Esc で閉じる", async ({
  page,
}) => {
  await page.goto("/");
  const notice = page.getByText(NOTICE);
  await expect(notice).toBeHidden();

  await page.getByRole("button", { name: "提案について" }).click();
  await expect(notice).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(notice).toBeHidden();

  await page.getByRole("button", { name: "提案について" }).click();
  await page.getByRole("link", { name: "情報の扱いを見る" }).click();
  await expect(page).toHaveURL("/privacy");
  await expect(notice).toBeHidden();
});

test("[1403] リンクにホバーかフォーカスすると、ジャムの色の下線が左から塗られる", async ({
  page,
}) => {
  await page.goto("/");
  const jammies = page
    .getByRole("navigation")
    .getByRole("link", { name: "ジャミー" });
  const works = page
    .getByRole("navigation")
    .getByRole("link", { name: "作品" });

  const before = await underline(jammies);
  expect(before.image).toContain(JAM);
  expect(before.position).toMatch(/^0(%|px) 100%$/);
  expect(before.size).toMatch(/^0(%|px) /);

  await jammies.hover();
  await expect
    .poll(async () => (await underline(jammies)).size)
    .toMatch(/^100% /);

  await page.mouse.move(0, 400);
  await works.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect
    .poll(async () => (await underline(works)).size)
    .toMatch(/^100% /);
});

test("[1404] 動きを減らす設定では、下線がすぐに出る", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const jammies = page
    .getByRole("navigation")
    .getByRole("link", { name: "ジャミー" });

  expect(
    Number.parseFloat((await underline(jammies)).duration),
  ).toBeLessThanOrEqual(0.001);
  await jammies.hover();
  // 0.4秒の動きなら、2フレームでは塗り終わらない
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      }),
  );
  expect((await underline(jammies)).size).toMatch(/^100% /);
});
